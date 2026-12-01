import React from 'react';

export function Field({ label, hint, children }) {
  return (
    <label className="adm-field">
      {label && <span className="adm-field__label">{label}</span>}
      {children}
      {hint && <span className="adm-field__hint">{hint}</span>}
    </label>
  );
}

export function TextField({ label, hint, value, onChange, placeholder, type = 'text' }) {
  return (
    <Field label={label} hint={hint}>
      <input
        className="adm-input"
        type={type}
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  );
}

export function TextArea({ label, hint, value, onChange, rows = 4, placeholder }) {
  return (
    <Field label={label} hint={hint}>
      <textarea
        className="adm-textarea"
        rows={rows}
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  );
}

export function SelectField({ label, value, onChange, options }) {
  return (
    <Field label={label}>
      <select className="adm-input" value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </Field>
  );
}
