import { lazy } from 'react';

/**
 * Lazy-загрузка с минимальной искусственной задержкой.
 *
 * Все страницы подгружаются лениво (React.lazy), но на маленьком
 * устройстве или при кэшировании переход может показаться мгновенным.
 * Чтобы пользователь видел загрузку, здесь добавляется небольшая
 * искусственная пауза (минимальная длительность показа лоудера),
 * после которой по-настоящему загружается компонент.
 *
 * @param {() => Promise<{ default: import('react').ComponentType }>} factory
 *   Фабрика импорта, как в React.lazy.
 * @param {number} minDelayMs  Минимальная длительность показа лоудера
 *   в миллисекундах (по умолчанию 700ms).
 */
export function lazyWithDelay(factory, minDelayMs = 700) {
  return lazy(() =>
    new Promise((resolve, reject) => {
      const startedAt = Date.now();
      factory().then(
        (mod) => {
          const elapsed = Date.now() - startedAt;
          const remaining = minDelayMs - elapsed;
          // Дожидаемся, пока лоудер продится хотя бы minDelayMs,
          // чтобы искусственная задержка была заметна.
          if (remaining > 0) {
            window.setTimeout(() => resolve(mod), remaining);
          } else {
            resolve(mod);
          }
        },
        (error) => {
          // При ошибке не тянем длинно — прокидываем её дальше (ErrorBoundary).
          reject(error);
        }
      );
    })
  );
}
