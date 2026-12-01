import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { cardsApi } from '../../apiClient';

const TYPE_LABELS = { tuning: 'Прошивка', custom: 'Компонент' };

export default function CardsManager() {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [params, setParams] = useSearchParams();
  const type = params.get('type') || '';
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    cardsApi
      .list(type || undefined)
      .then((d) => setCards(d.cards))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [type]);

  const remove = async (card) => {
    if (!window.confirm(`Удалить карточку «${card.header}»?`)) return;
    try {
      await cardsApi.remove(card.id);
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const filtered = cards.slice().sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

  return (
    <div>
      <div className="adm-page-head">
        <h1 className="adm-page-title">Карточки товаров</h1>
        <button className="adm-btn adm-btn--primary" onClick={() => navigate('/admin/cards/new')}>
          + Добавить карточку
        </button>
      </div>

      <div className="adm-tabs">
        <button className={!type ? 'is-active' : ''} onClick={() => setParams({})}>Все</button>
        <button className={type === 'tuning' ? 'is-active' : ''} onClick={() => setParams({ type: 'tuning' })}>Прошивки</button>
        <button className={type === 'custom' ? 'is-active' : ''} onClick={() => setParams({ type: 'custom' })}>Компоненты</button>
      </div>

      {error && <div className="adm-error">{error}</div>}
      {loading ? (
        <p className="adm-muted">Загрузка…</p>
      ) : (
        <table className="adm-table">
          <thead>
            <tr>
              <th>Название</th>
              <th>Тип</th>
              <th>Фото</th>
              <th>Цена</th>
              <th>Порядок</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id}>
                <td>
                  <Link to={`/admin/cards/${c.id}`} className="adm-link">{c.header}</Link>
                </td>
                <td>{TYPE_LABELS[c.type] || c.type}</td>
                <td>{c.images?.length || 0}</td>
                <td>{c.price || '—'}</td>
                <td>{c.order ?? '—'}</td>
                <td className="adm-table__actions">
                  <button className="adm-btn adm-btn--ghost" onClick={() => navigate(`/admin/cards/${c.id}`)}>Изменить</button>
                  <button className="adm-btn adm-btn--danger" onClick={() => remove(c)}>Удалить</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="adm-muted">Карточек нет.</td></tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
