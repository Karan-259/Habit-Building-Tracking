import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { ensureDemoUserSeeded } from './utils/seedDemo.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '../..');
const envPath = path.join(serverRoot, '.env');
const envExamplePath = path.join(serverRoot, '.env.example');

if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
}
if (fs.existsSync(envExamplePath)) {
  dotenv.config({ path: envExamplePath });
}

const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDB();
  await ensureDemoUserSeeded();
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`[API] HabitFlow server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[Fatal] Failed to start server:', err);
  process.exit(1);
});
