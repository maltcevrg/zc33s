import assert from 'node:assert/strict';
import test from 'node:test';
import { cardToPublic } from '../../src/apiClient.js';

test('cardToPublic: строки specs «Параметр — значение» превращаются в объекты {label, text}', () => {
  const card = {
    id: 'c1',
    header: 'Турбина GR30',
    specs: [
      'Тип — гибридная турбина',
      'Наддув — до 1.6 бар',
      'Строка без разделителя',
    ],
    tests: ['Измерено на диностенде — 166,6 л.с.'],
  };
  const out = cardToPublic(card);
  assert.deepEqual(out.specs[0], { label: 'Тип', text: 'гибридная турбина' });
  assert.deepEqual(out.specs[1], { label: 'Наддув', text: 'до 1.6 бар' });
  // Строка без разделителя — label пуст, текст сохраняется.
  assert.deepEqual(out.specs[2], { label: '', text: 'Строка без разделителя' });
  assert.deepEqual(out.tests[0], { label: 'Измерено на диностенде', text: '166,6 л.с.' });
});

test('cardToPublic: уже готовые объекты {label, text} проходят без изменений', () => {
  const card = {
    id: 'c2',
    header: 'Stage 1',
    specs: [{ label: 'Топливо', text: 'АИ-95' }],
    tests: [{ label: 'Мощность', text: '166 л.с.' }],
  };
  const out = cardToPublic(card);
  assert.deepEqual(out.specs, [{ label: 'Топливо', text: 'АИ-95' }]);
  assert.deepEqual(out.tests, [{ label: 'Мощность', text: '166 л.с.' }]);
});

test('cardToPublic: variants с ценой → {price, text}, без цены → variantNotes', () => {
  const card = {
    id: 'c3',
    header: 'Карточка',
    variants: ['65 000 ₽ — стандартная', '80 000 ₽ — с интеркулером', 'Отдельная примечание'],
  };
  const out = cardToPublic(card);
  assert.deepEqual(out.variants, [
    { price: '65 000 ₽', text: 'стандартная' },
    { price: '80 000 ₽', text: 'с интеркулером' },
  ]);
  assert.deepEqual(out.variantNotes, ['Отдельная примечание']);
});

test('cardToPublic: пустые/пропущенные поля → пустые массивы', () => {
  const out = cardToPublic({ id: 'c4', header: 'Пустая' });
  assert.deepEqual(out.specs, []);
  assert.deepEqual(out.tests, []);
  assert.deepEqual(out.variants, []);
  assert.deepEqual(out.variantNotes, []);
});
