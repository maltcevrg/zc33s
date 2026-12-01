// Слой базы данных на основе lowdb (файловая JSON-БД).
// Никаких нативных зависимостей не требуется — работает в любом окружении Node.
import { JSONFilePreset } from 'lowdb/node';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { config } from './config.js';

const defaultData = {
  // Учётные записи администраторов.
  users: [],

  // Настройки сайта (Telegram, SEO, подписи, уведомления и т.д.).
  settings: {
    telegramUrl: 'https://t.me/+1hplL5z7qHo4Nzdi',
    ctaLabel: 'Обсудить конфигурацию',
    catalogDisclaimer:
      'Сайт является информационным каталогом проекта Swift Sport Tuning. Технические характеристики, описания, варианты конфигураций и ориентировочные цены приведены для предварительного ознакомления. Сайт не оформляет заказы и не принимает платежи. Кнопка связи предназначена для консультаций.',
    privacyNote: '',
    priceLabel: 'Ориентировочная стоимость',
    priceFallback: 'Справочная цена не указана',
    priceNote: '',
    productPriceNote: '',
    importantNote: '',
    importantTitle: 'Важно',
    powerNote: '',
    powerCalcNote: '',
    powerTestNote: '',
    powerTestTitle: 'Результат тестового автомобиля',
    siteTitle: 'Swift Sport Tuning',
    siteDescription:
      'Тюнинг, компоненты и база знаний по Suzuki Swift Sport ZC33S.',
    ogImage: '/images/main_page-1920.jpg',
    consultationsTitle: 'Консультации и информация о компонентах',
  },

  // Карточки товаров (прошивки tuning и компоненты custom).
  cards: [],

  // Статьи базы знаний (RU/EN в одной записи по slug).
  articles: [],

  // Медиабиблиотека: загруженные изображения.
  media: [],

  // Служебное: флаг, что первичная заглушка БД создана.
  _initialized: true,
};

mkdirSync(dirname(config.dbFile), { recursive: true });
mkdirSync(config.uploadDir, { recursive: true });

export const db = await JSONFilePreset(config.dbFile, defaultData);

// Принудительно перечитываем актуальный файл (на случай внешних изменений).
await db.read();

/**
 * Сохраняет изменения в файл БД.
 * @returns {Promise<void>}
 */
export async function persist() {
  await db.write();
}

/**
 * Генерирует короткий уникальный идентификатор.
 * @returns {string}
 */
export function newId() {
  return (
    Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  ).toUpperCase();
}
