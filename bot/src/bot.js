import crypto from 'node:crypto';
import { Bot, InlineKeyboard } from 'grammy';

/** Webhook so'rovlari haqiqatan Telegram'dan kelganini tekshirish uchun maxfiy kalit */
export function webhookSecret() {
  return crypto.createHash('sha256').update(`webhook:${process.env.BOT_TOKEN}`).digest('hex').slice(0, 64);
}

export function createBot() {
  const bot = new Bot(process.env.BOT_TOKEN);

  bot.command('start', async (ctx) => {
    const name = ctx.from?.first_name ?? 'do\'st';
    await ctx.reply(
      `Assalomu alaykum, ${name}! 👋\n\nOnlayn do'konimizga xush kelibsiz. Tovarlarni ko'rish, kategoriyalar bo'yicha saralash va savatga qo'shish uchun quyidagi tugmani bosing.`,
      { reply_markup: new InlineKeyboard().webApp('🛍 Do\'konni ochish', process.env.WEBAPP_URL) },
    );
  });

  bot.catch((err) => console.error('Bot xatosi:', err));
  return bot;
}

/** Menu Button va buyruqlar ro'yxatini o'rnatadi */
export async function setupBotUi(bot) {
  await bot.api.setChatMenuButton({
    menu_button: { type: 'web_app', text: 'Do\'kon', web_app: { url: process.env.WEBAPP_URL } },
  });
  await bot.api.setMyCommands([{ command: 'start', description: 'Do\'konni ochish' }]);
}
