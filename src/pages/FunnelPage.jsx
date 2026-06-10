import React, { useEffect, useState } from 'react'
import { fetchFunnel } from '../services/api'
import { formatDate, formatMoney, paymentLabel } from '../utils/format'
import StatCard from '../components/ui/StatCard'
import Loader from '../components/ui/Loader'
import CartItemsPanel from '../components/CartItemsPanel'
import { IconFunnel, IconOrders } from '../components/ui/Icons'

const RANGE_OPTIONS = [
  { id: '7d', label: 'Last 7 days' },
  { id: '30d', label: 'Last 30 days' },
  { id: '90d', label: 'Last 90 days' },
  { id: 'all', label: 'All time' },
]

function stageTone(stage) {
  if (stage === 'completed') return 'success'
  if (stage === 'payment_viewed') return 'warning'
  if (stage === 'abandoned') return 'danger'
  return 'default'
}

function DropOffCard({ lead, stageLabels, expanded, onToggle }) {
  return (
    <article className={`mobile-tx-card funnel-dropoff-card ${expanded ? 'order-row-card--expanded' : ''}`}>
      <button type="button" className="order-row-card__toggle" onClick={onToggle}>
        <div className="mobile-tx-card__top">
          <strong>{lead.customerPhone || '—'}</strong>
          <span className={`ui-badge ui-badge--${stageTone(lead.funnelStage)}`}>
            {stageLabels?.[lead.funnelStage] || lead.funnelStage}
          </span>
        </div>
        <div className="mobile-tx-card__row">
          <span>Email</span>
          <strong>{lead.customerEmail || '—'}</strong>
        </div>
        <div className="mobile-tx-card__row">
          <span>Cart value</span>
          <strong>{formatMoney(lead.cartValuePaise)}</strong>
        </div>
        <div className="mobile-tx-card__row">
          <span>Checkout</span>
          <strong>{lead.checkoutVariant === 'three-step' ? '3-step' : 'Single page'} · Step {lead.lastStep}</strong>
        </div>
        <div className="mobile-tx-card__row">
          <span>Last active</span>
          <strong>{formatDate(lead.lastActivityAt)}</strong>
        </div>
        <span className="order-row-card__hint">{expanded ? 'Hide items' : 'View items'}</span>
      </button>
      {expanded && (
        <div className="order-row-card__details">
          <CartItemsPanel cartSnapshot={lead.cartSnapshot} />
        </div>
      )}
    </article>
  )
}

