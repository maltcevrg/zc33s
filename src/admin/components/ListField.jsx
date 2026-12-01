import React from 'react';

/**
 * Редактор списка строк: каждая непустая строка текстового поля — отдельный элемент.
 * Удобно для полей card.txt вида SPECS, REQUIRED, HIGHLIGHTS и т.п.
 */
export default function ListField({ label, hint, value = [], onChange, rows = 4, placeholder }) {
  const text = Array.isArray(value) ? value.join('\n') : '';

  const handle = (e) => {
    const lines = e.target.value.split('\n').map((s) => s.replace(/\s+$/, ''));
    // Разбиваем по строкам; убираем только пустые строки в самом конце, чтобы
    // можно было вводить многострочный список без потери промежуточных разделителей.
    while (lines.length && lines[lines.length - 1] === '') lines.pop();
    onChange(lines);
  };

  return (
    <label className="adm-field">
      {label && <span className="adm-field__label">{label}</span>}
      <textarea
        className="adm-textarea"
        rows={rows}
        value={text}
        placeholder={placeholder}
        onChange={handle}
      />
      {hint && <span className="adm-field__hint">{hint}</span>}
    </label>
  );
}
