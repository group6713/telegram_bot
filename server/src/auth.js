import crypto from 'node:crypto';

const MAX_AGE_SEC = 24 * 60 * 60;

/** Telegram WebApp initData ni bot token bilan HMAC-SHA256 orqali tekshiradi. */
export function validateInitData(initData, botToken) {
  if (!initData || !botToken) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return null;
  params.delete('hash');

  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');

  const secret = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
  const computed = crypto.createHmac('sha256', secret).update(dataCheckString).digest('hex');

  const a = Buffer.from(computed, 'hex');
  const b = Buffer.from(hash, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  const authDate = Number(params.get('auth_date'));
  if (!authDate || Date.now() / 1000 - authDate > MAX_AGE_SEC) return null;

  try {
    return JSON.parse(params.get('user'));
  } catch {
    return null;
  }
}

export function telegramAuth(req, res, next) {
  const initData = req.get('X-Telegram-Init-Data');
  const user = validateInitData(initData, process.env.BOT_TOKEN);
  if (user?.id) {
    req.tgUser = user;
    return next();
  }
  // Faqat lokal brauzerda sinash uchun (production'da yoqmang!)
  if (process.env.DEV_USER_ID && process.env.NODE_ENV !== 'production') {
    req.tgUser = { id: Number(process.env.DEV_USER_ID), first_name: 'Dev' };
    return next();
  }
  return res.status(401).json({ error: 'Telegram initData yaroqsiz' });
}
