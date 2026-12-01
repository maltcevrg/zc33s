// Маршруты карточек товаров (прошивки и компоненты).
import { Router } from 'express';
import { db, persist, newId } from '../db.js';
import { requireAuth } from '../auth.js';
import { slugify } from '../utils/slugify.js';

const router = Router();
const VALID_TYPES = ['tuning', 'custom'];

// GET /api/cards?type=tuning — список карточек (публично, для сайта).
router.get('/', (req, res) => {
  let cards = db.data.cards.slice();
  const { type } = req.query;
  if (type && VALID_TYPES.includes(type)) {
    cards = cards.filter((c) => c.type === type);
  }
  cards.sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.slug.localeCompare(b.slug));
  res.json({ cards });
});

// GET /api/cards/:id — одна карточка (публично).
router.get('/:id', (req, res) => {
  const card = db.data.cards.find((c) => c.id === req.params.id);
  if (!card) return res.status(404).json({ error: 'Карточка не найдена' });
  res.json({ card });
});

// Все далее — только для авторизованного администратора.
router.use(requireAuth);

// POST /api/cards — создание карточки.
router.post('/', (req, res) => {
  const body = req.body || {};
  const type = body.type;
  if (!VALID_TYPES.includes(type)) {
    return res.status(400).json({ error: 'Неверный тип карточки' });
  }
  const header = String(body.header || '').trim() || 'Новая карточка';
  const card = {
    id: newId(),
    type,
    slug: slugify(body.slug || header, `${type}-${db.data.cards.length + 1}`),
    header,
    highlights: body.highlights || [],
    summary: body.summary || '',
    specs: body.specs || [],
    power: body.power || '',
    required: body.required || [],
    recommended: body.recommended || [],
    included: body.included || [],
    variants: body.variants || [],
    warranty: body.warranty || '',
    tests: body.tests || [],
    priceNote: body.priceNote || '',
    price: body.price || '',
    desc: body.desc || '',
    order: body.order ?? 999,
    en: body.en || {},
    images: body.images || [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  db.data.cards.push(card);
  persist();
  res.status(201).json({ card });
});

// PUT /api/cards/:id — обновление карточки.
router.put('/:id', (req, res) => {
  const card = db.data.cards.find((c) => c.id === req.params.id);
  if (!card) return res.status(404).json({ error: 'Карточка не найдена' });
  const body = req.body || {};
  const fields = [
    'type', 'slug', 'header', 'highlights', 'summary', 'specs', 'power',
    'required', 'recommended', 'included', 'variants', 'warranty', 'tests',
    'priceNote', 'price', 'desc', 'order', 'en', 'images',
  ];
  for (const f of fields) {
    if (f in body) card[f] = body[f];
  }
  if (body.header) card.header = String(body.header).trim();
  if (body.slug) card.slug = slugify(body.slug, card.slug);
  if (!VALID_TYPES.includes(card.type)) card.type = 'custom';
  card.updatedAt = new Date().toISOString();
  persist();
  res.json({ card });
});

// DELETE /api/cards/:id — удаление карточки.
router.delete('/:id', (req, res) => {
  const idx = db.data.cards.findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Карточка не найдена' });
  db.data.cards.splice(idx, 1);
  persist();
  res.json({ ok: true });
});

export default router;
