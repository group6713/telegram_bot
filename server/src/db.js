import { createClient } from '@libsql/client';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let client;
let migrated;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  icon TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  price INTEGER NOT NULL,
  images TEXT NOT NULL DEFAULT '[]',
  in_stock INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS cart_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  telegram_user_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (telegram_user_id, product_id)
);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_cart_user ON cart_items(telegram_user_id);
`;

/**
 * TURSO_DATABASE_URL berilgan bo'lsa — Turso (bulut), aks holda lokal server/shop.db fayli.
 */
export async function getDb() {
  if (!client) {
    const url = process.env.TURSO_DATABASE_URL
      || `file:${(process.env.DB_PATH || path.join(__dirname, '..', 'shop.db')).replace(/\\/g, '/')}`;
    client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
  }
  if (!migrated) migrated = client.executeMultiple(SCHEMA);
  await migrated;
  return client;
}

export async function all(sql, args = []) {
  const db = await getDb();
  return (await db.execute({ sql, args })).rows.map((r) => ({ ...r }));
}

export async function get(sql, args = []) {
  return (await all(sql, args))[0];
}

export async function run(sql, args = []) {
  const db = await getDb();
  return db.execute({ sql, args });
}

export function parseProduct(row) {
  if (!row) return row;
  return { ...row, images: JSON.parse(row.images || '[]'), in_stock: !!Number(row.in_stock) };
}
