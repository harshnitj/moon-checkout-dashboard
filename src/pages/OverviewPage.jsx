import React, { useEffect, useState } from 'react'
import { fetchOverview } from '../services/api'
import { formatDate, formatMoney, paymentLabel } from '../utils/format'

export default function OverviewPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchOverview()
      .then(setData)
      .catch((err) => setError(err?.response?.data?.error || 'Failed to load overview.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="dash-panel">Loading overview...</div>
  if (error) return <div className="dash-alert dash-alert--error">{error}</div>
  if (!data) return null

  const stats = [
    { label: 'Total Orders', value: data.totalOrders },
    { label: 'Orders Today', value: data.todayOrders },
    { label: 'Total Revenue', value: formatMoney(data.totalRevenue) },
    { label: 'Revenue Today', value: formatMoney(data.todayRevenue) },
  ]

  return (
    <div className="dash-grid">
      {stats.map((stat) => (
        <div key={stat.label} className="dash-stat-card">
          <span>{stat.label}</span>
          <strong>{stat.value}</strong>
        </div>
      ))}

      <div className="dash-panel dash-panel--wide">
        <h2>Payment Mix</h2>
        <div className="dash-chip-row">
          {Object.entries(data.paymentBreakdown || {}).map(([method, count]) => (
            <div key={method} className="dash-chip">
              <span>{paymentLabel(method)}</span>
              <strong>{count}</strong>
            </div>
          ))}
          {Object.keys(data.paymentBreakdown || {}).length === 0 && (
            <p className="dash-empty">No transactions yet.</p>
          )}
        </div>
      </div>

      <div className="dash-panel dash-panel--wide">
        <h2>Recent Transactions</h2>
        {data.recentTransactions?.length ? (
          <div className="dash-table-wrap">
            <table className="dash-table">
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
                {data.recentTransactions.map((tx) => (
                  <tr key={tx.id}>
                    <td>{tx.shopifyOrderName}</td>
                    <td>{tx.customerEmail || tx.customerPhone || '—'}</td>
                    <td>{paymentLabel(tx.paymentMethod)}</td>
                    <td>{formatMoney(tx.amountPaise)}</td>
                    <td>{formatDate(tx.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="dash-empty">Orders placed via Moon Checkout will appear here.</p>
        )}
      </div>
    </div>
  )
}
