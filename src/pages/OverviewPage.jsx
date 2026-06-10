import React, { useEffect, useState } from 'react'
import { fetchOverview } from '../services/api'
import { formatDate, formatMoney, paymentLabel } from '../utils/format'
import StatCard from '../components/ui/StatCard'
import PaymentDonut from '../components/ui/PaymentDonut'
import ActionRow from '../components/ui/ActionRow'
import { IconOffer, IconOrders, IconRevenue } from '../components/ui/Icons'
import Loader from '../components/ui/Loader'
import SetupGuide from '../components/SetupGuide'

function PaymentBadge({ method }) {
  const tone = method === 'cod' ? 'cod' : method === 'online' ? 'online' : 'advance'
  return <span className={`ui-badge ui-badge--${tone}`}>{paymentLabel(method)}</span>
}

function TransactionCard({ tx }) {
  return (
    <article className="mobile-tx-card">
      <div className="mobile-tx-card__top">
        <span className="order-pill">{tx.shopifyOrderName}</span>
        <PaymentBadge method={tx.paymentMethod} />
      </div>
      <div className="mobile-tx-card__row">
        <span>Customer</span>
        <strong>{tx.customerEmail || tx.customerPhone || '—'}</strong>
      </div>
      <div className="mobile-tx-card__row">
        <span>Amount</span>
        <strong>{formatMoney(tx.amountPaise)}</strong>
      </div>
      <div className="mobile-tx-card__row">
        <span>Date</span>
        <strong>{formatDate(tx.createdAt)}</strong>
      </div>
    </article>
  )
}

export default function OverviewPage({ shop, onNavigate }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchOverview()
      .then(setData)
      .catch((err) => setError(err?.response?.data?.error || 'Failed to load overview.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="panel">
        <Loader layout="panel" label="Loading dashboard..." />
      </div>
    )
  }
  if (error) return <div className="ui-alert ui-alert--error">{error}</div>
  if (!data) return null

  const totalPayments = Object.values(data.paymentBreakdown || {}).reduce((sum, n) => sum + n, 0)
  const codCount = data.paymentBreakdown?.cod || 0
  const onlineCount = data.paymentBreakdown?.online || 0

  return (
    <div className="page-grid">
      <SetupGuide shop={shop} onNavigate={onNavigate} hasOrders={data.totalOrders > 0} />

      <section className="panel metric-hero">
        <div className="metric-hero__copy">
          <span className="metric-hero__label">Net sales (Moon Checkout)</span>
          <div className="metric-hero__value">{formatMoney(data.totalRevenue)}</div>
          <div className="metric-hero__meta">
            <span>{data.totalOrders} total orders</span>
            <span className="metric-hero__dot" />
            <span>{formatMoney(data.todayRevenue)} today</span>
          </div>
        </div>
        <div className="metric-hero__spark" aria-hidden="true">
          <div className="spark-bars">
            {[40, 65, 45, 80, 55, 70, data.todayOrders ? 90 : 35].map((h, i) => (
              <span key={i} style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>
      </section>

      <div className="stats-grid">
        <StatCard label="Total Orders" value={data.totalOrders} icon={IconOrders} tone="default" />
        <StatCard label="Orders Today" value={data.todayOrders} icon={IconOrders} tone="violet" hint="Since midnight" />
        <StatCard label="Total Revenue" value={formatMoney(data.totalRevenue)} icon={IconRevenue} tone="success" />
        <StatCard label="Revenue Today" value={formatMoney(data.todayRevenue)} icon={IconRevenue} tone="warning" hint="Since midnight" />
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel__header">
            <div>
              <h2>Payment method usage</h2>
              <p>Distribution across COD, online, and partial COD</p>
            </div>
          </div>
          <PaymentDonut breakdown={data.paymentBreakdown} />
        </section>

        <section className="panel">
          <div className="panel__header">
            <div>
              <h2>Discount performance</h2>
              <p>Offer-driven payment split</p>
            </div>
          </div>
          <div className="perf-grid">
            <div className="perf-card">
              <span className="perf-card__label">Online orders</span>
              <strong className="perf-card__value">{onlineCount}</strong>
              <span className="perf-card__hint">
                {totalPayments ? `${Math.round((onlineCount / totalPayments) * 100)}% of orders` : '—'}
              </span>
            </div>
            <div className="perf-card">
              <span className="perf-card__label">COD orders</span>
              <strong className="perf-card__value">{codCount}</strong>
              <span className="perf-card__hint">
                {totalPayments ? `${Math.round((codCount / totalPayments) * 100)}% of orders` : '—'}
              </span>
            </div>
          </div>
          <div className="offers-strip offers-strip--compact">
            <div className="offers-strip__left">
              <span className="offers-strip__icon" aria-hidden="true"><IconOffer /></span>
              <div>
                <span className="offers-strip__title">Payment offers active</span>
                <span className="offers-strip__subtitle">Manage badges and discount rules</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      <section className="panel">
        <div className="panel__header">
          <div>
            <h2>Quick setup</h2>
            <p>FlexyPe-style shortcuts to common merchant tasks</p>
          </div>
        </div>
        <div className="action-list">
          <ActionRow
            title="Payment methods"
            subtitle="COD, online, partial COD toggles"
            badge="Configure"
            badgeTone="online"
            onClick={() => onNavigate?.('settings')}
          />
          <ActionRow
            title="COD charges"
            subtitle="Cart-based extra fees for COD orders"
            badge={data.paymentBreakdown?.cod ? 'Active' : 'Setup'}
            badgeTone="cod"
            onClick={() => onNavigate?.('settings')}
          />
          <ActionRow
            title="Checkout form fields"
            subtitle="Email, phone, and address validation"
            badge="Edit"
            onClick={() => onNavigate?.('settings')}
          />
          <ActionRow
            title="All orders"
            subtitle="Search orders by customer or payment type"
            badge={`${data.totalOrders} orders`}
            onClick={() => onNavigate?.('orders')}
          />
        </div>
      </section>

      <section className="panel">
        <div className="panel__header">
          <div>
            <h2>Recent orders</h2>
            <p>Latest orders placed via Moon Checkout</p>
          </div>
          <button type="button" className="panel__link" onClick={() => onNavigate?.('orders')}>
            View all
          </button>
        </div>

        {(data.recentOrders || data.recentTransactions)?.length ? (
          <>
            <div className="table-wrap table-wrap--desktop">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Payment</th>
                    <th>Amount</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {(data.recentOrders || data.recentTransactions).map((tx) => (
                    <tr key={tx.id}>
                      <td><span className="order-pill">{tx.shopifyOrderName}</span></td>
                      <td>{tx.customerEmail || tx.customerPhone || '—'}</td>
                      <td><PaymentBadge method={tx.paymentMethod} /></td>
                      <td><strong>{formatMoney(tx.amountPaise)}</strong></td>
                      <td>{formatDate(tx.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mobile-card-list">
              {(data.recentOrders || data.recentTransactions).map((tx) => (
                <TransactionCard key={tx.id} tx={tx} />
              ))}
            </div>
          </>
        ) : (
          <p className="ui-empty">Orders placed via Moon Checkout will appear here.</p>
        )}
      </section>
    </div>
  )
}
