import { paymentLabel } from '../../utils/format'

const COLORS = {
  cod: '#d97706',
  online: '#2563eb',
  advance: '#7c3aed',
}

export default function PaymentDonut({ breakdown = {} }) {
  const entries = Object.entries(breakdown)
  const total = entries.reduce((sum, [, count]) => sum + count, 0)

  if (!total) {
    return <p className="ui-empty">No payment data yet.</p>
  }

  let cursor = 0
  const segments = entries.map(([method, count]) => {
    const pct = (count / total) * 100
    const start = cursor
    cursor += pct
    return { method, count, pct, start, color: COLORS[method] || '#94a3b8' }
  })

  const gradient = segments
    .map((seg) => `${seg.color} ${seg.start}% ${seg.start + seg.pct}%`)
    .join(', ')

  return (
    <div className="donut-wrap">
      <div
        className="donut-chart"
        style={{ background: `conic-gradient(${gradient})` }}
        aria-hidden="true"
      >
        <div className="donut-chart__hole">
          <strong>{total}</strong>
          <span>orders</span>
        </div>
      </div>
      <ul className="donut-legend">
        {segments.map((seg) => (
          <li key={seg.method}>
            <span className="donut-legend__dot" style={{ background: seg.color }} />
            <span className="donut-legend__label">{paymentLabel(seg.method)}</span>
            <span className="donut-legend__value">{seg.pct.toFixed(1)}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