export default function FunnelPage() {
  const [range, setRange] = useState('7d')
  const [search, setSearch] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [expandedId, setExpandedId] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => setSearchQuery(search.trim()), 300)
    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    setLoading(true)
    setError('')
    fetchFunnel({ range, page, search: searchQuery || undefined })
      .then(setData)
      .catch((err) => setError(err?.response?.data?.error || 'Failed to load funnel data.'))
      .finally(() => setLoading(false))
  }, [range, page, searchQuery])

  if (loading && !data) {
    return (
      <div className="panel">
        <Loader layout="panel" label="Loading funnel..." />
      </div>
    )
  }

  if (error && !data) return <div className="ui-alert ui-alert--error">{error}</div>
  if (!data) return null

  const maxCount = Math.max(...(data.funnel || []).map((step) => step.count), 1)

  return (
    <div className="page-grid">
      <section className="panel funnel-toolbar">
        <div className="funnel-toolbar__ranges">
          {RANGE_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              className={`ui-btn ui-btn--sm ${range === option.id ? 'ui-btn--primary' : 'ui-btn--secondary'}`}
              onClick={() => {
                setRange(option.id)
                setPage(1)
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
        <input
          className="ui-input funnel-toolbar__search"
          placeholder="Search phone, email, or city"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />
      </section>

      <div className="stats-grid">
        <StatCard
          label="Checkout sessions"
          value={data.summary.sessionsStarted}
          icon={IconFunnel}
          tone="default"
        />
        <StatCard
          label="Phone captured"
          value={data.summary.phoneCaptured}
          icon={IconFunnel}
          tone="violet"
          hint="Retargetable leads"
        />
        <StatCard
          label="Orders completed"
          value={data.summary.ordersCompleted}
          icon={IconOrders}
          tone="success"
        />
        <StatCard
          label="Overall conversion"
          value={`${data.summary.overallConversion}%`}
          icon={IconOrders}
          tone="warning"
          hint={`${data.summary.retargetingReady} recoverable drop-offs`}
        />
      </div>

      <section className="panel">
        <div className="panel__header">
          <div>
            <h2>Conversion funnel</h2>
            <p>Where customers drop off before completing an order</p>
          </div>
        </div>

        <div className="funnel-steps">
          {(data.funnel || []).map((step, index) => (
            <div key={step.key} className="funnel-step">
              <div className="funnel-step__meta">
                <span className="funnel-step__index">{index + 1}</span>
                <div>
                  <strong>{step.label}</strong>
                  <span>{step.count} customers</span>
                </div>
                <div className="funnel-step__rates">
                  <span>{step.overallConversion}% of sessions</span>
                  {index > 0 && (
                    <span className="funnel-step__dropoff">
                      {step.dropOffFromPrevious}% drop-off
                    </span>
                  )}
                </div>
              </div>
              <div className="funnel-step__bar-track">
                <div
                  className="funnel-step__bar-fill"
                  style={{ width: `${Math.max((step.count / maxCount) * 100, step.count ? 8 : 0)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel__header">
          <div>
            <h2>Drop-off customers</h2>
            <p>Customers who entered a phone number but did not complete checkout — click a row to view cart items</p>
          </div>
        </div>

        {loading ? (
          <Loader layout="inline" label="Refreshing drop-offs..." />
        ) : data.dropOffs?.length ? (
          <>
            <div className="table-wrap table-wrap--desktop">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Phone</th>
                    <th>Email</th>
                    <th>Cart</th>
                    <th>Stage</th>
                    <th>Checkout</th>
                    <th>Last active</th>
                  </tr>
                </thead>
                <tbody>
                  {data.dropOffs.map((lead) => {
                    const expanded = expandedId === lead.id
                    return (
                      <React.Fragment key={lead.id}>
                        <tr
                          className={`order-row ${expanded ? 'order-row--expanded' : ''}`}
                          onClick={() => setExpandedId((current) => (current === lead.id ? null : lead.id))}
                        >
                          <td><strong>{lead.customerPhone || '—'}</strong></td>
                          <td>{lead.customerEmail || '—'}</td>
                          <td>{formatMoney(lead.cartValuePaise)}</td>
                          <td>
                            <span className={`ui-badge ui-badge--${stageTone(lead.funnelStage)}`}>
                              {data.stageLabels?.[lead.funnelStage] || lead.funnelStage}
                            </span>
                          </td>
                          <td>
                            {lead.checkoutVariant === 'three-step' ? '3-step' : 'Single page'}
                            {' · Step '}
                            {lead.lastStep}
                            {lead.paymentMethodSelected ? ` · ${paymentLabel(lead.paymentMethodSelected)}` : ''}
                          </td>
                          <td>{formatDate(lead.lastActivityAt)}</td>
                        </tr>
                        {expanded && (
                          <tr className="order-row__details">
                            <td colSpan={6}>
                              <CartItemsPanel cartSnapshot={lead.cartSnapshot} />
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <div className="mobile-tx-list mobile-tx-list--desktop-hidden">
              {data.dropOffs.map((lead) => (
                <DropOffCard
                  key={lead.id}
                  lead={lead}
                  stageLabels={data.stageLabels}
                  expanded={expandedId === lead.id}
                  onToggle={() => setExpandedId((current) => (current === lead.id ? null : lead.id))}
                />
              ))}
            </div>

            {data.pagination.totalPages > 1 && (
              <div className="table-pagination">
                <button
                  type="button"
                  className="ui-btn ui-btn--secondary ui-btn--sm"
                  disabled={page <= 1}
                  onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                >
                  Previous
                </button>
                <span>
                  Page {data.pagination.page} of {data.pagination.totalPages}
                </span>
                <button
                  type="button"
                  className="ui-btn ui-btn--secondary ui-btn--sm"
                  disabled={page >= data.pagination.totalPages}
                  onClick={() => setPage((prev) => prev + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="empty-state">
            <p>No drop-off customers with phone numbers in this period yet.</p>
            <p className="empty-state__hint">
              When shoppers enter a valid phone in checkout and leave without ordering, they will appear here.
            </p>
          </div>
        )}
      </section>
    </div>
  )
}
