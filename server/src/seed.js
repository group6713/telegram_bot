import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// .env.local (vercel env pull) ustun turadi — u yerda Turso ma'lumotlari bo'ladi
dotenv.config({ path: [path.join(__dirname, '..', '..', '.env.local'), path.join(__dirname, '..', '..', '.env')] });
const { getDb } = await import('./db.js');
const db = await getDb();

const img = (seed, n = 1) =>
  Array.from({ length: n }, (_, i) => `https://picsum.photos/seed/${seed}-${i}/600/600`);

const data = [
  { name: 'Elektronika', icon: '📱', products: [
    ['Simsiz quloqchin Pro', 'Shovqinni bostirish, 30 soat ishlash, Bluetooth 5.3.', 459000, 3],
    ['Smart soat Fit X', 'Yurak urishi, qadam va uyquni kuzatish. Suvga chidamli.', 389000, 2],
    ['Powerbank 20000 mAh', 'Tez quvvatlash 22.5W, 2 ta USB va Type-C.', 199000, 1],
    ['Bluetooth kolonka Mini', 'Ixcham, baland ovoz, 12 soat ishlash.', 249000, 2],
    ['USB-C kabel 2m', 'Mustahkam neylon o\'ram, 60W quvvatlash.', 45000, 1],
    ['Simsiz sichqoncha', 'Jim tugmalar, 1600 DPI, 12 oy batareya.', 89000, 1],
    ['Mexanik klaviatura', 'RGB yoritgich, Blue switch, 87 tugma.', 529000, 3, false],
  ]},
  { name: 'Kiyim', icon: '👕', products: [
    ['Paxta futbolka', '100% paxta, erkin bichim, turli ranglar.', 95000, 2],
    ['Jinsi shim Classic', 'Klassik to\'g\'ri bichim, sifatli denim.', 279000, 2],
    ['Qishki kurtka', 'Issiq, shamol o\'tkazmaydi, kapyushonli.', 749000, 3],
    ['Hudi Oversize', 'Yumshoq flis, oversize bichim.', 219000, 2],
    ['Krossovka Run', 'Yengil, nafas oluvchi, kundalik yugurish uchun.', 459000, 3],
    ['Jun paypoq (3 juft)', 'Issiq va yumshoq jun paypoqlar.', 59000, 1],
  ]},
  { name: 'Uy-ro\'zg\'or', icon: '🏠', products: [
    ['Elektr choynak 1.7L', 'Zanglamas po\'lat, avtomatik o\'chish.', 179000, 2],
    ['Blender 600W', '5 tezlik, muz maydalash funksiyasi.', 329000, 2],
    ['Choynak-piyola to\'plami', 'Chinni, 6 kishilik milliy naqshli to\'plam.', 259000, 3],
    ['Yostiq Ortoped', 'Xotira effektli ko\'pik, bo\'yin uchun qulay.', 149000, 1],
    ['Qozon 6L', 'Quyma cho\'yan, palov uchun ideal.', 389000, 2, false],
    ['LED stol chirog\'i', '3 rejim, ko\'z uchun xavfsiz yorug\'lik.', 119000, 1],
    ['Sochiq to\'plami', '3 dona, 100% paxta, yumshoq.', 99000, 2],
  ]},
  { name: 'Go\'zallik', icon: '💄', products: [
    ['Yuz kremi', 'Namlantiruvchi, barcha teri turlari uchun.', 129000, 1],
    ['Atir Oud 50ml', 'Sharqona, davomiy hid.', 399000, 2],
    ['Soch quritgich 2000W', 'Ion texnologiyasi, 3 harorat rejimi.', 289000, 2],
    ['Shampun tabiiy', 'Argan yog\'i bilan, sulfatsiz.', 69000, 1],
    ['Lab bo\'yog\'i to\'plami', '6 ta mat rang, uzoq saqlanadi.', 149000, 2],
    ['Manikyur to\'plami', '12 predmet, charm g\'ilofda.', 89000, 1],
  ]},
  { name: 'Sport', icon: '⚽', products: [
    ['Futbol to\'pi', '5-o\'lcham, professional tikilgan.', 169000, 2],
    ['Yoga gilamchasi', '6 mm, sirpanmaydigan, tashish tasmasi bilan.', 139000, 1],
    ['Gantel 2×5 kg', 'Rezina qoplamali, qulay tutqich.', 249000, 2],
    ['Sakrash arqoni', 'Sanagichli, sozlanadigan uzunlik.', 49000, 1],
    ['Sport butilka 1L', 'BPA-siz, o\'lchov belgilari bilan.', 59000, 1],
    ['Fitnes rezinalari', '5 xil qarshilik darajasi.', 79000, 1],
    ['Velosiped shlemi', 'Yengil, shamollatish teshiklari bilan.', 199000, 2, false],
  ]},
];

const stmts = [
  'DELETE FROM cart_items', 'DELETE FROM products', 'DELETE FROM categories',
  "DELETE FROM sqlite_sequence WHERE name IN ('cart_items','products','categories')",
];
let total = 0;
data.forEach((c, ci) => {
  const catId = ci + 1;
  stmts.push({ sql: 'INSERT INTO categories (id, name, icon, sort_order) VALUES (?, ?, ?, ?)', args: [catId, c.name, c.icon, catId] });
  c.products.forEach(([name, desc, price, nImg, inStock = true], pi) => {
    stmts.push({
      sql: 'INSERT INTO products (category_id, name, description, price, images, in_stock) VALUES (?, ?, ?, ?, ?, ?)',
      args: [catId, name, desc, price, JSON.stringify(img(`p${ci}${pi}`, nImg)), inStock ? 1 : 0],
    });
    total++;
  });
});
await db.batch(stmts, 'write');

console.log(`Seed tayyor (${process.env.TURSO_DATABASE_URL ? 'Turso' : 'lokal fayl'}): ${data.length} kategoriya, ${total} tovar`);
