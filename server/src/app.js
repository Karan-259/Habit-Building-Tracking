import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import habitRoutes from './routes/habitRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import { CATALOG_TEMPLATES } from './utils/catalogTemplates.js';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN || ['http://localhost:5173', 'http://127.0.0.1:5173'],
      credentials: true,
    })
  );
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'habitpop-api', timestamp: new Date().toISOString() });
  });

  app.get('/api/catalog', (_req, res) => {
    res.json({ templates: CATALOG_TEMPLATES });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/habits', habitRoutes);
  app.use('/api/reports', reportRoutes);

  app.use((err, _req, res, _next) => {
    console.error('[API Error]', err);
    res.status(500).json({ message: 'Internal server error' });
  });

  return app;
}
