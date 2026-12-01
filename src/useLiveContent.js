// Гибридная загрузка контента для публичного сайта:
// пробуем взять свежие данные из API бэкенда, а при его отсутствии
// (например, на статическом GitHub Pages) используем встроенные данные.
import { useEffect, useState } from 'react';
import { publicApi, cardToPublic } from './apiClient';

/**
 * Возвращает карточки товаров: из API, если бэкенд доступен, иначе fallback.
 * @param {'tuning'|'custom'} type
 * @param {Array} fallback — встроенные карточки (virtual module)
 */
export function useLiveCards(type, fallback = []) {
  const [cards, setCards] = useState(fallback);

  useEffect(() => {
    let active = true;
    publicApi
      .cards(type)
      .then((d) => {
        if (!active) return;
        const mapped = (d.cards || []).map(cardToPublic).filter((c) => c.title);
        if (mapped.length) setCards(mapped);
      })
      .catch(() => {
        // Бэкенд недоступен — оставляем встроенные данные.
      });
    return () => {
      active = false;
    };
  }, [type]);

  return cards;
}

/**
 * Возвращает настройки сайта из API или fallback-объект.
 * @param {object} fallback
 */
export function useLiveSettings(fallback = {}) {
  const [settings, setSettings] = useState(fallback);
  useEffect(() => {
    let active = true;
    publicApi
      .settings()
      .then((d) => {
        if (active && d.settings) setSettings(d.settings);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  return settings;
}
