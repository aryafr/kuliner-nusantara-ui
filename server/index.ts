import 'dotenv/config';
import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { streamSSE } from 'hono/streaming';
import { ADDONS, DISHES, formatRupiah } from '../src/data/menu.js';
import type {
  CartItem,
  ChatMessage,
  ChatRecommendation,
  OrderStatus,
  PaymentMethod,
  SpiceLevel,
} from '../src/types/food.js';
import { store } from './store.js';

const app = new Hono();

app.use('/api/*', cors());

// SSE subscriber registry keyed by userId
type OrderEventPayload = { orderId: string; status: OrderStatus; etaMinutes: number };
const sseClients = new Map<string, Set<(evt: OrderEventPayload) => void>>();

function broadcastOrderUpdate(userId: string, evt: OrderEventPayload) {
  const listeners = sseClients.get(userId);
  if (!listeners) return;
  for (const send of listeners) {
    send(evt);
  }
}

const STATUS_FLOW: { status: OrderStatus; eta: number }[] = [
  { status: 'Diterima', eta: 24 },
  { status: 'Dimasak di Dapur', eta: 18 },
  { status: 'Diantar Kurir', eta: 9 },
  { status: 'Tiba', eta: 0 },
];

function scheduleLiveOrderProgression(userId: string, orderId: string) {
  const delaysMs = [12000, 26000, 42000];
  delaysMs.forEach((delay, idx) => {
    const step = STATUS_FLOW[idx + 1];
    setTimeout(async () => {
      try {
        const updated = await store.updateOrderStatus(userId, orderId, step.status, step.eta);
        if (updated) {
          broadcastOrderUpdate(userId, {
            orderId,
            status: updated.status,
            etaMinutes: updated.etaMinutes,
          });
        }
      } catch {
        // Ignore transient disconnect
      }
    }, delay);
  });
}

function getBearerToken(header?: string | null): string | null {
  if (!header) return null;
  const m = header.match(/^Bearer\s+(.+)$/i);
  return m ? m[1].trim() : null;
}

/**
 * Intelligent AI Chef Nusantara engine:
 * - Uses Neon AI Gateway if configured in env
 * - Otherwise parses budget, spice, peanut allergy, calories & Indonesian region
 *   and returns a structured dish + sambal add-on recommendation with one-click Cart action!
 */
