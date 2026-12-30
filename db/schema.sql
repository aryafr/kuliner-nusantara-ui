-- Kuliner Nusantara — Neon Lakebase Postgres Schema (Phase 3)
-- Run via `npm run db:migrate` using direct (unpooled) DATABASE_URL_UNPOOLED

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  tier TEXT NOT NULL DEFAULT 'Member Emas',
  wallet_balance INTEGER NOT NULL DEFAULT 485000,
  loyalty_points INTEGER NOT NULL DEFAULT 120,
  default_spice TEXT NOT NULL DEFAULT 'sedang',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS addresses (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  recipient TEXT NOT NULL,
  detail TEXT NOT NULL,
  branch_name TEXT NOT NULL,
  distance_km NUMERIC(4,1) NOT NULL DEFAULT 2.4,
  delivery_fee INTEGER NOT NULL DEFAULT 9000,
  is_selected BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS favorites (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  dish_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, dish_id)
);

CREATE TABLE IF NOT EXISTS loyalty_stamps (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  region_key TEXT NOT NULL,
  region_label TEXT NOT NULL,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, region_key)
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  items_json JSONB NOT NULL,
  subtotal INTEGER NOT NULL,
  discount INTEGER NOT NULL DEFAULT 0,
  delivery_fee INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'Diterima',
  payment_method TEXT NOT NULL DEFAULT 'dompet',
  voucher_code TEXT,
  address_label TEXT NOT NULL,
  branch_name TEXT NOT NULL,
  courier_name TEXT NOT NULL DEFAULT 'Budi Santoso',
  courier_plate TEXT NOT NULL DEFAULT 'B 4821 KLR',
  eta_minutes INTEGER NOT NULL DEFAULT 24,
  scheduled_slot TEXT,
  is_group_order BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS wallet_transactions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  amount INTEGER NOT NULL,
  method TEXT NOT NULL DEFAULT 'QRIS',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sender TEXT NOT NULL,
  text TEXT NOT NULL,
  recommendation_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_user_created ON orders(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_chat_user_created ON chat_messages(user_id, created_at ASC);
