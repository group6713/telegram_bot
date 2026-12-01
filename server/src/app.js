import express from 'express';
import { webhookCallback } from 'grammy';
import { all, get, run, parseProduct } from './db.js';
import { telegramAuth } from './auth.js';
import { createBot, webhookSecret } from '../../bot/src/bot.js';

const app = express();
app.use(express.json());

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// ---------- Katalog (ochiq) ----------
app.get('/api/categories', wrap(async (req, res) => {
  res.json(await all('SELECT * FROM categories ORDER BY sort_order, id'));
}));

app.get('/api/products', wrap(async (req, res) => {
  const { category, search } = req.query;
  const where = [];
  const args = [];
  if (category) { where.push('category_id = ?'); args.push(Number(category)); }
  if (search) { where.push('name LIKE ?'); args.push(`%${String(search).trim()}%`); }
  const sql = `SELECT * FROM products ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY in_stock DESC, id DESC`;
  res.json((await all(sql, args)).map(parseProduct));
}));

app.get('/api/products/:id', wrap(async (req, res) => {
  const row = await get(`
    SELECT p.*, c.name AS category_name, c.icon AS category_icon
    FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?`, [Number(req.params.id)]);
  if (!row) return res.status(404).json({ error: 'Tovar topilmadi' });
  res.json(parseProduct(row));
}));

// ---------- Savat (initData bilan himoyalangan) ----------
async function getCart(userId) {
  const rows = await all(`
    SELECT ci.quantity AS cart_qty, p.*
    FROM cart_items ci JOIN products p ON p.id = ci.product_id
    WHERE ci.telegram_user_id = ? ORDER BY ci.id`, [userId]);
  return rows.map(({ cart_qty, ...p }) => ({ product_id: p.id, quantity: cart_qty, product: parseProduct(p) }));
}

function parseQty(v) {
  const n = Number(v);
  return Number.isInteger(n) && n >= 0 && n <= 999 ? n : null;
}

async function setQty(userId, productId, qty) {
  if (qty === 0) {
    await run('DELETE FROM cart_items WHERE telegram_user_id = ? AND product_id = ?', [userId, productId]);
  } else {
    await run(`
      INSERT INTO cart_items (telegram_user_id, product_id, quantity) VALUES (?, ?, ?)
      ON CONFLICT(telegram_user_id, product_id) DO UPDATE SET quantity = excluded.quantity, updated_at = datetime('now')`,
    [userId, productId, qty]);
  }
}

app.use('/api/cart', telegramAuth);

app.get('/api/cart', wrap(async (req, res) => res.json(await getCart(req.tgUser.id))));

app.post('/api/cart', wrap(async (req, res) => {
  const productId = Number(req.body.product_id);
  const qty = parseQty(req.body.quantity ?? 1);
  const product = await get('SELECT id, in_stock FROM products WHERE id = ?', [productId]);
  if (!product) return res.status(404).json({ error: 'Tovar topilmadi' });
  if (!Number(product.in_stock)) return res.status(400).json({ error: 'Tovar omborda yo\'q' });
  if (qty === null) return res.status(400).json({ error: 'Noto\'g\'ri son' });
  await setQty(req.tgUser.id, productId, qty);
  res.json(await getCart(req.tgUser.id));
}));

app.patch('/api/cart/:productId', wrap(async (req, res) => {
  const qty = parseQty(req.body.quantity);
  if (qty === null) return res.status(400).json({ error: 'Noto\'g\'ri son' });
  await setQty(req.tgUser.id, Number(req.params.productId), qty);
  res.json(await getCart(req.tgUser.id));
}));

app.delete('/api/cart/:productId', wrap(async (req, res) => {
  await run('DELETE FROM cart_items WHERE telegram_user_id = ? AND product_id = ?', [req.tgUser.id, Number(req.params.productId)]);
  res.json(await getCart(req.tgUser.id));
}));

// ---------- Telegram bot webhook (Vercel'da) ----------
let botHandler;
app.post('/api/bot', (req, res, next) => {
  if (!process.env.BOT_TOKEN) return res.status(500).end();
  botHandler ??= webhookCallback(createBot(), 'express', { secretToken: webhookSecret() });
  return botHandler(req, res, next);
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Server xatosi' });
});

export default app;
