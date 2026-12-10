import { Fragment } from 'react';

// Паттерн встроенной ссылки: [текст](URL).
// URL — это любая последовательность без пробелов и закрывающих скобок.
const LINK_PATTERN = /\[([^\]]+)\]\(([^)\s]+)\)/g;

/**
 * Безопасно рендерит текст с возможными встроенными ссылками.
 * Поддерживается простой синтаксис: [текст](https://example.com).
 * Парсинг выполняется без dangerouslySetInnerHTML — текст и URL
 * вставляются как React-элементы, поэтому XSS невозможен.
 *
 * @param {string} text Исходный текст.
 * @param {object} [linkProps] Дополнительные атрибуты для <a>.
 * @returns React-элементы.
 */
export function renderRichText(text, linkProps = {}) {
  if (!text) return null;

  const nodes = [];
  let lastIndex = 0;
  let match;

  LINK_PATTERN.lastIndex = 0;
  while ((match = LINK_PATTERN.exec(text)) !== null) {
    const [full, label, url] = match;
    const start = match.index;

    // Простой текст до ссылки.
    if (start > lastIndex) {
      nodes.push(<Fragment key={`t-${lastIndex}`}>{text.slice(lastIndex, start)}</Fragment>);
    }

    nodes.push(
      <a
        key={`l-${start}`}
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        {...linkProps}
      >
        {label}
      </a>
    );

    lastIndex = start + full.length;
  }

  // Оставшийся текст после последней ссылки.
  if (lastIndex < text.length) {
    nodes.push(<Fragment key={`t-${lastIndex}`}>{text.slice(lastIndex)}</Fragment>);
  }

  return nodes;
}
