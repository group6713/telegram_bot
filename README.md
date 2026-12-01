# 🛍 Telegram Mini App — Onlayn do'kon

Monorepo:

```
/bot      — grammY bot (/start + Menu Button)
/server   — Express + SQLite (better-sqlite3) API, initData HMAC tekshiruvi
/webapp   — React + Vite + TailwindCSS Mini App
```

## 1. BotFather'da bot yaratish

1. Telegram'da [@BotFather](https://t.me/BotFather) ni oching → `/newbot`.
2. Bot nomi va `username` (oxiri `bot` bilan) kiriting.
3. Berilgan **token**ni `.env` dagi `BOT_TOKEN` ga yozing.
4. (Ixtiyoriy) `/setdescription`, `/setuserpic` bilan botni bezang.

> Menu Button bot ishga tushganda kod orqali avtomatik o'rnatiladi.
> Token maxfiy — uni hech kimga bermang, GitHub'ga yuklamang (`.env` `.gitignore` da).

## 2. Lokal ishga tushirish

Talab: Node.js 20+.

```bash
cp .env.example .env      # Windows: copy .env.example .env
npm install
npm run seed              # 5 kategoriya + 33 tovar
npm run dev               # server :3000, bot, vite :5173
```

Brauzerda `http://localhost:5173` ni ochib ko'rish mumkin. Telegram'siz savat ishlashi uchun `.env` da
`DEV_USER_ID=1` bo'lsin (faqat lokal uchun!).

## 3. ngrok orqali HTTPS bilan Telegram'da sinash

Telegram Mini App faqat **HTTPS** manzilni ochadi.

1. [ngrok](https://ngrok.com/download) ni o'rnating va `ngrok config add-authtoken <TOKEN>`.
2. **Variant A (tavsiya — tez qayta yuklash):** vite dev serverni tashqariga chiqaring:
   ```bash
   ngrok http 5173
   ```
   **Variant B (production'ga yaqin):** `npm run build`, keyin faqat server (u `webapp/dist` ni ham beradi):
   ```bash
   ngrok http 3000
   ```
3. ngrok bergan `https://xxxx.ngrok-free.app` manzilni `.env` dagi `WEBAPP_URL` ga yozing.
4. Botni qayta ishga tushiring (`npm run dev`) — menyu tugmasi yangi URL bilan yangilanadi.
5. Telegram'da botga `/start` yuboring → **🛍 Do'konni ochish**.

> ngrok bepul tarifida har safar URL o'zgaradi — har gal `WEBAPP_URL` ni yangilang.

## 4. Vercel + Turso + GitHub (bepul deploy)

Loyiha Vercel'ga moslangan: frontend `webapp/dist` dan, API va bot webhook'i `api/index.js` funksiyasidan ishlaydi.
`TURSO_DATABASE_URL` berilsa Turso, bo'lmasa lokal `server/shop.db` ishlatiladi.

```bash
npx vercel login
npx vercel link --yes --project telegram-bot
npx vercel git connect https://github.com/<user>/<repo>.git
npx vercel integration add tursocloud/database   # Turso bazasi + TURSO_* env avtomatik
npx vercel env pull .env.local                  # Turso ma'lumotlari lokalga
npm run seed                                    # Turso'ga boshlang'ich ma'lumot
npx vercel env add BOT_TOKEN production
npx vercel env add WEBAPP_URL production        # https://<loyiha>.vercel.app
npx vercel deploy --prod
npm run set-webhook                             # .env dagi WEBAPP_URL = Vercel manzili
```

Shundan keyin `main` ga har bir `git push` avtomatik deploy qiladi.

> ⚠️ Webhook o'rnatilgach lokal `npm run dev` ni ishga tushirmang — lokal bot webhook'ni o'chirib qo'yadi.
> Bunday bo'lsa, `npm run set-webhook` ni qayta ishga tushiring.
> Vercel Hobby rejasi faqat notijorat foydalanish uchun; tijoriy do'kon uchun Pro reja kerak.

## 5. Serverga deploy (VPS, Ubuntu misolida)

```bash
# Node.js 20 va build vositalari
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs build-essential nginx
sudo npm i -g pm2

git clone <repo> shop && cd shop
cp .env.example .env && nano .env   # BOT_TOKEN, WEBAPP_URL=https://shop.example.com, PORT=3000, DEV_USER_ID ni o'chiring
npm install
npm run seed
npm run build

NODE_ENV=production pm2 start server/src/index.js --name shop-server
pm2 start bot/src/index.js --name shop-bot
pm2 save && pm2 startup
```

Nginx (`/etc/nginx/sites-available/shop`):

```nginx
server {
  server_name shop.example.com;
  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/shop /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d shop.example.com     # bepul HTTPS
```

Domen DNS'ida `A` yozuvi server IP'siga yo'naltirilgan bo'lishi kerak.

## API

| Metod | Yo'l | Izoh |
|---|---|---|
| GET | `/api/categories` | Kategoriyalar |
| GET | `/api/products?category=&search=` | Tovarlar (filtr, qidiruv) |
| GET | `/api/products/:id` | Bitta tovar |
| GET | `/api/cart` | Savat 🔒 |
| POST | `/api/cart` `{product_id, quantity}` | Qo'shish / sonni o'rnatish 🔒 |
| PATCH | `/api/cart/:productId` `{quantity}` | Sonni o'zgartirish (0 = o'chirish) 🔒 |
| DELETE | `/api/cart/:productId` | O'chirish 🔒 |

🔒 — `X-Telegram-Init-Data` sarlavhasi talab qilinadi; server uni `BOT_TOKEN` bilan HMAC-SHA256 orqali
tekshiradi (24 soatdan eski initData rad etiladi) va savatni Telegram `user.id` bo'yicha saqlaydi.
