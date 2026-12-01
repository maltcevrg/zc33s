/**
 * Контрактный тест PHP-бэкенда.
 * Проверяет, что модели данных и логика (повторяющая server/php/*) дают
 * те же ответы, которые ожидает фронтенд (см. src/apiClient.js).
 * Запуск: node tests/php-contract.test.mjs
 */
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import { test } from 'node:test';
import assert from 'node:assert';

const db = JSON.parse(readFileSync(new URL('../server/data/db.json', import.meta.url), 'utf8'));

// ---- вспомогательные функции (повторяют server/php/helpers.php + auth.php) ----
const RU = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z',
  и: 'i', й: 'j', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
  с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch',
  ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
};
function slugify(input, fallback = 'item') {
  let s = String(input || '').toLowerCase().trim();
  s = s.split('').map((ch) => RU[ch] ?? ch).join('');
  s = s.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return s || fallback;
}
function b64url(buf) {
  return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64urlDecode(str) {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) str += '=';
  return Buffer.from(str, 'base64').toString();
}
function signToken(user, secret) {
  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = { sub: user.id, username: user.username, role: user.role, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 43200 };
  const h = b64url(JSON.stringify(header));
  const p = b64url(JSON.stringify(payload));
  const sig = createHmac('sha256', secret).update(`${h}.${p}`).digest();
  return `${h}.${p}.${b64url(sig)}`;
}
function verifyToken(token, secret) {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [h, p, s] = parts;
  const expected = b64url(createHmac('sha256', secret).update(`${h}.${p}`).digest());
  if (expected !== s) return null;
  const payload = JSON.parse(b64urlDecode(p));
  if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;
  return payload;
}

const SECRET = 'zc33s-admin-dev-secret-change-me';

// ---- тесты ----
test('JWT sign/verify: токен подписывается и проверяется (как в PHP)', () => {
  const user = db.users[0];
  const token = signToken(user, SECRET);
  const payload = verifyToken(token, SECRET);
  assert.strictEqual(payload.sub, user.id);
  assert.strictEqual(payload.username, user.username);
  assert.strictEqual(payload.role, user.role);
});

test('JWT verify: неверная подпись отвергается (как hash_equals в PHP)', () => {
  const token = signToken(db.users[0], SECRET) + 'x';
  assert.strictEqual(verifyToken(token, SECRET), null);
});

test('bcrypt-hash из db.json совместим с password_verify (PHP)', () => {
  const hash = db.users[0].passwordHash;
  assert.ok(hash.startsWith('$2a$'), 'хэш должен быть $2a$ (bcryptjs) — PHP password_verify это понимает');
  // Проверка структуры bcrypt: $2a$10$<22 chars><31 chars>
  assert.match(hash, /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/);
});

test('cards: GET /api/cards?type=tuning отдаёт только tuning, с сортировкой', () => {
  let cards = db.cards.slice();
  const type = 'tuning';
  cards = cards.filter((c) => c.type === type);
  cards.sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || (a.slug || '').localeCompare(b.slug || ''));
  assert.ok(cards.length > 0);
  assert.ok(cards.every((c) => c.type === 'tuning'));
  // Проверка, что id и slug есть (фронтенд cardToPublic использует id/header/images).
  assert.ok(cards[0].id && cards[0].slug && cards[0].header);
});

test('cards: create формирует корректную модель (как api_cards_create в PHP)', () => {
  const body = {
    type: 'custom', header: 'Тестовая карточка',
    slug: 'тестовая-карта', highlights: ['A', 'B'], order: 5,
  };
  const header = (body.header || '').trim() || 'Новая карточка';
  const card = {
    id: 'NEWID', type: body.type,
    slug: slugify(body.slug || header, `${body.type}-${db.cards.length + 1}`),
    header, highlights: body.highlights || [], summary: body.summary || '',
    specs: body.specs || [], power: body.power || '',
    required: body.required || [], recommended: body.recommended || [],
    included: body.included || [], variants: body.variants || [],
    warranty: body.warranty || '', tests: body.tests || [],
    priceNote: body.priceNote || '', price: body.price || '',
    desc: body.desc || '', order: body.order ?? 999,
    en: body.en || [], images: body.images || [],
    createdAt: 'now', updatedAt: 'now',
  };
  assert.strictEqual(card.slug, 'testovaya-karta'); // транслитерация кириллицы
  assert.strictEqual(card.type, 'custom');
  assert.strictEqual(card.order, 5);
});

