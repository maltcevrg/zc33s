// Маршруты статей базы знаний (RU/EN в одной записи по slug).
import { Router } from 'express';
import { db, persist, newId } from '../db.js';
import { requireAuth } from '../auth.js';
import { slugify } from '../utils/slugify.js';

const router = Router();

// GET /api/articles?status=published — публичный список.
router.get('/', (req, res) => {
  let list = db.data.articles.slice();
  const { status, lang } = req.query;
  if (status) list = list.filter((a) => a.status === status);
  list.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  res.json({ articles: list });
});

// GET /api/articles/:slug — одна статья (публично).
router.get('/:slug', (req, res) => {
  const article = db.data.articles.find(
    (a) => a.slug === req.params.slug || a.id === req.params.slug,
  );
  if (!article) return res.status(404).json({ error: 'Статья не найдена' });
  res.json({ article });
});

router.use(requireAuth);

// POST /api/articles — создание статьи.
router.post('/', (req, res) => {
  const body = req.body || {};
  const title = String(body.ru?.title || body.title || '').trim() || 'Новая статья';
  const article = {
    id: newId(),
    slug: slugify(body.slug || title, `article-${db.data.articles.length + 1}`),
    category: body.category || 'general',
    status: body.status || 'draft',
    ru: {
      title,
      excerpt: body.ru?.excerpt || '',
      body: body.ru?.body || '',
    },
    en: {
      title: body.en?.title || '',
      excerpt: body.en?.excerpt || '',
      body: body.en?.body || '',
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  db.data.articles.push(article);
  persist();
  res.status(201).json({ article });
});

// PUT /api/articles/:id — обновление статьи.
router.put('/:id', (req, res) => {
  const article = db.data.articles.find((a) => a.id === req.params.id);
  if (!article) return res.status(404).json({ error: 'Статья не найдена' });
  const body = req.body || {};
  if (body.slug) article.slug = slugify(body.slug, article.slug);
  if (body.category) article.category = body.category;
  if (body.status) article.status = body.status;
  if (body.ru) article.ru = { ...article.ru, ...body.ru };
  if (body.en) article.en = { ...article.en, ...body.en };
  article.updatedAt = new Date().toISOString();
  persist();
  res.json({ article });
});

// DELETE /api/articles/:id — удаление статьи.
router.delete('/:id', (req, res) => {
  const idx = db.data.articles.findIndex((a) => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Статья не найдена' });
  db.data.articles.splice(idx, 1);
  persist();
  res.json({ ok: true });
});

export default router;
