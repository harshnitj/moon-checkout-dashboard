import React from 'react'

const HEX_COLOR = /^#[0-9A-Fa-f]{6}$/

function normalizeHexInput(value) {
  let next = String(value || '').trim()
  if (!next.startsWith('#')) next = `#${next}`
  if (next.length > 7) next = next.slice(0, 7)
  return next
}

export default function ColorField({ label, hint, value, onChange }) {
  const safeValue = HEX_COLOR.test(value) ? value : '#000000'

  return (
    <div className="form-field">
      <label className="form-field__label">{label}</label>
      <div className="color-field">
        <input
          type="color"
          className="color-field__picker"
          value={safeValue}
          onChange={(e) => onChange(e.target.value)}
          aria-label={`${label} color picker`}
        />
        <input
          className="ui-input color-field__hex"
          value={value}
          onChange={(e) => onChange(normalizeHexInput(e.target.value))}
          placeholder="#2563eb"
          spellCheck={false}
        />
      </div>
      {hint && <p className="form-field__hint">{hint}</p>}
    </div>
  )
}
