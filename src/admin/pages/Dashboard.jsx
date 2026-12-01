import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cardsApi, articlesApi, mediaApi } from '../../apiClient';

export default function Dashboard() {
  const [stats, setStats] = useState({ cards: 0, articles: 0, media: 0 });

  useEffect(() => {
    Promise.all([
      cardsApi.list().catch(() => ({ cards: [] })),
      articlesApi.list().catch(() => ({ articles: [] })),
      mediaApi.list().catch(() => ({ media: [] })),
    ]).then(([c, a, m]) => {
      setStats({
        cards: c.cards?.length || 0,
        articles: a.articles?.length || 0,
        media: m.media?.length || 0,
      });
    });
  }, []);

  const cards = [
    { to: '/admin/cards?type=tuning', label: 'Карточки товаров', desc: 'Прошивки и компоненты' },
    { to: '/admin/articles', label: 'Статьи', desc: 'База знаний RU/EN' },
    { to: '/admin/media', label: 'Медиабиблиотека', desc: 'Загрузка изображений' },
    { to: '/admin/settings', label: 'Настройки сайта', desc: 'Telegram, SEO, подписи' },
  ];

  return (
    <div>
      <h1 className="adm-page-title">Дашборд</h1>
      <div className="adm-stats">
        <div className="adm-stat"><span className="adm-stat__num">{stats.cards}</span><span className="adm-stat__label">Карточек</span></div>
        <div className="adm-stat"><span className="adm-stat__num">{stats.articles}</span><span className="adm-stat__label">Статей</span></div>
        <div className="adm-stat"><span className="adm-stat__num">{stats.media}</span><span className="adm-stat__label">Медиафайлов</span></div>
      </div>

      <div className="adm-cards-grid">
        {cards.map((c) => (
          <Link key={c.to} to={c.to} className="adm-quick-card">
            <h3>{c.label}</h3>
            <p className="adm-muted">{c.desc}</p>
          </Link>
        ))}
      </div>

      <section className="adm-panel">
        <h2>Как это работает</h2>
        <ul className="adm-list">
          <li>Все изменения сохраняются в базе данных на бэкенде (Node + lowdb).</li>
          <li>Публичный сайт подтягивает данные из API, когда бэкенд запущен, и использует встроенные данные как запасной вариант.</li>
          <li>Чтобы опубликовать изменения на рабочем сайте, запустите бэкенд и соберите/разместите фронтенд там же (см. README).</li>
        </ul>
      </section>
    </div>
  );
}
