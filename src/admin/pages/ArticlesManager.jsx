import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { articlesApi } from '../../apiClient';

const STATUS_LABELS = { draft: 'Черновик', published: 'Опубликовано' };

export default function ArticlesManager() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    articlesApi
      .list()
      .then((d) => setArticles(d.articles))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const remove = async (a) => {
    if (!window.confirm(`Удалить статью «${a.ru?.title || a.slug}»?`)) return;
    try {
      await articlesApi.remove(a.id);
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div>
      <div className="adm-page-head">
        <h1 className="adm-page-title">Статьи</h1>
        <button className="adm-btn adm-btn--primary" onClick={() => navigate('/admin/articles/new')}>
          + Добавить статью
        </button>
      </div>

      {error && <div className="adm-error">{error}</div>}
      {loading ? (
        <p className="adm-muted">Загрузка…</p>
      ) : (
        <table className="adm-table">
          <thead>
            <tr><th>Заголовок (RU)</th><th>Slug</th><th>Статус</th><th>Обновлено</th><th></th></tr>
          </thead>
          <tbody>
            {articles.map((a) => (
              <tr key={a.id}>
                <td><button className="adm-link" onClick={() => navigate(`/admin/articles/${a.id}`)}>{a.ru?.title || '(без названия)'}</button></td>
                <td className="adm-muted">{a.slug}</td>
                <td><span className={`adm-badge adm-badge--${a.status}`}>{STATUS_LABELS[a.status] || a.status}</span></td>
                <td className="adm-muted">{a.updatedAt ? new Date(a.updatedAt).toLocaleDateString('ru-RU') : '—'}</td>
                <td className="adm-table__actions">
                  <button className="adm-btn adm-btn--ghost" onClick={() => navigate(`/admin/articles/${a.id}`)}>Изменить</button>
                  <button className="adm-btn adm-btn--danger" onClick={() => remove(a)}>Удалить</button>
                </td>
              </tr>
            ))}
            {articles.length === 0 && <tr><td colSpan={5} className="adm-muted">Статей нет.</td></tr>}
          </tbody>
        </table>
      )}
    </div>
  );
}
