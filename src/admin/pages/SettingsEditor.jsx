import React, { useEffect, useState } from 'react';
import { settingsApi } from '../../apiClient';
import { TextField, TextArea } from '../components/Field';

const FIELDS = [
  { key: 'telegramUrl', label: 'Telegram-ссылка', type: 'text' },
  { key: 'ctaLabel', label: 'Подпись основной CTA', type: 'text' },
  { key: 'priceLabel', label: 'Подпись цены', type: 'text' },
  { key: 'priceFallback', label: 'Цена по умолчанию (если не указана)', type: 'text' },
  { key: 'importantTitle', label: 'Заголовок блока «Важно»', type: 'text' },
  { key: 'powerTestTitle', label: 'Заголовок блока тестов', type: 'text' },
  { key: 'consultationsTitle', label: 'Заголовок страницы консультаций', type: 'text' },
  { key: 'siteTitle', label: 'Название сайта (SEO)', type: 'text' },
  { key: 'ogImage', label: 'Картинка OG (URL)', type: 'text' },
];

const TEXTAREAS = [
  { key: 'catalogDisclaimer', label: 'Дисклеймер каталога' },
  { key: 'privacyNote', label: 'Примечание о приватности' },
  { key: 'priceNote', label: 'Пояснение к цене' },
  { key: 'productPriceNote', label: 'Пояснение к цене товара' },
  { key: 'importantNote', label: 'Текст блока «Важно»' },
  { key: 'powerNote', label: 'Примечание о мощности' },
  { key: 'powerCalcNote', label: 'Примечание: расчётный показатель' },
  { key: 'powerTestNote', label: 'Примечание: измеренный результат' },
  { key: 'siteDescription', label: 'Описание сайта (SEO)', rows: 3 },
];

export default function SettingsEditor() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [ok, setOk] = useState(false);

  useEffect(() => {
    settingsApi
      .get()
      .then((d) => setSettings(d.settings))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const set = (key, value) => {
    setSettings((s) => ({ ...s, [key]: value }));
    setOk(false);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const d = await settingsApi.update(settings);
      setSettings(d.settings);
      setOk(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) return <p className="adm-muted">Загрузка…</p>;

  return (
    <div>
      <div className="adm-page-head">
        <h1 className="adm-page-title">Настройки сайта</h1>
      </div>

      {error && <div className="adm-error">{error}</div>}
      {ok && <div className="adm-success">Настройки сохранены.</div>}

      <form className="adm-form" onSubmit={save}>
        <h3 className="adm-lang-head">Контакты и подписи</h3>
        {FIELDS.map((f) => (
          <TextField key={f.key} label={f.label} value={settings[f.key] || ''} onChange={(v) => set(f.key, v)} />
        ))}

        <h3 className="adm-lang-head">Тексты и пояснения</h3>
        {TEXTAREAS.map((f) => (
          <TextArea key={f.key} label={f.label} rows={f.rows || 2} value={settings[f.key] || ''} onChange={(v) => set(f.key, v)} />
        ))}

        <div className="adm-form__actions">
          <button className="adm-btn adm-btn--primary" type="submit" disabled={saving}>
            {saving ? 'Сохранение…' : 'Сохранить настройки'}
          </button>
        </div>
      </form>
    </div>
  );
}
