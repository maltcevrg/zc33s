// Маршруты настроек сайта (Telegram, SEO, подписи, уведомления).
import { Router } from 'express';
import { db, persist } from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();

const SETTING_KEYS = [
  'telegramUrl', 'ctaLabel', 'catalogDisclaimer', 'privacyNote',
  'priceLabel', 'priceFallback', 'priceNote', 'productPriceNote',
  'importantNote', 'importantTitle', 'powerNote', 'powerCalcNote',
  'powerTestNote', 'powerTestTitle', 'consultationsTitle',
  'siteTitle', 'siteDescription', 'ogImage',
];

// GET /api/settings — текущие настройки (публично).
router.get('/', (req, res) => {
  res.json({ settings: db.data.settings });
});

// PUT /api/settings — обновление настроек (только админ).
router.put('/', requireAuth, (req, res) => {
  const body = req.body || {};
  for (const key of SETTING_KEYS) {
    if (key in body) {
      db.data.settings[key] = typeof body[key] === 'string'
        ? body[key]
        : body[key];
    }
  }
  persist();
  res.json({ settings: db.data.settings });
});

export default router;
