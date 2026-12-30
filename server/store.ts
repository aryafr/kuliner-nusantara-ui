import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { neon } from '@neondatabase/serverless';
import {
  DEFAULT_ADDRESSES,
  DISHES,
  INITIAL_CHAT_MESSAGES,
  REGION_MISSIONS,
} from '../src/data/menu.js';
import type {
  BootstrapPayload,
  CartItem,
  ChatMessage,
  ChatRecommendation,
  DeliveryAddress,
  LoyaltyStamp,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  RegionStampKey,
  SpiceLevel,
  UserProfile,
} from '../src/types/food.js';

interface UserRecord extends UserProfile {
  favorites: Record<string, boolean>;
  addresses: DeliveryAddress[];
  orders: OrderRecord[];
  loyaltyStamps: LoyaltyStamp[];
  chatMessages: ChatMessage[];
}

interface LocalDbFile {
  users: Record<string, UserRecord>;
  sessions: Record<string, string>; // token -> userId
  otps: Record<string, { code: string; name: string; expiresAt: number }>;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'kuliner-store.json');
const GUEST_USER_ID = 'user-guest-arya';

function createDefaultUser(id: string, email: string, name: string, isAuthenticated: boolean): UserRecord {
  return {
    id,
    email,
    name,
    tier: 'Member Emas',
    walletBalance: 485000,
    loyaltyPoints: 120,
    defaultSpice: 'sedang',
    isAuthenticated,
    favorites: { 'kari-telur-nusantara': true },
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

function loadLocalDb(): LocalDbFile {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    const initial: LocalDbFile = {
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
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) as LocalDbFile;
    if (!parsed.users[GUEST_USER_ID]) {
      parsed.users[GUEST_USER_ID] = createDefaultUser(
        GUEST_USER_ID,
        'arya@nusantara.id',
        'Arya Nusantara',
        false
      );
    }
    return parsed;
  } catch {
    const fallback: LocalDbFile = {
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
    return fallback;
  }
}

function saveLocalDb(db: LocalDbFile) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
}

const databaseUrl = process.env.DATABASE_URL?.trim();
const sql = databaseUrl ? neon(databaseUrl) : null;
const storageMode: 'neon-postgres' | 'local-persistent' = sql
  ? 'neon-postgres'
  : 'local-persistent';

// In-memory OTP store for Neon mode as well (short-lived 5 min OTPs)
const memoryOtps = new Map<string, { code: string; name: string; expiresAt: number }>();

async function ensurePgUser(userId: string, email = 'arya@nusantara.id', name = 'Arya Nusantara') {
  if (!sql) return;
  await sql`
    INSERT INTO users (id, email, name)
    VALUES (${userId}, ${email}, ${name})
    ON CONFLICT (id) DO NOTHING
  `;
  const existingAddr = await sql`SELECT id FROM addresses WHERE user_id = ${userId} LIMIT 1`;
  if (existingAddr.length === 0) {
    for (const a of DEFAULT_ADDRESSES) {
      await sql`
        INSERT INTO addresses (id, user_id, label, recipient, detail, branch_name, distance_km, delivery_fee, is_selected)
        VALUES (${`${userId}-${a.id}`}, ${userId}, ${a.label}, ${name}, ${a.detail}, ${a.branchName}, ${a.distanceKm}, ${a.deliveryFee}, ${a.isSelected})
        ON CONFLICT (id) DO NOTHING
      `;
    }
  }
  const existingStamps = await sql`SELECT region_key FROM loyalty_stamps WHERE user_id = ${userId} LIMIT 1`;
  if (existingStamps.length === 0) {
    await sql`
      INSERT INTO loyalty_stamps (user_id, region_key, region_label)
      VALUES (${userId}, 'jawa', 'Jawa')
      ON CONFLICT DO NOTHING
    `;
  }
}

export const store = {
  mode: storageMode,

  async resolveUserId(token?: string | null): Promise<{ userId: string; isAuthenticated: boolean }> {
    if (!token) return { userId: GUEST_USER_ID, isAuthenticated: false };
    if (sql) {
      const rows = await sql`
        SELECT user_id FROM sessions WHERE token = ${token} AND expires_at > NOW() LIMIT 1
      `;
      if (rows.length > 0) {
        return { userId: String(rows[0].user_id), isAuthenticated: true };
      }
      return { userId: GUEST_USER_ID, isAuthenticated: false };
    }
    const db = loadLocalDb();
    const uid = db.sessions[token];
    if (uid && db.users[uid]) {
      return { userId: uid, isAuthenticated: true };
    }
    return { userId: GUEST_USER_ID, isAuthenticated: false };
  },

  async requestOtp(email: string, name?: string): Promise<{ code: string }> {
    const cleanEmail = email.trim().toLowerCase();
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const displayName = name?.trim() || cleanEmail.split('@')[0].replace(/[._-]/g, ' ');
    const record = {
      code,
      name: displayName.replace(/\b\w/g, (c) => c.toUpperCase()),
      expiresAt: Date.now() + 5 * 60 * 1000,
    };
    memoryOtps.set(cleanEmail, record);
    if (!sql) {
      const db = loadLocalDb();
      db.otps[cleanEmail] = record;
      saveLocalDb(db);
    }
    return { code };
  },

  async verifyOtp(email: string, code: string): Promise<{ token: string; userId: string } | null> {
    const cleanEmail = email.trim().toLowerCase();
    const db = sql ? null : loadLocalDb();
    const otpRecord = memoryOtps.get(cleanEmail) ?? db?.otps[cleanEmail];
    if (!otpRecord || otpRecord.code !== code.trim() || otpRecord.expiresAt < Date.now()) {
      return null;
    }

    const token = crypto.randomBytes(24).toString('hex');

    if (sql) {
      const existing = await sql`SELECT id FROM users WHERE email = ${cleanEmail} LIMIT 1`;
      const userId =
        existing.length > 0
          ? String(existing[0].id)
          : `user-${crypto.randomUUID().slice(0, 8)}`;
      await ensurePgUser(userId, cleanEmail, otpRecord.name);
      await sql`
        INSERT INTO sessions (token, user_id, expires_at)
        VALUES (${token}, ${userId}, NOW() + INTERVAL '14 days')
      `;
      memoryOtps.delete(cleanEmail);
      return { token, userId };
    }

    const localDb = db!;
    let user = Object.values(localDb.users).find((u) => u.email === cleanEmail);
    if (!user) {
      const newId = `user-${crypto.randomUUID().slice(0, 8)}`;
      user = createDefaultUser(newId, cleanEmail, otpRecord.name, true);
      localDb.users[newId] = user;
    } else {
      user.isAuthenticated = true;
    }
    localDb.sessions[token] = user.id;
    delete localDb.otps[cleanEmail];
    memoryOtps.delete(cleanEmail);
    saveLocalDb(localDb);
    return { token, userId: user.id };
  },

  async logout(token?: string | null): Promise<void> {
    if (!token) return;
    if (sql) {
      await sql`DELETE FROM sessions WHERE token = ${token}`;
      return;
    }
    const db = loadLocalDb();
    delete db.sessions[token];
    saveLocalDb(db);
  },

  async getBootstrap(userId: string, isAuthenticated: boolean): Promise<BootstrapPayload> {
    if (sql) {
      await ensurePgUser(userId);
      const [userRow] = await sql`SELECT * FROM users WHERE id = ${userId} LIMIT 1`;
      const favRows = await sql`SELECT dish_id FROM favorites WHERE user_id = ${userId}`;
      const addrRows = await sql`SELECT * FROM addresses WHERE user_id = ${userId} ORDER BY created_at ASC`;
      const orderRows = await sql`SELECT * FROM orders WHERE user_id = ${userId} ORDER BY created_at DESC LIMIT 20`;
      const stampRows = await sql`SELECT * FROM loyalty_stamps WHERE user_id = ${userId} ORDER BY unlocked_at ASC`;
      const chatRows = await sql`SELECT * FROM chat_messages WHERE user_id = ${userId} ORDER BY created_at ASC LIMIT 40`;

      const favorites: Record<string, boolean> = {};
      for (const r of favRows) favorites[String(r.dish_id)] = true;

      const addresses: DeliveryAddress[] = addrRows.map((a) => ({
        id: String(a.id),
        label: String(a.label),
        recipient: String(a.recipient),
        detail: String(a.detail),
        branchName: String(a.branch_name),
        distanceKm: Number(a.distance_km),
        deliveryFee: Number(a.delivery_fee),
        isSelected: Boolean(a.is_selected),
      }));

      const orders: OrderRecord[] = orderRows.map((o) => ({
        id: String(o.id),
        createdAt: new Date(String(o.created_at)).toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        items: (o.items_json as CartItem[]) ?? [],
        subtotal: Number(o.subtotal),
        discount: Number(o.discount),
        deliveryFee: Number(o.delivery_fee),
        total: Number(o.total),
        status: String(o.status) as OrderStatus,
        paymentMethod: String(o.payment_method) as PaymentMethod,
        voucherCode: o.voucher_code ? String(o.voucher_code) : undefined,
        addressLabel: String(o.address_label),
        branchName: String(o.branch_name),
        courierName: String(o.courier_name),
        courierPlate: String(o.courier_plate),
        etaMinutes: Number(o.eta_minutes),
        scheduledSlot: o.scheduled_slot ? String(o.scheduled_slot) : null,
        isGroupOrder: Boolean(o.is_group_order),
      }));

      const loyaltyStamps: LoyaltyStamp[] = stampRows.map((s) => ({
        regionKey: String(s.region_key) as RegionStampKey,
        regionLabel: String(s.region_label),
        unlockedAt: new Date(String(s.unlocked_at)).toLocaleDateString('id-ID'),
      }));

      const chatMessages: ChatMessage[] =
        chatRows.length > 0
          ? chatRows.map((c) => ({
              id: String(c.id),
              sender: c.sender === 'user' ? 'user' : 'chef',
              text: String(c.text),
              time: new Date(String(c.created_at)).toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
              }),
              recommendation: (c.recommendation_json as ChatRecommendation | null) ?? null,
            }))
          : [...INITIAL_CHAT_MESSAGES];

      return {
        storageMode,
        user: {
          id: String(userRow.id),
          email: String(userRow.email),
          name: String(userRow.name),
          tier: String(userRow.tier),
          walletBalance: Number(userRow.wallet_balance),
          loyaltyPoints: Number(userRow.loyalty_points),
          defaultSpice: String(userRow.default_spice) as SpiceLevel,
          isAuthenticated,
        },
        favorites,
        addresses,
        orders,
        loyaltyStamps,
        chatMessages,
      };
    }

    const db = loadLocalDb();
    const u = db.users[userId] ?? db.users[GUEST_USER_ID];
    return {
      storageMode,
      user: {
        id: u.id,
        email: u.email,
        name: u.name,
        tier: u.tier,
        walletBalance: u.walletBalance,
        loyaltyPoints: u.loyaltyPoints,
        defaultSpice: u.defaultSpice,
        isAuthenticated,
      },
      favorites: u.favorites,
      addresses: u.addresses,
      orders: u.orders,
      loyaltyStamps: u.loyaltyStamps,
      chatMessages: u.chatMessages,
    };
  },

  async toggleFavorite(userId: string, dishId: string): Promise<Record<string, boolean>> {
    if (sql) {
      await ensurePgUser(userId);
      const exists = await sql`
        SELECT dish_id FROM favorites WHERE user_id = ${userId} AND dish_id = ${dishId}
      `;
      if (exists.length > 0) {
        await sql`DELETE FROM favorites WHERE user_id = ${userId} AND dish_id = ${dishId}`;
      } else {
        await sql`INSERT INTO favorites (user_id, dish_id) VALUES (${userId}, ${dishId})`;
      }
      const rows = await sql`SELECT dish_id FROM favorites WHERE user_id = ${userId}`;
      const favs: Record<string, boolean> = {};
      for (const r of rows) favs[String(r.dish_id)] = true;
      return favs;
    }

    const db = loadLocalDb();
    const u = db.users[userId] ?? db.users[GUEST_USER_ID];
    u.favorites[dishId] = !u.favorites[dishId];
    if (!u.favorites[dishId]) delete u.favorites[dishId];
    saveLocalDb(db);
    return u.favorites;
  },

  async updateDefaultSpice(userId: string, spice: SpiceLevel): Promise<void> {
    if (sql) {
      await ensurePgUser(userId);
      await sql`UPDATE users SET default_spice = ${spice} WHERE id = ${userId}`;
      return;
    }
    const db = loadLocalDb();
    const u = db.users[userId] ?? db.users[GUEST_USER_ID];
    u.defaultSpice = spice;
    saveLocalDb(db);
  },

  async topUpWallet(userId: string, amount: number, method = 'QRIS'): Promise<number> {
    if (sql) {
      await ensurePgUser(userId);
      const [row] = await sql`
        UPDATE users SET wallet_balance = wallet_balance + ${amount}
        WHERE id = ${userId} RETURNING wallet_balance
      `;
      await sql`
        INSERT INTO wallet_transactions (id, user_id, type, title, amount, method)
        VALUES (${`tx-${Date.now()}`}, ${userId}, 'topup', 'Top Up Dompet Rasa', ${amount}, ${method})
      `;
      return Number(row.wallet_balance);
    }
    const db = loadLocalDb();
    const u = db.users[userId] ?? db.users[GUEST_USER_ID];
    u.walletBalance += amount;
    saveLocalDb(db);
    return u.walletBalance;
  },

  async addAddress(
    userId: string,
    payload: { label: string; detail: string; branchName: string; distanceKm: number; deliveryFee: number }
  ): Promise<DeliveryAddress[]> {
    const newAddrId = `addr-${Date.now()}`;
    if (sql) {
      await ensurePgUser(userId);
      const [u] = await sql`SELECT name FROM users WHERE id = ${userId} LIMIT 1`;
      await sql`UPDATE addresses SET is_selected = FALSE WHERE user_id = ${userId}`;
      await sql`
        INSERT INTO addresses (id, user_id, label, recipient, detail, branch_name, distance_km, delivery_fee, is_selected)
        VALUES (${newAddrId}, ${userId}, ${payload.label}, ${String(u?.name ?? 'Arya')}, ${payload.detail}, ${payload.branchName}, ${payload.distanceKm}, ${payload.deliveryFee}, TRUE)
      `;
      const rows = await sql`SELECT * FROM addresses WHERE user_id = ${userId} ORDER BY created_at ASC`;
      return rows.map((a) => ({
        id: String(a.id),
        label: String(a.label),
        recipient: String(a.recipient),
        detail: String(a.detail),
        branchName: String(a.branch_name),
        distanceKm: Number(a.distance_km),
        deliveryFee: Number(a.delivery_fee),
        isSelected: Boolean(a.is_selected),
      }));
    }

    const db = loadLocalDb();
    const u = db.users[userId] ?? db.users[GUEST_USER_ID];
    u.addresses = u.addresses.map((a) => ({ ...a, isSelected: false }));
    u.addresses.push({
      id: newAddrId,
      label: payload.label,
      recipient: u.name,
      detail: payload.detail,
      branchName: payload.branchName,
      distanceKm: payload.distanceKm,
      deliveryFee: payload.deliveryFee,
      isSelected: true,
    });
    saveLocalDb(db);
    return u.addresses;
  },

  async selectAddress(userId: string, addressId: string): Promise<DeliveryAddress[]> {
    if (sql) {
      await sql`UPDATE addresses SET is_selected = (id = ${addressId}) WHERE user_id = ${userId}`;
      const rows = await sql`SELECT * FROM addresses WHERE user_id = ${userId} ORDER BY created_at ASC`;
      return rows.map((a) => ({
        id: String(a.id),
        label: String(a.label),
        recipient: String(a.recipient),
        detail: String(a.detail),
        branchName: String(a.branch_name),
        distanceKm: Number(a.distance_km),
        deliveryFee: Number(a.delivery_fee),
        isSelected: Boolean(a.is_selected),
      }));
    }

    const db = loadLocalDb();
    const u = db.users[userId] ?? db.users[GUEST_USER_ID];
    u.addresses = u.addresses.map((a) => ({ ...a, isSelected: a.id === addressId }));
    saveLocalDb(db);
    return u.addresses;
  },

  async createOrder(
    userId: string,
    input: {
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
    }
  ): Promise<{ order: OrderRecord; walletBalance: number; loyaltyPoints: number; loyaltyStamps: LoyaltyStamp[] }> {
    const orderId = `NS-${Math.floor(1000 + Math.random() * 9000)}`;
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
      id: orderId,
      createdAt: `Hari ini, ${nowTime}`,
      items: input.items,
      subtotal: input.subtotal,
      discount: input.discount,
      deliveryFee: input.deliveryFee,
      total: input.total,
      status: 'Diterima',
      paymentMethod: input.paymentMethod,
      voucherCode: input.voucherCode,
      addressLabel: input.addressLabel,
      branchName: input.branchName,
      courierName: courier.name,
      courierPlate: courier.plate,
      etaMinutes: 24,
      scheduledSlot: input.scheduledSlot ?? null,
      isGroupOrder: Boolean(input.isGroupOrder),
    };

    const earnedPoints = Math.max(25, Math.round(input.total / 1000));
    const orderedRegionKeys = new Set<RegionStampKey>();
    for (const item of input.items) {
      const dish = DISHES.find((d) => d.id === item.dish.id);
      if (dish) orderedRegionKeys.add(dish.regionKey);
    }

    if (sql) {
      await ensurePgUser(userId);
      const debit = input.paymentMethod === 'dompet' ? input.total : 0;
      const [updatedUser] = await sql`
        UPDATE users
        SET wallet_balance = GREATEST(0, wallet_balance - ${debit}),
            loyalty_points = loyalty_points + ${earnedPoints}
        WHERE id = ${userId}
        RETURNING wallet_balance, loyalty_points
      `;

      await sql`
        INSERT INTO orders (
          id, user_id, items_json, subtotal, discount, delivery_fee, total,
          status, payment_method, voucher_code, address_label, branch_name,
          courier_name, courier_plate, eta_minutes, scheduled_slot, is_group_order
        )
        VALUES (
          ${order.id}, ${userId}, ${JSON.stringify(order.items)}::jsonb,
          ${order.subtotal}, ${order.discount}, ${order.deliveryFee}, ${order.total},
          ${order.status}, ${order.paymentMethod}, ${order.voucherCode ?? null},
          ${order.addressLabel}, ${order.branchName}, ${order.courierName},
          ${order.courierPlate}, ${order.etaMinutes}, ${order.scheduledSlot ?? null},
          ${Boolean(order.isGroupOrder)}
        )
      `;

      for (const rk of orderedRegionKeys) {
        const meta = REGION_MISSIONS.find((m) => m.key === rk);
        if (meta) {
          await sql`
            INSERT INTO loyalty_stamps (user_id, region_key, region_label)
            VALUES (${userId}, ${rk}, ${meta.label})
            ON CONFLICT DO NOTHING
          `;
        }
      }

      const stampRows = await sql`SELECT * FROM loyalty_stamps WHERE user_id = ${userId}`;
      const loyaltyStamps: LoyaltyStamp[] = stampRows.map((s) => ({
        regionKey: String(s.region_key) as RegionStampKey,
        regionLabel: String(s.region_label),
        unlockedAt: new Date(String(s.unlocked_at)).toLocaleDateString('id-ID'),
      }));

      return {
        order,
        walletBalance: Number(updatedUser.wallet_balance),
        loyaltyPoints: Number(updatedUser.loyalty_points),
        loyaltyStamps,
      };
    }

    const db = loadLocalDb();
    const u = db.users[userId] ?? db.users[GUEST_USER_ID];
    if (input.paymentMethod === 'dompet') {
      u.walletBalance = Math.max(0, u.walletBalance - input.total);
    }
    u.loyaltyPoints += earnedPoints;
    u.orders.unshift(order);

    for (const rk of orderedRegionKeys) {
      if (!u.loyaltyStamps.some((s) => s.regionKey === rk)) {
        const meta = REGION_MISSIONS.find((m) => m.key === rk);
        if (meta) {
          u.loyaltyStamps.push({
            regionKey: rk,
            regionLabel: meta.label,
            unlockedAt: `Hari ini, ${nowTime}`,
          });
        }
      }
    }

    saveLocalDb(db);
    return {
      order,
      walletBalance: u.walletBalance,
      loyaltyPoints: u.loyaltyPoints,
      loyaltyStamps: u.loyaltyStamps,
    };
  },

  async updateOrderStatus(
    userId: string,
    orderId: string,
    status: OrderStatus,
    etaMinutes: number
  ): Promise<OrderRecord | null> {
    if (sql) {
      const rows = await sql`
        UPDATE orders SET status = ${status}, eta_minutes = ${etaMinutes}
        WHERE id = ${orderId} AND user_id = ${userId}
        RETURNING *
      `;
      if (rows.length === 0) return null;
      const o = rows[0];
      return {
        id: String(o.id),
        createdAt: new Date(String(o.created_at)).toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        items: (o.items_json as CartItem[]) ?? [],
        subtotal: Number(o.subtotal),
        discount: Number(o.discount),
        deliveryFee: Number(o.delivery_fee),
        total: Number(o.total),
        status: String(o.status) as OrderStatus,
        paymentMethod: String(o.payment_method) as PaymentMethod,
        voucherCode: o.voucher_code ? String(o.voucher_code) : undefined,
        addressLabel: String(o.address_label),
        branchName: String(o.branch_name),
        courierName: String(o.courier_name),
        courierPlate: String(o.courier_plate),
        etaMinutes: Number(o.eta_minutes),
        scheduledSlot: o.scheduled_slot ? String(o.scheduled_slot) : null,
        isGroupOrder: Boolean(o.is_group_order),
      };
    }

    const db = loadLocalDb();
    const u = db.users[userId] ?? db.users[GUEST_USER_ID];
    const target = u.orders.find((o) => o.id === orderId);
    if (!target) return null;
    target.status = status;
    target.etaMinutes = etaMinutes;
    saveLocalDb(db);
    return target;
  },

  async appendChatMessages(userId: string, messages: ChatMessage[]): Promise<void> {
    if (sql) {
      await ensurePgUser(userId);
      for (const m of messages) {
        await sql`
          INSERT INTO chat_messages (id, user_id, sender, text, recommendation_json)
          VALUES (${m.id}, ${userId}, ${m.sender}, ${m.text}, ${m.recommendation ? JSON.stringify(m.recommendation) : null}::jsonb)
          ON CONFLICT (id) DO NOTHING
        `;
      }
      return;
    }

    const db = loadLocalDb();
    const u = db.users[userId] ?? db.users[GUEST_USER_ID];
    u.chatMessages.push(...messages);
    if (u.chatMessages.length > 60) {
      u.chatMessages = u.chatMessages.slice(-60);
    }
    saveLocalDb(db);
  },
};