async function buildAiChefResponse(userText: string): Promise<{
  text: string;
  recommendation: ChatRecommendation | null;
}> {
  const lower = userText.toLowerCase();

  // Extract budget like "50rb", "40.000", "35k", "50000"
  let maxBudget: number | null = null;
  const budgetMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(rb|ribu|k)?/);
  if (budgetMatch && (lower.includes('bawah') || lower.includes('maks') || lower.includes('budget') || lower.includes('hemat') || budgetMatch[2])) {
    const rawNum = Number(budgetMatch[1].replace('.', '').replace(',', '.'));
    maxBudget = rawNum < 1000 ? rawNum * 1000 : rawNum;
  }

  const wantsSpicy = lower.includes('pedas') || lower.includes('sambal') || lower.includes('nampol');
  const noPeanut = lower.includes('kacang') || lower.includes('alergi');
  const wantsLowCal = lower.includes('diet') || lower.includes('kalori') || lower.includes('sehat') || lower.includes('ringan');
  const wantsBali = lower.includes('bali') || lower.includes('ubud');
  const wantsLombok = lower.includes('lombok') || lower.includes('taliwang');
  const wantsPadang = lower.includes('padang') || lower.includes('balado') || lower.includes('minang');
  const wantsManado = lower.includes('manado') || lower.includes('sulawesi') || lower.includes('rica');

  let candidates = [...DISHES];
  if (noPeanut) candidates = candidates.filter((d) => !d.hasPeanut);
  if (maxBudget !== null) {
    const within = candidates.filter((d) => d.price <= maxBudget!);
    if (within.length > 0) candidates = within;
  }
  if (wantsBali) candidates = candidates.filter((d) => d.regionKey === 'bali');
  else if (wantsLombok) candidates = candidates.filter((d) => d.regionKey === 'lombok');
  else if (wantsPadang) candidates = candidates.filter((d) => d.regionKey === 'padang');
  else if (wantsManado) candidates = candidates.filter((d) => d.regionKey === 'sulawesi');
  else if (wantsLowCal) candidates = [...candidates].sort((a, b) => a.caloriesNum - b.caloriesNum);
  else if (wantsSpicy) candidates = candidates.filter((d) => d.isSpicy);

  const picked = candidates[0] ?? DISHES[2];
  const recommendedSpice: SpiceLevel = wantsSpicy ? 'pedas' : wantsLowCal ? 'original' : 'sedang';
  const recommendedAddonIds = wantsSpicy
    ? ['sambal-matah']
    : wantsLowCal
      ? []
      : ['kerupuk-udang'];

  // Optional live Neon AI Gateway LLM upgrade when credentials are supplied
  const gwUrl = process.env.NEON_AI_GATEWAY_URL?.trim();
  const gwKey = process.env.NEON_AI_GATEWAY_KEY?.trim();
  if (gwUrl && gwKey) {
    try {
      const llmRes = await fetch(`${gwUrl.replace(/\/$/, '')}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${gwKey}`,
        },
        body: JSON.stringify({
          model: process.env.NEON_AI_MODEL || 'gemini-2.5-flash',
          messages: [
            {
              role: 'system',
              content: `Kamu adalah AI Chef Dapur Nusantara yang ramah dan ringkas (maksimal 2 kalimat Bahasa Indonesia). Rekomendasikan hidangan "${picked.name}" (${formatRupiah(picked.price)}, ${picked.calories}, asal ${picked.region}) sesuai permintaan pelanggan.`,
            },
            { role: 'user', content: userText },
          ],
          max_tokens: 120,
        }),
      });
      if (llmRes.ok) {
        const data = (await llmRes.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const content = data.choices?.[0]?.message?.content?.trim();
        if (content) {
          return {
            text: content,
            recommendation: {
              dishId: picked.id,
              spiceLevel: recommendedSpice,
              addonIds: recommendedAddonIds,
              reason: `${picked.region} • ${picked.calories}`,
            },
          };
        }
      }
    } catch {
      // Fallback seamlessly to local culinary engine
    }
  }

  const addonNames = recommendedAddonIds
    .map((id) => ADDONS.find((a) => a.id === id)?.name)
    .filter(Boolean)
    .join(' + ');

  if (lower.includes('promo') || lower.includes('voucher') || lower.includes('diskon')) {
    return {
      text: `Gunakan kode NUSANTARA20 (diskon 20%) di tab Dompet Rasa, atau kumpulkan 2 stempel daerah untuk membuka RAJANUSANTARA30 (diskon 30% + gratis ongkir)! Coba mulai dengan ${picked.name} di bawah ini.`,
      recommendation: {
        dishId: picked.id,
        spiceLevel: recommendedSpice,
        addonIds: recommendedAddonIds,
        reason: `Cocok untuk buka stempel ${picked.region}`,
      },
    };
  }

  const parts: string[] = [];
  if (noPeanut) parts.push('bebas kacang');
  if (wantsLowCal) parts.push(`rendah kalori (${picked.calories})`);
  if (wantsSpicy) parts.push('berbumbu pedas mantap');
  if (maxBudget) parts.push(`sesuai budget di bawah ${formatRupiah(maxBudget)}`);

  const qualifier = parts.length > 0 ? `yang ${parts.join(', ')}` : `spesial khas ${picked.region}`;
  const text = `Saya rekomendasikan ${picked.name} (${formatRupiah(picked.price)}) ${qualifier}${addonNames ? `, makin nikmat dipadu ${addonNames}` : ''}. Klik tombol di bawah untuk langsung masuk keranjang!`;

  return {
    text,
    recommendation: {
      dishId: picked.id,
      spiceLevel: recommendedSpice,
      addonIds: recommendedAddonIds,
      reason: `${picked.region} • ${picked.calories}`,
    },
  };
}

