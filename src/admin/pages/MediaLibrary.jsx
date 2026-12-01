import React, { useEffect, useRef, useState } from 'react';
import { mediaApi } from '../../apiClient';

export default function MediaLibrary() {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');
  const fileRef = useRef(null);

  const load = () => {
    setLoading(true);
    mediaApi
      .list()
      .then((d) => setMedia(d.media))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      await mediaApi.upload(file);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const remove = async (m) => {
    if (!window.confirm('Удалить изображение?')) return;
    try {
      await mediaApi.remove(m.id);
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const copy = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(url);
      setTimeout(() => setCopied(''), 1500);
    } catch { /* ignore */ }
  };

  return (
    <div>
      <div className="adm-page-head">
        <h1 className="adm-page-title">Медиабиблиотека</h1>
        <button className="adm-btn adm-btn--primary" onClick={() => fileRef.current?.click()}>
          {uploading ? 'Загрузка…' : 'Загрузить изображение'}
        </button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={upload} />
      </div>

      {error && <div className="adm-error">{error}</div>}

      {loading ? (
        <p className="adm-muted">Загрузка…</p>
      ) : (
        <div className="adm-media-grid">
          {media.map((m) => (
            <div className="adm-media-item" key={m.id}>
              <img src={m.url} alt={m.alt || m.originalName} />
              <div className="adm-media-item__name" title={m.originalName}>{m.originalName}</div>
              <div className="adm-media-item__actions">
                <button className="adm-btn adm-btn--ghost" onClick={() => copy(m.url)}>
                  {copied === m.url ? 'Скопировано!' : 'URL'}
                </button>
                <button className="adm-btn adm-btn--danger" onClick={() => remove(m)}>Удалить</button>
              </div>
            </div>
          ))}
          {media.length === 0 && <p className="adm-muted">Пока нет загруженных изображений.</p>}
        </div>
      )}
    </div>
  );
}
