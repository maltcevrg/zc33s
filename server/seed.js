// Первичное заполнение базы данных из существующего репозитория:
//  - учётная запись администратора по умолчанию;
//  - карточки товаров из TuningCards/ и CustomCards/ (текст + изображения);
//  - настройки сайта из src/data/siteConfig.js.
// Запуск: node server/seed.js (идемпотентен — не дублирует уже добавленное).
import { readdirSync, readFileSync, existsSync, copyFileSync, statSync } from 'node:fs';
import { join, extname, basename } from 'node:path';
import bcrypt from 'bcryptjs';
import { db, persist, newId } from './db.js';
import { config } from './config.js';
import { parseCardText } from './utils/cardParser.js';
import { slugify } from './utils/slugify.js';

const IMG_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif']);
let copiedImages = 0;

function importCardsFrom(directory, type) {
  const base = join(config.rootDir, directory);
  if (!existsSync(base)) return;

  for (const folder of readdirSync(base, { withFileTypes: true })) {
    if (!folder.isDirectory()) continue;
    const folderPath = join(base, folder.name);
    const entries = readdirSync(folderPath, { withFileTypes: true });
    const textFile = entries.find(
      (e) => e.isFile() && extname(e.name).toLowerCase() === '.txt',
    );
    const text = textFile
      ? readFileSync(join(folderPath, textFile.name), 'utf8')
      : '';
    const parsed = parseCardText(text);

    // Копируем изображения карточки в публичную медиабиблиотеку.
    const images = [];
    const imgDir = join(folderPath, 'images');
    if (existsSync(imgDir) && statSync(imgDir).isDirectory()) {
      const files = readdirSync(imgDir, { withFileTypes: true })
        .filter((e) => e.isFile() && IMG_EXT.has(extname(e.name).toLowerCase()))
        .sort((a, b) => a.name.localeCompare(b.name));
      files.forEach((file, idx) => {
        const ext = extname(file.name).toLowerCase();
        const newName = `${slugify(folder.name)}-${type}-${idx + 1}${ext}`;
        const target = join(config.uploadDir, newName);
        copyFileSync(join(imgDir, file.name), target);
        copiedImages += 1;
        images.push({
          id: newId(),
          url: `${config.uploadPublicPath}/${newName}`,
          alt: parsed.header || folder.name,
          order: idx + 1,
        });
      });
    }

    db.data.cards.push({
      id: newId(),
      type,
      slug: slugify(folder.name, `${type}-${db.data.cards.length + 1}`),
      header: parsed.header || folder.name,
      highlights: parsed.highlights || [],
      summary: parsed.summary || '',
      specs: parsed.specs || [],
      power: parsed.power || '',
      required: parsed.required || [],
      recommended: parsed.recommended || [],
      included: parsed.included || [],
      variants: parsed.variants || [],
      warranty: parsed.warranty || '',
      tests: parsed.tests || [],
      priceNote: parsed.priceNote || '',
      price: parsed.price || '',
      desc: parsed.desc || '',
      order: parsed.order ?? 999,
      en: {},
      images,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }
}

async function seed() {
  // 1. Администратор по умолчанию.
  if (db.data.users.length === 0) {
    const hash = await bcrypt.hash(config.adminPassword, 10);
    db.data.users.push({
      id: newId(),
      username: config.adminUsername,
      passwordHash: hash,
      role: 'admin',
      createdAt: new Date().toISOString(),
    });
    console.log(
      `Создан администратор: ${config.adminUsername} / ${config.adminPassword}`,
    );
  }

  // 2. Карточки товаров.
  if (db.data.cards.length === 0) {
    importCardsFrom('TuningCards', 'tuning');
    importCardsFrom('CustomCards', 'custom');
    console.log(`Импортировано карточек: ${db.data.cards.length}, изображений: ${copiedImages}`);
  } else {
    console.log(`Карточки уже есть (${db.data.cards.length}), пропускаем импорт.`);
  }

  // 3. Настройки сайта из siteConfig.js (только пустые поля).
  try {
    const site = await import('../src/data/siteConfig.js');
    const map = {
      TELEGRAM_URL: 'telegramUrl',
      CTA_LABEL: 'ctaLabel',
      CATALOG_DISCLAIMER: 'catalogDisclaimer',
      PRIVACY_NOTE: 'privacyNote',
      PRICE_LABEL: 'priceLabel',
      PRICE_FALLBACK: 'priceFallback',
      PRICE_NOTE: 'priceNote',
      PRODUCT_PRICE_NOTE: 'productPriceNote',
      IMPORTANT_NOTE: 'importantNote',
      IMPORTANT_TITLE: 'importantTitle',
      POWER_NOTE: 'powerNote',
      POWER_CALC_NOTE: 'powerCalcNote',
      POWER_TEST_NOTE: 'powerTestNote',
      POWER_TEST_TITLE: 'powerTestTitle',
      CONSULTATIONS_TITLE: 'consultationsTitle',
    };
    for (const [srcKey, dstKey] of Object.entries(map)) {
      if (site[srcKey] && !db.data.settings[dstKey]) {
        db.data.settings[dstKey] = site[srcKey];
      }
    }
    console.log('Настройки сайта обновлены из siteConfig.js');
  } catch (err) {
    console.warn('Не удалось импортировать siteConfig.js:', err.message);
  }

  await persist();
  console.log('Заполнение базы данных завершено.');
}

seed();