app.get('/api/health', (c) => {
  return c.json({
    ok: true,
    storageMode: store.mode,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/bootstrap', async (c) => {
  const token = getBearerToken(c.req.header('Authorization'));
  const { userId, isAuthenticated } = await store.resolveUserId(token);
  const payload = await store.getBootstrap(userId, isAuthenticated);
  return c.json(payload);
});

app.post('/api/auth/request-otp', async (c) => {
  const body = (await c.req.json()) as { email?: string; name?: string };
  if (!body.email || !body.email.includes('@')) {
    return c.json({ error: 'Masukkan alamat email yang valid.' }, 400);
  }
  const { code } = await store.requestOtp(body.email, body.name);
  return c.json({
    ok: true,
    message: 'Kode OTP 6 digit telah dikirim.',
    devOtpPreview: code,
  });
});

app.post('/api/auth/verify-otp', async (c) => {
  const body = (await c.req.json()) as { email?: string; code?: string };
  if (!body.email || !body.code) {
    return c.json({ error: 'Email dan kode OTP wajib diisi.' }, 400);
  }
  const verified = await store.verifyOtp(body.email, body.code);
  if (!verified) {
    return c.json({ error: 'Kode OTP tidak valid atau sudah kedaluwarsa.' }, 401);
  }
  const bootstrap = await store.getBootstrap(verified.userId, true);
  return c.json({
    ok: true,
    token: verified.token,
    bootstrap,
  });
});

app.post('/api/auth/logout', async (c) => {
  const token = getBearerToken(c.req.header('Authorization'));
  await store.logout(token);
  const bootstrap = await store.getBootstrap('user-guest-arya', false);
  return c.json({ ok: true, bootstrap });
});

app.post('/api/favorites/toggle', async (c) => {
  const token = getBearerToken(c.req.header('Authorization'));
  const { userId } = await store.resolveUserId(token);
  const body = (await c.req.json()) as { dishId?: string };
  if (!body.dishId) return c.json({ error: 'dishId wajib diisi' }, 400);
  const favorites = await store.toggleFavorite(userId, body.dishId);
  return c.json({ ok: true, favorites });
});

app.patch('/api/profile/spice', async (c) => {
  const token = getBearerToken(c.req.header('Authorization'));
  const { userId } = await store.resolveUserId(token);
  const body = (await c.req.json()) as { spice?: SpiceLevel };
  if (!body.spice) return c.json({ error: 'spice wajib diisi' }, 400);
  await store.updateDefaultSpice(userId, body.spice);
  return c.json({ ok: true, defaultSpice: body.spice });
});

app.post('/api/wallet/topup', async (c) => {
  const token = getBearerToken(c.req.header('Authorization'));
  const { userId } = await store.resolveUserId(token);
  const body = (await c.req.json()) as { amount?: number; method?: string };
  const amount = Number(body.amount ?? 0);
  if (amount <= 0 || amount > 5000000) {
    return c.json({ error: 'Nominal top up tidak valid.' }, 400);
  }
  const walletBalance = await store.topUpWallet(userId, amount, body.method || 'QRIS');
  return c.json({ ok: true, walletBalance });
});

app.post('/api/addresses', async (c) => {
  const token = getBearerToken(c.req.header('Authorization'));
  const { userId } = await store.resolveUserId(token);
  const body = (await c.req.json()) as {
    label?: string;
    detail?: string;
    branchName?: string;
    distanceKm?: number;
    deliveryFee?: number;
  };
  if (!body.label?.trim() || !body.detail?.trim()) {
    return c.json({ error: 'Label dan alamat lengkap wajib diisi.' }, 400);
  }
  const distanceKm = Number(body.distanceKm ?? 2.8);
  const deliveryFee = Number(body.deliveryFee ?? Math.round(5000 + distanceKm * 2000));
  const addresses = await store.addAddress(userId, {
    label: body.label.trim(),
    detail: body.detail.trim(),
    branchName: body.branchName?.trim() || 'Dapur Kemang',
    distanceKm,
    deliveryFee,
  });
  return c.json({ ok: true, addresses });
});

app.patch('/api/addresses/:id/select', async (c) => {
  const token = getBearerToken(c.req.header('Authorization'));
  const { userId } = await store.resolveUserId(token);
  const addressId = c.req.param('id');
  const addresses = await store.selectAddress(userId, addressId);
  return c.json({ ok: true, addresses });
});

app.post('/api/orders', async (c) => {
  const token = getBearerToken(c.req.header('Authorization'));
  const { userId } = await store.resolveUserId(token);
  const body = (await c.req.json()) as {
    items: CartItem[];
    subtotal: number;
    discount: number;
    deliveryFee: number;
    total: number;
    paymentMethod: PaymentMethod;
    voucherCode?: string;
    addressLabel: string;
    branchName: string;
    scheduledSlot?: string | null;
    isGroupOrder?: boolean;
  };

  if (!Array.isArray(body.items) || body.items.length === 0) {
    return c.json({ error: 'Keranjang kosong.' }, 400);
  }

  const result = await store.createOrder(userId, body);
  scheduleLiveOrderProgression(userId, result.order.id);
  return c.json({ ok: true, ...result });
});

app.patch('/api/orders/:id/advance', async (c) => {
  const token = getBearerToken(c.req.header('Authorization'));
  const { userId, isAuthenticated } = await store.resolveUserId(token);
  const orderId = c.req.param('id');
  const boot = await store.getBootstrap(userId, isAuthenticated);
  const current = boot.orders.find((o) => o.id === orderId);
  if (!current) return c.json({ error: 'Pesanan tidak ditemukan.' }, 404);

  const curIdx = STATUS_FLOW.findIndex((s) => s.status === current.status);
  const nextStep = STATUS_FLOW[Math.min(STATUS_FLOW.length - 1, curIdx + 1)];
  const updated = await store.updateOrderStatus(userId, orderId, nextStep.status, nextStep.eta);
  if (updated) {
    broadcastOrderUpdate(userId, {
      orderId,
      status: updated.status,
      etaMinutes: updated.etaMinutes,
    });
  }
  return c.json({ ok: true, order: updated });
});

app.get('/api/orders/stream', async (c) => {
  const token = c.req.query('token') || getBearerToken(c.req.header('Authorization'));
  const { userId } = await store.resolveUserId(token);

  return streamSSE(c, async (stream) => {
    const sendEvent = (evt: OrderEventPayload) => {
      void stream.writeSSE({
        event: 'order_status',
        data: JSON.stringify(evt),
      });
    };

    if (!sseClients.has(userId)) sseClients.set(userId, new Set());
    sseClients.get(userId)!.add(sendEvent);

    await stream.writeSSE({
      event: 'connected',
      data: JSON.stringify({ storageMode: store.mode }),
    });

    const heartbeat = setInterval(() => {
      void stream.writeSSE({ event: 'ping', data: 'ok' });
    }, 20000);

    stream.onAbort(() => {
      clearInterval(heartbeat);
      sseClients.get(userId)?.delete(sendEvent);
    });

    // Keep open until client disconnects
    await new Promise(() => {});
  });
});

app.post('/api/ai-chef', async (c) => {
  const token = getBearerToken(c.req.header('Authorization'));
  const { userId } = await store.resolveUserId(token);
  const body = (await c.req.json()) as { text?: string };
  const text = body.text?.trim();
  if (!text) return c.json({ error: 'Pesan kosong.' }, 400);

  const nowTime = new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const userMsg: ChatMessage = {
    id: `u-${Date.now()}`,
    sender: 'user',
    text,
    time: nowTime,
  };

  const ai = await buildAiChefResponse(text);
  const chefMsg: ChatMessage = {
    id: `c-${Date.now() + 1}`,
    sender: 'chef',
    text: ai.text,
    time: nowTime,
    recommendation: ai.recommendation,
  };

  await store.appendChatMessages(userId, [userMsg, chefMsg]);
  return c.json({ ok: true, userMsg, chefMsg });
});

const port = Number(process.env.API_PORT || 3001);
console.log(
  `[Kuliner Nusantara API] listening on http://localhost:${port} (storage: ${store.mode})`
);
serve({ fetch: app.fetch, port });
