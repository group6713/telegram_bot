// Lokal ishga tushirish (Vercel'da api/index.js ishlatiladi)
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

const { default: express } = await import('express');
const { default: app } = await import('./app.js');

const dist = path.join(__dirname, '..', '..', 'webapp', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^(?!\/api).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => console.log(`Server: http://localhost:${port}`));
