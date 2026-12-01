// Lokal ishga tushirish (long polling). Vercel'da bot webhook orqali ishlaydi.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

const { createBot, setupBotUi } = await import('./bot.js');

const { BOT_TOKEN, WEBAPP_URL } = process.env;
if (!BOT_TOKEN) throw new Error('.env da BOT_TOKEN yo\'q');
if (!WEBAPP_URL?.startsWith('https://')) {
  console.warn('⚠️  WEBAPP_URL https:// bilan boshlanishi kerak (Telegram talabi). Hozir:', WEBAPP_URL);
}
console.log('WEBAPP_URL:', WEBAPP_URL);

const bot = createBot();
await setupBotUi(bot).catch((e) => console.warn('Menu button o\'rnatilmadi:', e.description ?? e.message));
// Polling webhook bilan birga ishlamaydi — avval webhook'ni o'chiramiz
await bot.api.deleteWebhook();
bot.start({ onStart: (me) => console.log(`Bot ishga tushdi (polling): @${me.username}`) });