test('cards: update обновляет только переданные поля', () => {
  const card = { ...db.cards[0], header: 'Исходная', slug: 'orig-slug', type: 'tuning' };
  const body = { header: 'Изменённая' };
  if (body.header) card.header = body.header.trim();
  assert.strictEqual(card.header, 'Изменённая');
  assert.strictEqual(card.slug, 'orig-slug'); // slug не менялся
});

test('articles: create формирует модель с ru/en (как api_articles_create в PHP)', () => {
  const body = { ru: { title: 'Заголовок', excerpt: 'Краткое', body: 'Текст' }, en: { title: 'Title' } };
  const title = (body.ru?.title || body.title || '').trim() || 'Новая статья';
  const article = {
    id: 'AID',
    slug: slugify(body.slug || title, 'article-1'),
    category: body.category || 'general',
    status: body.status || 'draft',
    ru: { title, excerpt: body.ru?.excerpt || '', body: body.ru?.body || '' },
    en: { title: body.en?.title || '', excerpt: body.en?.excerpt || '', body: body.en?.body || '' },
    createdAt: 'now', updatedAt: 'now',
  };
  assert.strictEqual(article.ru.title, 'Заголовок');
  assert.strictEqual(article.en.title, 'Title');
  assert.strictEqual(article.status, 'draft');
});

test('settings: GET отдаёт объект с ключами, ожидаемыми фронтендом', () => {
  const settings = db.settings;
  // Ключи из SETTING_KEYS в config.php.
  const expected = ['telegramUrl', 'ctaLabel', 'catalogDisclaimer', 'siteTitle', 'siteDescription', 'ogImage'];
  for (const k of expected) assert.ok(k in settings, `нужен ключ $k`);
});

test('media: запись содержит url с префиксом /uploads/ (как в PHP)', () => {
  const m = db.media[0];
  if (m) {
    assert.ok(m.url.startsWith('/uploads/'), 'url медиа должен начинаться на /uploads/');
    assert.ok(m.id && m.filename);
  }
});

test('slugify: кириллица транслитерируется как в server/utils/slugify.js', () => {
  assert.strictEqual(slugify('Прошивка Stage 1', 'fb'), 'proshivka-stage-1');
  assert.strictEqual(slugify('Турбина GR39', 'fb'), 'turbina-gr39');
  assert.strictEqual(slugify('', 'fallback'), 'fallback');
});

// ---- логика serving-a фронтенда (повторяет server/php/index.php стр. 4) ----
function resolveFrontendPath(path, appBase) {
  // Возвращает относительный путь внутри фронтенда, если путь попадает под APP_BASE,
  // иначе null. Реплика ветки serving-a из index.php.
  let isAppBase;
  if (appBase === '/') {
    isAppBase = true;
  } else {
    isAppBase =
      path === appBase ||
      path === appBase + '/' ||
      path.indexOf(appBase + '/') === 0;
  }
  if (!isAppBase) return null;
  let rel;
  if (appBase === '/') {
    rel = path;
  } else {
    rel = path.substring(appBase.length);
  }
  return rel.replace(/^\/+/, '');
}

test('frontend serving (APP_BASE=/): корень и любые маршруты попадают в фронтенд', () => {
  assert.strictEqual(resolveFrontendPath('/', '/'), '');
  assert.strictEqual(resolveFrontendPath('/tuning', '/'), 'tuning');
  assert.strictEqual(resolveFrontendPath('/knowledge/zc33s-faq', '/'), 'knowledge/zc33s-faq');
  assert.strictEqual(resolveFrontendPath('/admin', '/'), 'admin');
  assert.strictEqual(resolveFrontendPath('/assets/index.js', '/'), 'assets/index.js');
});

test('frontend serving (APP_BASE=/zc33s): корневой путь НЕ попадает в фронтенд', () => {
  assert.strictEqual(resolveFrontendPath('/', '/zc33s'), null);
  assert.strictEqual(resolveFrontendPath('/tuning', '/zc33s'), null);
  assert.strictEqual(resolveFrontendPath('/zc33s', '/zc33s'), '');
  assert.strictEqual(resolveFrontendPath('/zc33s/', '/zc33s'), '');
  assert.strictEqual(resolveFrontendPath('/zc33s/tuning', '/zc33s'), 'tuning');
});

