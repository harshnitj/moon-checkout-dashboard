import React, { useEffect, useState } from 'react'
import { fetchFunnel } from '../services/api'
import { formatDate, formatMoney } from '../utils/format'
import StatCard from '../components/ui/StatCard'
import Loader from '../components/ui/Loader'
import SessionProgressBar from '../components/SessionProgressBar'
import DropOffSessionModal, { formatSessionId } from '../components/DropOffSessionModal'
import { IconFunnel, IconOrders } from '../components/ui/Icons'

const RANGE_OPTIONS = [
  { id: '7d', label: 'Last 7 days' },
  { id: '30d', label: 'Last 30 days' },
  { id: '90d', label: 'Last 90 days' },
  { id: 'all', label: 'All time' },
]

function DropOffCard({ lead, stageLabels, onOpen }) {
  return (
    <article className="mobile-tx-card funnel-dropoff-card">
      <button type="button" className="order-row-card__toggle" onClick={() => onOpen(lead)}>
        <div className="mobile-tx-card__top">
          <div>
            <strong>{lead.customerPhone || '—'}</strong>
            <span className="funnel-session-id">{formatSessionId(lead.sessionId)}</span>
          </div>
          <strong>{formatMoney(lead.cartValuePaise)}</strong>
        </div>
        <div className="mobile-tx-card__row">
          <span>Email</span>
          <strong>{lead.customerEmail || '—'}</strong>
        </div>
        <div className="mobile-tx-card__row">
          <span>Progress</span>
          <SessionProgressBar lead={lead} compact />
        </div>
        <div className="mobile-tx-card__row">
          <span>Stage</span>
          <strong>{stageLabels?.[lead.funnelStage] || lead.funnelStage}</strong>
        </div>
        <div className="mobile-tx-card__row">
          <span>Last active</span>
          <strong>{formatDate(lead.lastActivityAt)}</strong>
        </div>
        <span className="order-row-card__hint">View session details</span>
      </button>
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
  const [selectedLead, setSelectedLead] = useState(null)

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

  useEffect(() => {
    setSelectedLead(null)
  }, [page, searchQuery, range])

  if (loading && !data) {
    return (
      <div className="panel">
        <Loader layout="panel" label="Loading funnel..." />
      </div>
    )
  }

  if (error && !data) return <div className="ui-alert ui-alert--error">{error}</div>
  if (!data) return null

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
          placeholder="Search session ID, phone, email, or city"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />
      </section>

      <section className="panel">
        <div className="panel__header">
          <div>
            <h2>Funnel overview</h2>
            <p>Sessions at each checkout step for the selected period</p>
          </div>
        </div>

        <div className="stats-grid stats-grid--funnel">
          {(data.funnel || []).map((step) => (
            <StatCard
              key={step.key}
              label={step.label}
              value={step.count}
              icon={step.key === 'completed' ? IconOrders : IconFunnel}
              tone={
                step.key === 'completed'
                  ? 'success'
                  : step.key === 'payment_viewed'
                    ? 'warning'
                    : step.key === 'phone_captured'
                      ? 'violet'
                      : 'default'
              }
              hint={
                step.key === 'started'
                  ? `${data.summary.overallConversion}% conversion to order`
                  : `${step.overallConversion}% of opened · ${step.dropOffFromPrevious}% drop-off`
              }
            />
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel__header">
          <div>
            <h2>Drop-off sessions</h2>
            <p>
              {data.pagination.total || 0} recoverable sessions
              {data.pagination.totalPages > 1
                ? ` · page ${data.pagination.page} of ${data.pagination.totalPages}`
                : ''}
              {' — '}click a row to view full session details
            </p>
          </div>
        </div>

        {loading ? (
          <Loader layout="inline" label="Refreshing drop-offs..." />
        ) : data.dropOffs?.length ? (
          <>
            <div className="table-wrap table-wrap--desktop">
              <table className="data-table data-table--sessions">
                <thead>
                  <tr>
                    <th>Session</th>
                    <th>Contact</th>
                    <th>Progress</th>
                    <th>Cart</th>
                    <th>Last active</th>
                  </tr>
                </thead>
                <tbody>
                  {data.dropOffs.map((lead) => (
                    <tr
                      key={lead.sessionId || lead.id}
                      className="order-row"
                      onClick={() => setSelectedLead(lead)}
                    >
                      <td>
                        <code className="funnel-session-id" title={lead.sessionId}>
                          {formatSessionId(lead.sessionId)}
                        </code>
                      </td>
                      <td>
                        <div className="funnel-contact-cell">
                          <strong>{lead.customerPhone || '—'}</strong>
                          <span>{lead.customerEmail || lead.customerName || '—'}</span>
                        </div>
                      </td>
                      <td>
                        <SessionProgressBar lead={lead} compact />
                      </td>
                      <td>{formatMoney(lead.cartValuePaise)}</td>
                      <td>{formatDate(lead.lastActivityAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mobile-card-list">
              {data.dropOffs.map((lead) => (
                <DropOffCard
                  key={lead.sessionId || lead.id}
                  lead={lead}
                  stageLabels={data.stageLabels}
                  onOpen={setSelectedLead}
                />
              ))}
            </div>

            {data.pagination.total > 0 && (
              <div className="ui-pagination">
                <button
                  type="button"
                  className="ui-btn ui-btn--secondary"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                >
                  Previous
                </button>
                <span>
                  Page {data.pagination.page} of {Math.max(data.pagination.totalPages, 1)}
                  {' · '}
                  {data.pagination.total} total
                </span>
                <button
                  type="button"
                  className="ui-btn ui-btn--secondary"
                  disabled={page >= data.pagination.totalPages || loading}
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

      <DropOffSessionModal
        lead={selectedLead}
        stageLabels={data.stageLabels}
        open={!!selectedLead}
        onClose={() => setSelectedLead(null)}
      />
    </div>
  )
}
