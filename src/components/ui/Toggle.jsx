export default function Toggle({ checked, onChange, label, hint, disabled = false }) {
  return (
    <label className={`ui-toggle ${disabled ? 'ui-toggle--disabled' : ''}`}>
      <div className="ui-toggle__copy">
        <span className="ui-toggle__label">{label}</span>
        {hint && <span className="ui-toggle__hint">{hint}</span>}
      </div>
      <span className="ui-toggle__track">
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="ui-toggle__thumb" aria-hidden="true" />
      </span>
    </label>
  )
}
