import { DEFAULT_ADDRESSES, DISHES, INITIAL_CHAT_MESSAGES, REGION_MISSIONS } from '../data/menu';
import { buildAiChefReply } from './aiChefEngine';
import type {
  BootstrapPayload,
  CartItem,
  ChatMessage,
  DeliveryAddress,
  LoyaltyStamp,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  RegionStampKey,
  SpiceLevel,
  UserProfile,
} from '../types/food';

const STORAGE_KEY = 'kuliner_nusantara_static_portfolio_v1';
const TOKEN_KEY = 'kuliner_nusantara_session_token';
const GUEST_USER_ID = 'user-guest-arya';

interface StoredUser extends UserProfile {
  favorites: Record<string, boolean>;
  addresses: DeliveryAddress[];
  orders: OrderRecord[];
  loyaltyStamps: LoyaltyStamp[];
  chatMessages: ChatMessage[];
}

interface PortfolioDb {
  users: Record<string, StoredUser>;
  sessions: Record<string, string>;
  otps: Record<string, { code: string; name: string; expiresAt: number }>;
}

type OrderStatusListener = (evt: {
  orderId: string;
  status: OrderStatus;
  etaMinutes: number;
}) => void;

const orderListeners = new Set<OrderStatusListener>();

export function subscribeOrderStatus(listener: OrderStatusListener): () => void {
  orderListeners.add(listener);
  return () => {
    orderListeners.delete(listener);
  };
}

function emitOrderStatus(evt: {
  orderId: string;
  status: OrderStatus;
  etaMinutes: number;
}) {
  for (const fn of orderListeners) fn(evt);
}

const STATUS_FLOW: { status: OrderStatus; eta: number }[] = [
  { status: 'Diterima', eta: 24 },
  { status: 'Dimasak di Dapur', eta: 18 },
  { status: 'Diantar Kurir', eta: 9 },
  { status: 'Tiba', eta: 0 },
];

export function getStoredToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null) {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore storage errors
  }
}

function createDefaultUser(
  id: string,
  email: string,
  name: string,
  isAuthenticated: boolean
): StoredUser {
  return {
    id,
    email,
    name,
    tier: 'Member Emas',
    walletBalance: 485000,
    loyaltyPoints: 120,
    defaultSpice: 'sedang',
    isAuthenticated,
    favorites: { 'rendang-padang': true },
    addresses: DEFAULT_ADDRESSES.map((a) => ({ ...a })),
    orders: [],
    loyaltyStamps: [
      {
        regionKey: 'jawa',
        regionLabel: 'Jawa',
        unlockedAt: 'Stempel Selamat Datang',
      },
    ],
    chatMessages: [...INITIAL_CHAT_MESSAGES],
  };
}

function loadDb(): PortfolioDb {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PortfolioDb;
      if (parsed?.users?.[GUEST_USER_ID]) return parsed;
    }
  } catch {
    // Ignore corrupted storage
  }
  const fresh: PortfolioDb = {
    users: {
      [GUEST_USER_ID]: createDefaultUser(
        GUEST_USER_ID,
        'arya@nusantara.id',
        'Arya Nusantara',
        false
      ),
    },
    sessions: {},
    otps: {},
  };
  saveDb(fresh);
  return fresh;
}

function saveDb(db: PortfolioDb) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore quota errors
  }
}

function getActiveUser(db: PortfolioDb): { user: StoredUser; isAuthenticated: boolean } {
  const token = getStoredToken();
  if (token && db.sessions[token] && db.users[db.sessions[token]]) {
    return { user: db.users[db.sessions[token]], isAuthenticated: true };
  }
  return { user: db.users[GUEST_USER_ID], isAuthenticated: false };
}

function toBootstrap(user: StoredUser, isAuthenticated: boolean): BootstrapPayload {
  return {
    storageMode: 'local-persistent',
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      tier: user.tier,
      walletBalance: user.walletBalance,
      loyaltyPoints: user.loyaltyPoints,
      defaultSpice: user.defaultSpice,
      isAuthenticated,
    },
    favorites: { ...user.favorites },
    addresses: user.addresses.map((a) => ({ ...a })),
    orders: user.orders.map((o) => ({ ...o })),
    loyaltyStamps: user.loyaltyStamps.map((s) => ({ ...s })),
    chatMessages: user.chatMessages.map((m) => ({ ...m })),
  };
}

