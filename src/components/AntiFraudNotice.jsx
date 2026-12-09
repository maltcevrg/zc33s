import { useLanguage } from '../i18n/I18nContext';
import { TELEGRAM_URL } from '../data/siteConfig';
import { useExternalLinkOpen } from '../utils/useExternalLinkOpen';

/**
 * Anti-fraud notice: Swift Sport Tuning — единственный проект, который
 * занимается тюнингом и доработками ZC33S. Нет дилеров. Подражатели и
 * мошенники продают «тюнинг» неизвестно чего. Выводится prominentно на
 * главной и в подвале (на всех страницах) как защита от мошенничества.
 */
function AntiFraudNotice({ variant = 'block' }) {
  const { t } = useLanguage();
  const isCompact = variant === 'compact';
  // Предотвращает открытие нескольких окон Telegram при быстрых повторных нажатиях.
  const openTelegram = useExternalLinkOpen(TELEGRAM_URL);

  return (
    <div
      className={`anti-fraud${isCompact ? ' anti-fraud--compact' : ''}`}
      role="note"
      aria-label={t('footer.antiFraudTitle')}
    >
      <div className="anti-fraud__icon" aria-hidden="true">
        {isCompact ? '⚠' : '🛡'}
      </div>
      <div className="anti-fraud__content">
        <p className="anti-fraud__title">{t('footer.antiFraudTitle')}</p>
        <p className="anti-fraud__body">{t('footer.antiFraudBody')}</p>
      </div>
      <a
        className="anti-fraud__link"
        href={TELEGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        onClick={openTelegram}
      >
        {t('footer.telegram')} ↗
      </a>
    </div>
  );
}

export default AntiFraudNotice;
