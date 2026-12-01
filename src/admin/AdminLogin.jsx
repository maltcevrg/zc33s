import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi, setToken } from '../apiClient';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await authApi.login(username, password);
      setToken(data.token);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="adm-login">
      <form className="adm-login__card" onSubmit={submit}>
        <h1 className="adm-login__title">Вход в админ-панель</h1>
        <p className="adm-muted">Swift Sport Tuning — управление контентом</p>
        {error && <div className="adm-error">{error}</div>}
        <label className="adm-field">
          <span className="adm-field__label">Имя пользователя</span>
          <input className="adm-input" value={username} autoFocus onChange={(e) => setUsername(e.target.value)} />
        </label>
        <label className="adm-field">
          <span className="adm-field__label">Пароль</span>
          <input className="adm-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button className="adm-btn adm-btn--primary" type="submit" disabled={loading}>
          {loading ? 'Вход…' : 'Войти'}
        </button>
      </form>
    </div>
  );
}
