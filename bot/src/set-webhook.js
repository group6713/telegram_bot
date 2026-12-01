// Deploy'dan keyin bir marta ishga tushiring: npm run set-webhook
// WEBAPP_URL — Vercel manzilingiz (masalan https://tg-shop.vercel.app)
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

const { createBot, setupBotUi, webhookSecret } = await import('./bot.js');

const url = process.env.WEBAPP_URL?.replace(/\/$/, '');
if (!url?.startsWith('https://')) throw new Error('WEBAPP_URL https:// bo\'lishi kerak');

const bot = createBot();
await bot.api.setWebhook(`${url}/api/bot`, { secret_token: webhookSecret(), drop_pending_updates: true });
await setupBotUi(bot);
console.log('✅ Webhook o\'rnatildi:', `${url}/api/bot`);
console.log(await bot.api.getWebhookInfo());
