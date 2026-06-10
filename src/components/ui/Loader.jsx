export default function Loader({ label = '', size = 'md', layout = 'inline', className = '' }) {
  const ring = (
    <span
      className={`loader loader--${size}`}
      aria-hidden="true"
    />
  )

  if (layout === 'inline') {
    return (
      <span className={className} role="status" aria-label={label || 'Loading'}>
        {ring}
      </span>
    )
  }

  return (
    <div
      className={`loader-wrap loader-wrap--${layout} ${className}`.trim()}
      role="status"
      aria-live="polite"
      aria-label={label || 'Loading'}
    >
      {ring}
      {label && <span className="loader__label">{label}</span>}
    </div>
  )
}
