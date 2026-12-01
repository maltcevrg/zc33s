// Конфигурация бэкенда админ-панели.
// Значения можно переопределить через переменные окружения (.env).
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');

export const config = {
  // Порт, на котором запускается API-сервер (в dev — рядом с Vite).
  port: Number(process.env.PORT) || 3001,

  // Секрет для подписи JWT. В production обязательно задайте свой.
  jwtSecret: process.env.JWT_SECRET || 'zc33s-admin-dev-secret-change-me',

  // Базовый URL фронтенда, с которого разрешён доступ (для CORS при необходимости).
  corsOrigin: process.env.CORS_ORIGIN || '*',

  // Данные учётной записи администратора по умолчанию (создаётся при первом запуске).
  adminUsername: process.env.ADMIN_USERNAME || 'admin',
  adminPassword: process.env.ADMIN_PASSWORD || 'admin12345',

  // Путь к файлу базы данных (lowdb, формат JSON).
  dbFile: process.env.DB_FILE || resolve(rootDir, 'server', 'data', 'db.json'),

  // Папка для загруженных медиафайлов (отдаётся как статика).
  uploadDir: resolve(rootDir, 'public', 'uploads'),

  // Публичный префикс для ссылок на медиа.
  uploadPublicPath: '/uploads',

  // Базовый префикс сайта (frontend отдаётся по этому пути):
  // '/' — сайт в корне домена; '/zc33s' — в подкаталоге.
  // Совпадает с base в vite.config.js.
  appBase: process.env.APP_BASE || '/',

  // Корень статического фронтенда (собранный Vite build) для production-режима.
  distDir: resolve(rootDir, 'dist'),

  rootDir,
};