function scheduleStaticOrderProgression(userId: string, orderId: string) {
  const delaysMs = [12000, 26000, 42000];
  delaysMs.forEach((delay, idx) => {
    const step = STATUS_FLOW[idx + 1];
    window.setTimeout(() => {
      const db = loadDb();
      const user = db.users[userId];
      if (!user) return;
      const ord = user.orders.find((o) => o.id === orderId);
      if (!ord) return;
      const curIdx = STATUS_FLOW.findIndex((s) => s.status === ord.status);
      if (curIdx >= idx + 1) return;
      ord.status = step.status;
      ord.etaMinutes = step.eta;
      saveDb(db);
      emitOrderStatus({ orderId, status: ord.status, etaMinutes: ord.etaMinutes });
    }, delay);
  });
}

/**
 * 100% Static Portfolio Engine powered by browser localStorage.
 * Works identically on `npm run dev` and static GitHub Pages with zero backend required.
 */
export const api = {
  async bootstrap(): Promise<BootstrapPayload> {
    const db = loadDb();
    const { user, isAuthenticated } = getActiveUser(db);
    return toBootstrap(user, isAuthenticated);
  },

  async requestOtp(
    email: string,
    name?: string
  ): Promise<{ ok: boolean; message: string; devOtpPreview: string }> {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes('@')) {
      throw new Error('Masukkan alamat email yang valid.');
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const displayName = (name?.trim() || cleanEmail.split('@')[0].replace(/[._-]/g, ' '))
      .replace(/\b\w/g, (c) => c.toUpperCase());

    const db = loadDb();
    db.otps[cleanEmail] = {
      code,
      name: displayName,
      expiresAt: Date.now() + 5 * 60 * 1000,
    };
    saveDb(db);
    return {
      ok: true,
      message: 'Kode OTP 6 digit siap digunakan.',
      devOtpPreview: code,
    };
  },

  async verifyOtp(
    email: string,
    code: string
  ): Promise<{ ok: boolean; token: string; bootstrap: BootstrapPayload }> {
    const cleanEmail = email.trim().toLowerCase();
    const db = loadDb();
    const otpRec = db.otps[cleanEmail];
    if (!otpRec || otpRec.code !== code.trim() || otpRec.expiresAt < Date.now()) {
      throw new Error('Kode OTP tidak valid atau sudah kedaluwarsa.');
    }

    let user = Object.values(db.users).find((u) => u.email === cleanEmail);
    if (!user) {
      const newId = `user-${Math.random().toString(36).slice(2, 10)}`;
      user = createDefaultUser(newId, cleanEmail, otpRec.name, true);
      db.users[newId] = user;
    } else {
      user.isAuthenticated = true;
    }

    const token = `demo-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
    db.sessions[token] = user.id;
    delete db.otps[cleanEmail];
    saveDb(db);

    return {
      ok: true,
      token,
      bootstrap: toBootstrap(user, true),
    };
  },

  async logout(): Promise<{ ok: boolean; bootstrap: BootstrapPayload }> {
    const db = loadDb();
    const token = getStoredToken();
    if (token) delete db.sessions[token];
    saveDb(db);
    return {
      ok: true,
      bootstrap: toBootstrap(db.users[GUEST_USER_ID], false),
    };
  },

  async toggleFavorite(
    dishId: string
  ): Promise<{ ok: boolean; favorites: Record<string, boolean> }> {
    const db = loadDb();
    const { user } = getActiveUser(db);
    user.favorites[dishId] = !user.favorites[dishId];
    if (!user.favorites[dishId]) delete user.favorites[dishId];
    saveDb(db);
    return { ok: true, favorites: { ...user.favorites } };
  },

  async updateDefaultSpice(
    spice: SpiceLevel
  ): Promise<{ ok: boolean; defaultSpice: SpiceLevel }> {
    const db = loadDb();
    const { user } = getActiveUser(db);
    user.defaultSpice = spice;
    saveDb(db);
    return { ok: true, defaultSpice: spice };
  },

  async topUpWallet(
    amount: number
  ): Promise<{ ok: boolean; walletBalance: number }> {
    const db = loadDb();
    const { user } = getActiveUser(db);
    user.walletBalance += amount;
    saveDb(db);
    return { ok: true, walletBalance: user.walletBalance };
  },

  async addAddress(payload: {
    label: string;
    detail: string;
    branchName: string;
    distanceKm: number;
    deliveryFee: number;
  }): Promise<{ ok: boolean; addresses: DeliveryAddress[] }> {
    const db = loadDb();
    const { user } = getActiveUser(db);
    user.addresses = user.addresses.map((a) => ({ ...a, isSelected: false }));
    user.addresses.push({
      id: `addr-${Date.now()}`,
      label: payload.label,
      recipient: user.name,
      detail: payload.detail,
      branchName: payload.branchName,
      distanceKm: payload.distanceKm,
      deliveryFee: payload.deliveryFee,
      isSelected: true,
    });
    saveDb(db);
    return { ok: true, addresses: user.addresses.map((a) => ({ ...a })) };
  },

  async selectAddress(
    addressId: string
  ): Promise<{ ok: boolean; addresses: DeliveryAddress[] }> {
    const db = loadDb();
    const { user } = getActiveUser(db);
    user.addresses = user.addresses.map((a) => ({
      ...a,
      isSelected: a.id === addressId,
    }));
    saveDb(db);
    return { ok: true, addresses: user.addresses.map((a) => ({ ...a })) };
  },

  async createOrder(payload: {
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
  }): Promise<{
    ok: boolean;
    order: OrderRecord;
    walletBalance: number;
    loyaltyPoints: number;
    loyaltyStamps: LoyaltyStamp[];
  }> {
    const db = loadDb();
    const { user } = getActiveUser(db);
    const nowTime = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const couriers = [
      { name: 'Budi Santoso', plate: 'B 4821 KLR' },
      { name: 'Raka Pratama', plate: 'B 6190 NST' },
      { name: 'Deni Wijaya', plate: 'B 3318 JKT' },
    ];
    const courier = couriers[Math.floor(Math.random() * couriers.length)];

    const order: OrderRecord = {
      id: `NS-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: `Hari ini, ${nowTime}`,
      items: payload.items,
      subtotal: payload.subtotal,
      discount: payload.discount,
      deliveryFee: payload.deliveryFee,
      total: payload.total,
      status: 'Diterima',
      paymentMethod: payload.paymentMethod,
      voucherCode: payload.voucherCode,
      addressLabel: payload.addressLabel,
      branchName: payload.branchName,
      courierName: courier.name,
      courierPlate: courier.plate,
      etaMinutes: 24,
      scheduledSlot: payload.scheduledSlot ?? null,
      isGroupOrder: Boolean(payload.isGroupOrder),
    };

    if (payload.paymentMethod === 'dompet') {
      user.walletBalance = Math.max(0, user.walletBalance - payload.total);
    }
    user.loyaltyPoints += Math.max(25, Math.round(payload.total / 1000));
    user.orders.unshift(order);

    const orderedRegionKeys = new Set<RegionStampKey>();
    for (const item of payload.items) {
      const dish = DISHES.find((d) => d.id === item.dish.id);
      if (dish) orderedRegionKeys.add(dish.regionKey);
    }
    for (const rk of orderedRegionKeys) {
      if (!user.loyaltyStamps.some((s) => s.regionKey === rk)) {
        const meta = REGION_MISSIONS.find((m) => m.key === rk);
        if (meta) {
          user.loyaltyStamps.push({
            regionKey: rk,
            regionLabel: meta.label,
            unlockedAt: `Hari ini, ${nowTime}`,
          });
        }
      }
    }

    saveDb(db);
    scheduleStaticOrderProgression(user.id, order.id);

    return {
      ok: true,
      order,
      walletBalance: user.walletBalance,
      loyaltyPoints: user.loyaltyPoints,
      loyaltyStamps: user.loyaltyStamps.map((s) => ({ ...s })),
    };
  },

  async advanceOrder(orderId: string): Promise<{ ok: boolean; order: OrderRecord | null }> {
    const db = loadDb();
    const { user } = getActiveUser(db);
    const ord = user.orders.find((o) => o.id === orderId);
    if (!ord) return { ok: false, order: null };
    const curIdx = STATUS_FLOW.findIndex((s) => s.status === ord.status);
    const nextStep = STATUS_FLOW[Math.min(STATUS_FLOW.length - 1, curIdx + 1)];
    ord.status = nextStep.status;
    ord.etaMinutes = nextStep.eta;
    saveDb(db);
    emitOrderStatus({ orderId, status: ord.status, etaMinutes: ord.etaMinutes });
    return { ok: true, order: { ...ord } };
  },

  async sendAiChefMessage(
    text: string
  ): Promise<{ ok: boolean; userMsg: ChatMessage; chefMsg: ChatMessage }> {
    const db = loadDb();
    const { user } = getActiveUser(db);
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
    const ai = buildAiChefReply(text, user.chatMessages);
    const chefMsg: ChatMessage = {
      id: `c-${Date.now() + 1}`,
      sender: 'chef',
      text: ai.text,
      time: nowTime,
      recommendation: ai.recommendation,
      recommendations: ai.recommendations,
    };

    user.chatMessages.push(userMsg, chefMsg);
    if (user.chatMessages.length > 60) {
      user.chatMessages = user.chatMessages.slice(-60);
    }
    saveDb(db);
    return { ok: true, userMsg, chefMsg };
  },
};
