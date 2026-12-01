// Точка входа бэкенда админ-панели.
// Запуск: node server/index.js  (или npm run server)
import 'dotenv/config';
import express from 'express';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { config } from './config.js';
import authRoutes from './routes/auth.js';
import cardRoutes from './routes/cards.js';
import articleRoutes from './routes/articles.js';
import mediaRoutes from './routes/media.js';
import settingsRoutes from './routes/settings.js';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '5mb' }));

// Статика загруженных медиафайлов.
app.use(
  config.uploadPublicPath,
  express.static(config.uploadDir, { maxAge: '1d' }),
);

// API-маршруты.
app.use('/api/auth', authRoutes);
app.use('/api/cards', cardRoutes);
app.use('/api/articles', articleRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/settings', settingsRoutes);

// Лёгкий healthcheck.
app.get('/api/health', (req, res) => res.json({ ok: true, time: new Date().toISOString() }));

// В production отдаём собранный фронтенд (Vite build) с SPA-fallback.
// base в vite.config.js задаёт префикс: '/' — сайт в корне домена,
// '/zc33s' — в подкаталоге. Статику монтируем по этому префиксу.
const basePrefix = config.appBase || '/';
if (existsSync(config.distDir)) {
  if (basePrefix !== '/') {
    app.use(basePrefix, express.static(config.distDir, { maxAge: '1h' }));
  } else {
    app.use(express.static(config.distDir, { maxAge: '1h' }));
  }
  // SPA-fallback: любой несуществующий путь → index.html.
  app.get(`${basePrefix === '/' ? '/' : basePrefix}/*`, (req, res) => {
    const shell = join(config.distDir, 'index.html');
    if (existsSync(shell)) res.sendFile(shell);
    else res.status(404).send('Сборка не найдена. Выполните npm run build.');
  });
  // Если сайт в подкаталоге — корень перенаправляет на префикс.
  if (basePrefix !== '/') {
    app.get('/', (req, res) => res.redirect(`${basePrefix}/`));
  }
}

// Централизованная обработка ошибок.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

// Слушаем на всех интерфейсах (0.0.0.0), чтобы панель управления (ISPmanager, Nginx)
// могла проксировать запросы с домена на этот процесс.
const host = process.env.HOST || '0.0.0.0';
app.listen(config.port, host, () => {
  console.log(`Админ-API запущен: http://${host}:${config.port}`);
  console.log(`Медиа: ${config.uploadPublicPath} -> ${config.uploadDir}`);
});

export default app;
