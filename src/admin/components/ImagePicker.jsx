import React, { useEffect, useRef, useState } from 'react';
import { mediaApi } from '../../apiClient';

/**
 * Выбор изображений из медиабиблиотеки (и загрузка новых) для карточки/статьи.
 * value — массив { id, url, alt, order }.
 */
export default function ImagePicker({ value = [], onChange }) {
  const [open, setOpen] = useState(false);
  const [media, setMedia] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  const loadMedia = async () => {
    try {
      const data = await mediaApi.list();
      setMedia(data.media || []);
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    if (open) loadMedia();
  }, [open]);

  const selectedUrls = new Set((value || []).map((i) => i.url));

  const addImage = (m) => {
    if (selectedUrls.has(m.url)) return;
    onChange([
      ...(value || []),
      { id: m.id, url: m.url, alt: m.alt || '', order: (value?.length || 0) + 1 },
    ]);
  };

  const removeAt = (idx) => {
    onChange((value || []).filter((_, i) => i !== idx));
  };

  const move = (idx, dir) => {
    const arr = [...(value || [])];
    const j = idx + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[idx], arr[j]] = [arr[j], arr[idx]];
    onChange(arr);
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const data = await mediaApi.upload(file);
      await loadMedia();
      addImage(data.media);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="adm-imagepicker">
      <div className="adm-imagepicker__selected">
        {(value || []).map((img, idx) => (
          <div className="adm-thumb" key={img.id || img.url}>
            <img src={img.url} alt={img.alt || ''} />
            <div className="adm-thumb__actions">
              <button type="button" title="Влево" onClick={() => move(idx, -1)}>‹</button>
              <button type="button" title="Вправо" onClick={() => move(idx, +1)}>›</button>
              <button type="button" title="Удалить" className="adm-thumb__remove" onClick={() => removeAt(idx)}>×</button>
            </div>
            <input
              className="adm-thumb__alt"
              placeholder="Alt-текст"
              value={img.alt || ''}
              onChange={(e) => {
                const arr = [...(value || [])];
                arr[idx] = { ...arr[idx], alt: e.target.value };
                onChange(arr);
              }}
            />
          </div>
        ))}
        {(!value || value.length === 0) && (
          <p className="adm-muted">Изображения не выбраны.</p>
        )}
      </div>

      <div className="adm-imagepicker__controls">
        <button type="button" className="adm-btn adm-btn--secondary" onClick={() => setOpen((v) => !v)}>
          {open ? 'Скрыть библиотеку' : 'Выбрать из библиотеки'}
        </button>
        <button type="button" className="adm-btn adm-btn--secondary" onClick={() => fileRef.current?.click()}>
          {uploading ? 'Загрузка…' : 'Загрузить новое'}
        </button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleUpload} />
      </div>

      {error && <p className="adm-error">{error}</p>}

      {open && (
        <div className="adm-imagepicker__library">
          {media.length === 0 && <p className="adm-muted">Библиотека пуста. Загрузите изображение.</p>}
          <div className="adm-library-grid">
            {media.map((m) => (
              <button
                type="button"
                key={m.id}
                className={`adm-library-item ${selectedUrls.has(m.url) ? 'is-selected' : ''}`}
                onClick={() => addImage(m)}
                title={m.originalName}
              >
                <img src={m.url} alt={m.alt || m.originalName} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
