import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { cardsApi } from '../../apiClient';
import { TextField, TextArea, SelectField } from '../components/Field';
import ListField from '../components/ListField';
import ImagePicker from '../components/ImagePicker';

const EMPTY = {
  type: 'custom',
  header: '',
  slug: '',
  order: 999,
  images: [],
  highlights: [],
  summary: '',
  specs: [],
  power: '',
  required: [],
  recommended: [],
  included: [],
  variants: [],
  warranty: '',
  tests: [],
  priceNote: '',
  price: '',
  desc: '',
  en: {},
};

export default function CardEditor() {
  const { id } = useParams();
  const isNew = id === 'new';
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isNew) return;
    setLoading(true);
    cardsApi
      .get(id)
      .then((d) => setForm({ ...EMPTY, ...d.card, en: d.card.en || {} }))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id, isNew]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const setEn = (key, value) => setForm((f) => ({ ...f, en: { ...f.en, [key]: value } }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (isNew) await cardsApi.create(form);
      else await cardsApi.update(id, form);
      navigate('/admin/cards');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="adm-muted">Загрузка…</p>;

  return (
    <div>
      <div className="adm-page-head">
        <h1 className="adm-page-title">{isNew ? 'Новая карточка' : `Карточка: ${form.header}`}</h1>
        <button className="adm-btn adm-btn--ghost" onClick={() => navigate('/admin/cards')}>← Назад</button>
      </div>

      {error && <div className="adm-error">{error}</div>}

      <form className="adm-form" onSubmit={save}>
        <div className="adm-form__row">
          <SelectField
            label="Тип"
            value={form.type}
            onChange={(v) => set('type', v)}
            options={[
              { value: 'tuning', label: 'Прошивка (TuningCards)' },
              { value: 'custom', label: 'Компонент (CustomCards)' },
            ]}
          />
          <TextField label="Порядок (ORDER)" type="number" value={form.order} onChange={(v) => set('order', Number(v) || 999)} hint="Меньше — выше на витрине" />
        </div>

        <TextField label="Название (HEADER)" value={form.header} onChange={(v) => set('header', v)} />
        <TextField label="Slug (идентификатор, латиница)" value={form.slug} onChange={(v) => set('slug', v)} hint="Оставьте пустым — сгенерируется из названия" />

        <div className="adm-form__section">
          <h3>Изображения</h3>
          <ImagePicker value={form.images} onChange={(v) => set('images', v)} />
        </div>

        <ListField label="Ключевые параметры (HIGHLIGHTS)" value={form.highlights} onChange={(v) => set('highlights', v)} rows={4} />
        <TextArea label="Назначение (SUMMARY)" value={form.summary} onChange={(v) => set('summary', v)} rows={3} hint="Можно вставить кликабельную ссылку: [текст](https://ссылка.ru)" />
        <ListField label="Характеристики (SPECS)" value={form.specs} onChange={(v) => set('specs', v)} rows={5} hint="Каждый параметр — с новой строки: Параметр — значение" />
        <TextArea label="Мощность (POWER)" value={form.power} onChange={(v) => set('power', v)} rows={2} />
        <ListField label="Обязательно (REQUIRED)" value={form.required} onChange={(v) => set('required', v)} rows={3} />
        <ListField label="Рекомендуется (RECOMMENDED)" value={form.recommended} onChange={(v) => set('recommended', v)} rows={3} />
        <ListField label="Входит в стоимость (INCLUDED)" value={form.included} onChange={(v) => set('included', v)} rows={3} />
        <ListField label="Варианты (VARIANTS)" value={form.variants} onChange={(v) => set('variants', v)} rows={3} hint="Например: 65 000 ₽ — условие" />
        <TextField label="Гарантия (WARRANTY)" value={form.warranty} onChange={(v) => set('warranty', v)} />
        <ListField label="Результат тестов (TESTS)" value={form.tests} onChange={(v) => set('tests', v)} rows={5} />
        <TextArea label="Пояснение к цене (PRICE_NOTE)" value={form.priceNote} onChange={(v) => set('priceNote', v)} rows={2} />
        <TextField label="Цена (PRICE)" value={form.price} onChange={(v) => set('price', v)} placeholder="65 000 – 80 000 ₽" />
        <TextArea label="Свободный текст (DESC, устаревшее)" value={form.desc} onChange={(v) => set('desc', v)} rows={2} />

        <details className="adm-form__details">
          <summary>Английский перевод (необязательно)</summary>
          <p className="adm-muted">Заполняйте только те поля, для которых нужен перевод. Пустые — берутся из русской версии.</p>
          <TextField label="HEADER (EN)" value={form.en?.header || ''} onChange={(v) => setEn('header', v)} />
          <TextArea label="SUMMARY (EN)" value={form.en?.summary || ''} onChange={(v) => setEn('summary', v)} rows={3} />
          <ListField label="HIGHLIGHTS (EN)" value={form.en?.highlights || []} onChange={(v) => setEn('highlights', v)} rows={4} />
          <ListField label="SPECS (EN)" value={form.en?.specs || []} onChange={(v) => setEn('specs', v)} rows={5} />
          <TextArea label="POWER (EN)" value={form.en?.power || ''} onChange={(v) => setEn('power', v)} rows={2} />
          <ListField label="REQUIRED (EN)" value={form.en?.required || []} onChange={(v) => setEn('required', v)} rows={3} />
          <ListField label="RECOMMENDED (EN)" value={form.en?.recommended || []} onChange={(v) => setEn('recommended', v)} rows={3} />
          <ListField label="INCLUDED (EN)" value={form.en?.included || []} onChange={(v) => setEn('included', v)} rows={3} />
          <ListField label="VARIANTS (EN)" value={form.en?.variants || []} onChange={(v) => setEn('variants', v)} rows={3} />
          <ListField label="TESTS (EN)" value={form.en?.tests || []} onChange={(v) => setEn('tests', v)} rows={5} />
          <TextArea label="PRICE_NOTE (EN)" value={form.en?.priceNote || ''} onChange={(v) => setEn('priceNote', v)} rows={2} />
          <TextField label="PRICE (EN)" value={form.en?.price || ''} onChange={(v) => setEn('price', v)} />
        </details>

        <div className="adm-form__actions">
          <button className="adm-btn adm-btn--primary" type="submit" disabled={saving}>
            {saving ? 'Сохранение…' : 'Сохранить'}
          </button>
          <button className="adm-btn adm-btn--ghost" type="button" onClick={() => navigate('/admin/cards')}>Отмена</button>
        </div>
      </form>
    </div>
  );
}
