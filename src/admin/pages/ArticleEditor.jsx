import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { articlesApi } from '../../apiClient';
import { TextField, TextArea, SelectField } from '../components/Field';

const EMPTY = {
  slug: '',
  category: 'general',
  status: 'draft',
  ru: { title: '', excerpt: '', body: '' },
  en: { title: '', excerpt: '', body: '' },
};

export default function ArticleEditor() {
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
    articlesApi
      .get(id)
      .then((d) => setForm({ ...EMPTY, ...d.article, ru: { ...EMPTY.ru, ...d.article.ru }, en: { ...EMPTY.en, ...d.article.en } }))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id, isNew]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const setLang = (lang, key, value) => setForm((f) => ({ ...f, [lang]: { ...f[lang], [key]: value } }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (isNew) await articlesApi.create(form);
      else await articlesApi.update(id, form);
      navigate('/admin/articles');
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
        <h1 className="adm-page-title">{isNew ? 'Новая статья' : `Статья: ${form.ru.title}`}</h1>
        <button className="adm-btn adm-btn--ghost" onClick={() => navigate('/admin/articles')}>← Назад</button>
      </div>

      {error && <div className="adm-error">{error}</div>}

      <form className="adm-form" onSubmit={save}>
        <div className="adm-form__row">
          <TextField label="Slug (идентификатор, латиница)" value={form.slug} onChange={(v) => set('slug', v)} hint="Оставьте пустым — сгенерируется из заголовка" />
          <SelectField
            label="Статус"
            value={form.status}
            onChange={(v) => set('status', v)}
            options={[{ value: 'draft', label: 'Черновик' }, { value: 'published', label: 'Опубликовано' }]}
          />
          <TextField label="Категория" value={form.category} onChange={(v) => set('category', v)} />
        </div>

        <h3 className="adm-lang-head">Русская версия</h3>
        <TextField label="Заголовок" value={form.ru.title} onChange={(v) => setLang('ru', 'title', v)} />
        <TextArea label="Краткое описание (excerpt)" value={form.ru.excerpt} onChange={(v) => setLang('ru', 'excerpt', v)} rows={2} />
        <TextArea label="Текст статьи (поддерживается Markdown)" value={form.ru.body} onChange={(v) => setLang('ru', 'body', v)} rows={14} />

        <h3 className="adm-lang-head">Английская версия</h3>
        <TextField label="Заголовок (EN)" value={form.en.title} onChange={(v) => setLang('en', 'title', v)} />
        <TextArea label="Краткое описание (EN)" value={form.en.excerpt} onChange={(v) => setLang('en', 'excerpt', v)} rows={2} />
        <TextArea label="Текст статьи (EN)" value={form.en.body} onChange={(v) => setLang('en', 'body', v)} rows={14} />

        <div className="adm-form__actions">
          <button className="adm-btn adm-btn--primary" type="submit" disabled={saving}>
            {saving ? 'Сохранение…' : 'Сохранить'}
          </button>
          <button className="adm-btn adm-btn--ghost" type="button" onClick={() => navigate('/admin/articles')}>Отмена</button>
        </div>
      </form>
    </div>
  );
}
