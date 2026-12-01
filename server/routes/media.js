// Маршруты медиабиблиотеки: загрузка, список, удаление изображений.
import { Router } from 'express';
import multer from 'multer';
import { extname } from 'node:path';
import { unlinkSync, existsSync } from 'node:fs';
import { config } from '../config.js';
import { db, persist, newId } from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, config.uploadDir),
  filename: (req, file, cb) => {
    const ext = extname(file.originalname).toLowerCase() || '.jpg';
    cb(null, `${newId()}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 МБ
  fileFilter: (req, file, cb) => {
    if (/^image\//.test(file.mimetype)) cb(null, true);
    else cb(new Error('Можно загружать только изображения'));
  },
});

// GET /api/media — список медиа (публично).
router.get('/', (req, res) => {
  const media = db.data.media
    .slice()
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  res.json({ media });
});

// POST /api/media — загрузка изображения (только админ).
router.post('/', requireAuth, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Файл не получен' });
  const record = {
    id: newId(),
    filename: req.file.filename,
    originalName: req.file.originalname,
    url: `${config.uploadPublicPath}/${req.file.filename}`,
    mime: req.file.mimetype,
    size: req.file.size,
    alt: req.body.alt || '',
    createdAt: new Date().toISOString(),
  };
  db.data.media.push(record);
  persist();
  res.status(201).json({ media: record });
});

// DELETE /api/media/:id — удаление изображения (только админ).
router.delete('/:id', requireAuth, (req, res) => {
  const idx = db.data.media.findIndex((m) => m.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Файл не найден' });
  const record = db.data.media[idx];
  const filePath = join(config.uploadDir, record.filename);
  if (existsSync(filePath)) {
    try { unlinkSync(filePath); } catch { /* ignore */ }
  }
  db.data.media.splice(idx, 1);
  persist();
  res.json({ ok: true });
});

// Обработка ошибок multer (размер/тип файла).
router.use((err, req, res, next) => {
  if (err) return res.status(400).json({ error: err.message });
  next();
});

import { join } from 'node:path';
export default router;
