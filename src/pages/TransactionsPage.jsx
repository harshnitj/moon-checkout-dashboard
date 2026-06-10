import React, { useEffect, useState } from 'react'
import { fetchTransactions } from '../services/api'
import { formatDate, formatMoney, paymentLabel } from '../utils/format'

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({ totalPages: 1 })

  useEffect(() => {
    setLoading(true)
    fetchTransactions({ page, search, paymentMethod: paymentMethod || undefined })
      .then((data) => {
        setTransactions(data.transactions)
        setPagination(data.pagination)
      })
      .catch((err) => setError(err?.response?.data?.error || 'Failed to load transactions.'))
      .finally(() => setLoading(false))
  }, [page, search, paymentMethod])

  return (
    <div className="dash-panel">
      <div className="dash-filters">
        <input
          className="dash-input"
          placeholder="Search order, email, phone..."
          value={search}
          onChange={(e) => {
            setPage(1)
            setSearch(e.target.value)
          }}
        />
        <select
          className="dash-input"
          value={paymentMethod}
          onChange={(e) => {
            setPage(1)
            setPaymentMethod(e.target.value)
          }}
        >
          <option value="">All payments</option>
          <option value="cod">COD</option>
          <option value="online">Online</option>
          <option value="advance">Partial COD</option>
        </select>
      </div>

      {error && <div className="dash-alert dash-alert--error">{error}</div>}

      {loading ? (
        <p>Loading transactions...</p>
      ) : transactions.length === 0 ? (
        <p className="dash-empty">No transactions found.</p>
      ) : (
        <div className="dash-table-wrap">
          <table className="dash-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Phone</th>
                <th>Payment</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id}>
                  <td>
                    <strong>{tx.shopifyOrderName}</strong>
                    <small>{tx.shopifyOrderId}</small>
                  </td>
                  <td>{tx.customerName || '—'}<br /><small>{tx.customerEmail}</small></td>
                  <td>{tx.customerPhone || '—'}</td>
                  <td>{paymentLabel(tx.paymentMethod)}</td>
                  <td>{formatMoney(tx.amountPaise)}</td>
                  <td><span className={`dash-status dash-status--${tx.status}`}>{tx.status}</span></td>
                  <td>{formatDate(tx.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="dash-pagination">
          <button type="button" className="dash-btn dash-btn--ghost" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </button>
          <span>Page {page} of {pagination.totalPages}</span>
          <button type="button" className="dash-btn dash-btn--ghost" disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </button>
        </div>
      )}
    </div>
  )
}
