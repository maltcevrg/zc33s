import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { authApi, setToken } from '../apiClient';
import './admin.scss';

const NAV = [
  { to: '/admin', label: 'Дашборд', end: true },
  { to: '/admin/cards', label: 'Карточки товаров' },
  { to: '/admin/articles', label: 'Статьи' },
  { to: '/admin/media', label: 'Медиабиблиотека' },
  { to: '/admin/settings', label: 'Настройки сайта' },
];

export default function AdminLayout() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    authApi
      .me()
      .then((d) => setUser(d.user))
      .catch(() => {
        setToken(null);
        navigate('/admin/login', { replace: true });
      })
      .finally(() => setChecking(false));
  }, [navigate]);

  const logout = () => {
    setToken(null);
    navigate('/admin/login', { replace: true });
  };

  if (checking) {
    return <div className="adm-loading">Проверка доступа…</div>;
  }

  return (
    <div className="adm-shell">
      <aside className="adm-sidebar">
        <div className="adm-sidebar__brand">SST · Админ</div>
        <nav className="adm-nav">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `adm-nav__link ${isActive ? 'is-active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="adm-sidebar__footer">
          <div className="adm-sidebar__user">{user?.username}</div>
          <button className="adm-btn adm-btn--ghost" onClick={logout}>Выйти</button>
        </div>
      </aside>
      <main className="adm-content">
        <Outlet />
      </main>
    </div>
  );
}
