import { IconChevronRight } from './Icons'

export default function ActionRow({ title, subtitle, badge, badgeTone = 'default', onClick }) {
  return (
    <button type="button" className="action-row" onClick={onClick}>
      <div className="action-row__copy">
        <strong>{title}</strong>
        {subtitle && <span>{subtitle}</span>}
      </div>
      <div className="action-row__meta">
        {badge && <span className={`ui-badge ui-badge--${badgeTone}`}>{badge}</span>}
        <IconChevronRight />
      </div>
    </button>
  )
}
