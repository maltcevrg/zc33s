// Клиент API админ-панели и публичного сайта.
// В dev Vite проксирует /api на бэкенд; в production можно задать VITE_API_BASE.
const API_BASE = (import.meta.env?.VITE_API_BASE) || '';

export function getToken() {
  return localStorage.getItem('zc33s_admin_token');
}
export function setToken(token) {
  if (token) localStorage.setItem('zc33s_admin_token', token);
  else localStorage.removeItem('zc33s_admin_token');
}

async function request(path, { method = 'GET', body, auth = true, isForm = false } = {}) {
  const headers = {};
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  if (!isForm && body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${API_BASE}/api${path}`, {
    method,
    headers,
    body: isForm ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let message = `Ошибка ${res.status}`;
    try {
      const data = await res.json();
      if (data.error) message = data.error;
    } catch { /* ignore */ }
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  if (res.status === 204) return null;
  return res.json();
}

// --- Авторизация ---
export const authApi = {
  login: (username, password) => request('/auth/login', { method: 'POST', body: { username, password }, auth: false }),
  me: () => request('/auth/me'),
  changePassword: (currentPassword, newPassword) =>
    request('/auth/change-password', { method: 'POST', body: { currentPassword, newPassword } }),
};

// --- Карточки ---
export const cardsApi = {
  list: (type) => request(`/cards${type ? `?type=${type}` : ''}`),
  get: (id) => request(`/cards/${id}`),
  create: (data) => request('/cards', { method: 'POST', body: data }),
  update: (id, data) => request(`/cards/${id}`, { method: 'PUT', body: data }),
  remove: (id) => request(`/cards/${id}`, { method: 'DELETE' }),
};

// --- Статьи ---
export const articlesApi = {
  list: (status) => request(`/articles${status ? `?status=${status}` : ''}`),
  get: (id) => request(`/articles/${id}`),
  create: (data) => request('/articles', { method: 'POST', body: data }),
  update: (id, data) => request(`/articles/${id}`, { method: 'PUT', body: data }),
  remove: (id) => request(`/articles/${id}`, { method: 'DELETE' }),
};

// --- Медиа ---
export const mediaApi = {
  list: () => request('/media'),
  upload: (file, alt = '') => {
    const form = new FormData();
    form.append('file', file);
    if (alt) form.append('alt', alt);
    return request('/media', { method: 'POST', isForm: true, body: form });
  },
  remove: (id) => request(`/media/${id}`, { method: 'DELETE' }),
};

// --- Настройки ---
export const settingsApi = {
  get: () => request('/settings'),
  update: (data) => request('/settings', { method: 'PUT', body: data }),
};

// --- Публичное (без авторизации) ---
export const publicApi = {
  cards: (type) => request(`/cards${type ? `?type=${type}` : ''}`, { auth: false }),
  settings: () => request('/settings', { auth: false }),
  articles: (status) => request(`/articles${status ? `?status=${status}` : ''}`, { auth: false }),
};

// Парсим строки «Параметр — значение» в объект {label, text}.
// Поддерживаем и уже готовые объекты (fallback/API в формате {label, text}),
// и строки (как их хранит JSON-БД: SPECS/TESTS — список строк «Параметр — значение»).
function toPairs(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.map((item) => {
    if (item && typeof item === 'object') {
      return { label: item.label || '', text: item.text ?? '' };
    }
    const line = String(item ?? '').trim();
    const m = line.match(/^([^—]+?)\s+—\s+([\s\S]+)$/);
    return m ? { label: m[1].trim(), text: m[2].trim() } : { label: '', text: line };
  });
}

// Варианты приобретения: строки «65 000 ₽ — условие» → {price, text};
// строки без цены → заметки (variantNotes). Поддерживаем объекты {price, text}.
function toVariants(arr) {
  const variants = [];
  const notes = [];
  if (Array.isArray(arr)) {
    for (const item of arr) {
      if (item && typeof item === 'object') {
        variants.push({ price: item.price ?? '', text: item.text ?? '' });
        continue;
      }
      const line = String(item ?? '').trim();
      const m = line.match(/^(.*?\d[\d\s]*\s*₽)\s*—\s*([\s\S]+)$/);
      if (m) variants.push({ price: m[1].trim(), text: m[2].trim() });
      else notes.push(line);
    }
  }
  return { variants, notes };
}

/**
 * Приводит карточку из БД к форме, ожидаемой публичным компонентом ProductCards.
 * Нормализует specs/tests/variants: строки «Параметр — значение» превращаются
 * в объекты {label, text}, чтобы PairList отрендерил блоки характеристик и
 * тестовых результатов.
 */
export function cardToPublic(card) {
  const { variants, notes: variantNotes } = toVariants(card.variants);
  return {
    id: card.id,
    title: card.header,
    images: (card.images || []).map((i) => (typeof i === 'string' ? i : i.url)).filter(Boolean),
    highlights: card.highlights || [],
    summary: card.summary || '',
    specs: toPairs(card.specs),
    power: card.power || '',
    required: card.required || [],
    recommended: card.recommended || [],
    included: card.included || [],
    variants,
    variantNotes,
    tests: toPairs(card.tests),
    price: card.price || '',
    priceNote: card.priceNote || '',
    warranty: card.warranty || '',
    desc: card.desc || '',
  };
}
