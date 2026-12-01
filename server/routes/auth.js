// Маршруты авторизации: вход по паролю, проверка текущего пользователя.
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { db, persist } from '../db.js';
import { signToken, requireAuth } from '../auth.js';

const router = Router();

// POST /api/auth/login — вход по имени и паролю.
router.post('/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Укажите имя пользователя и пароль' });
  }
  const user = db.data.users.find(
    (u) => u.username === String(username).trim(),
  );
  if (!user) {
    return res.status(401).json({ error: 'Неверные учётные данные' });
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return res.status(401).json({ error: 'Неверные учётные данные' });
  }
  const token = signToken(user);
  res.json({
    token,
    user: { id: user.id, username: user.username, role: user.role },
  });
});

// GET /api/auth/me — текущий пользователь по токену.
router.get('/me', requireAuth, (req, res) => {
  res.json({
    user: { id: req.user.sub, username: req.user.username, role: req.user.role },
  });
});

// POST /api/auth/change-password — смена пароля (требует авторизации).
router.post('/change-password', requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!newPassword || String(newPassword).length < 6) {
    return res
      .status(400)
      .json({ error: 'Новый пароль должен быть не короче 6 символов' });
  }
  const user = db.data.users.find((u) => u.id === req.user.sub);
  if (!user) return res.status(404).json({ error: 'Пользователь не найден' });
  if (currentPassword) {
    const ok = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!ok) return res.status(400).json({ error: 'Текущий пароль неверен' });
  }
  user.passwordHash = await bcrypt.hash(newPassword, 10);
  await persist();
  res.json({ ok: true });
});

export default router;
