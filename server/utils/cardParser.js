// Утилиты для преобразования текста карточки (формат card.txt) в модель БД и обратно.
// Формат полей: заглавные буквы вида «ПОЛЕ - значение», многострочное значение
// продолжается до следующего поля.

const FIELDS = [
  'HEADER',
  'HIGHLIGHTS',
  'SUMMARY',
  'SPECS',
  'POWER',
  'REQUIRED',
  'RECOMMENDED',
  'INCLUDED',
  'VARIANTS',
  'WARRANTY',
  'TESTS',
  'PRICE_NOTE',
  'PRICE',
  'ORDER',
  'DESC',
];

// Поля, значения которых — список строк (по одному в строке).
const LIST_FIELDS = new Set([
  'HIGHLIGHTS',
  'SPECS',
  'REQUIRED',
  'RECOMMENDED',
  'INCLUDED',
  'VARIANTS',
  'TESTS',
]);

/**
 * Разбирает текст card.txt в объект модели.
 * @param {string} text
 * @returns {Record<string, any>}
 */
export function parseCardText(text) {
  const result = {};
  const lines = String(text).replace(/\r\n/g, '\n').split('\n');
  let current = null;
  let buffer = [];

  const flush = () => {
    if (!current) return;
    const value = buffer.join('\n').replace(/\n+$/, '');
    if (LIST_FIELDS.has(current)) {
      result[current.toLowerCase()] = value
        .split('\n')
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
    } else if (current === 'ORDER') {
      const n = parseInt(value.trim(), 10);
      result.order = Number.isFinite(n) ? n : null;
    } else {
      result[current.toLowerCase()] = value;
    }
    buffer = [];
  };

  for (const line of lines) {
    const match = line.match(/^([A-Z_]+)\s*-\s*(.*)$/);
    if (match && FIELDS.includes(match[1])) {
      flush();
      current = match[1];
      buffer = [match[2]];
    } else if (current) {
      buffer.push(line);
    }
  }
  flush();

  return result;
}

/**
 * Сериализует модель карточки обратно в текст формата card.txt.
 * @param {Record<string, any>} model
 * @returns {string}
 */
export function serializeCardText(model) {
  const out = [];
  const pushField = (name, value) => {
    if (value === undefined || value === null || value === '') return;
    out.push(`${name} - ${typeof value === 'string' ? value : String(value)}`);
    out.push('');
  };
  const pushList = (name, value) => {
    if (!Array.isArray(value) || value.length === 0) return;
    out.push(`${name} -`);
    for (const item of value) out.push(String(item));
    out.push('');
  };

  pushField('HEADER', model.header);
  pushList('HIGHLIGHTS', model.highlights);
  pushField('SUMMARY', model.summary);
  pushList('SPECS', model.specs);
  pushField('POWER', model.power);
  pushList('REQUIRED', model.required);
  pushList('RECOMMENDED', model.recommended);
  pushList('INCLUDED', model.included);
  pushList('VARIANTS', model.variants);
  pushField('WARRANTY', model.warranty);
  pushList('TESTS', model.tests);
  pushField('PRICE_NOTE', model.priceNote);
  pushField('PRICE', model.price);
  pushField('ORDER', model.order);
  pushField('DESC', model.desc);

  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}
