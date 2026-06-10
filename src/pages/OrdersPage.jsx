import React, { useEffect, useState } from 'react'
import { fetchOrders } from '../services/api'
import { formatDate, formatMoney, paymentLabel } from '../utils/format'
import { IconSearch } from '../components/ui/Icons'
import Loader from '../components/ui/Loader'
import CartItemsPanel from '../components/CartItemsPanel'

function PaymentBadge({ method }) {
  const tone = method === 'cod' ? 'cod' : method === 'online' ? 'online' : 'advance'
  return <span className={`ui-badge ui-badge--${tone}`}>{paymentLabel(method)}</span>
}

function StatusBadge({ status }) {
  const tone = status === 'paid' || status === 'completed' ? 'paid' : status === 'pending' ? 'pending' : 'default'
  return <span className={`ui-badge ui-badge--${tone}`}>{status}</span>
}

function OrderCard({ order, expanded, onToggle }) {
  return (
    <article className={`mobile-tx-card order-row-card ${expanded ? 'order-row-card--expanded' : ''}`}>
      <button type="button" className="order-row-card__toggle" onClick={onToggle}>
        <div className="mobile-tx-card__top">
          <div>
            <span className="order-pill">{order.shopifyOrderName}</span>
            <small className="mobile-tx-card__id">{order.shopifyOrderId}</small>
          </div>
          <StatusBadge status={order.status} />
        </div>
        <div className="mobile-tx-card__row">
          <span>Customer</span>
          <strong>{order.customerName || '—'}</strong>
        </div>
        <div className="mobile-tx-card__row">
          <span>Email / Phone</span>
          <strong>{order.customerEmail || order.customerPhone || '—'}</strong>
        </div>
        <div className="mobile-tx-card__row">
          <span>Payment</span>
          <PaymentBadge method={order.paymentMethod} />
        </div>
        <div className="mobile-tx-card__row">
          <span>Amount</span>
          <strong>{formatMoney(order.amountPaise)}</strong>
        </div>
        <div className="mobile-tx-card__row">
          <span>Date</span>
          <strong>{formatDate(order.createdAt)}</strong>
        </div>
        <span className="order-row-card__hint">{expanded ? 'Hide items' : 'View items'}</span>
      </button>
      {expanded && (
        <div className="order-row-card__details">
          <CartItemsPanel cartSnapshot={order.cartSnapshot} />
        </div>
      )}
    </article>
  )
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 })
  const [expandedId, setExpandedId] = useState(null)

  useEffect(() => {
    setLoading(true)
    fetchOrders({ page, search, paymentMethod: paymentMethod || undefined })
      .then((data) => {
        setOrders(data.orders || data.transactions || [])
        setPagination(data.pagination)
      })
      .catch((err) => setError(err?.response?.data?.error || 'Failed to load orders.'))
      .finally(() => setLoading(false))
  }, [page, search, paymentMethod])

  function toggleExpanded(id) {
    setExpandedId((current) => (current === id ? null : id))
  }

  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <h2>All orders</h2>
          <p>{pagination.total || 0} orders found · click a row to view products</p>
        </div>
      </div>

      <div className="filters-bar">
        <div className="search-field">
          <IconSearch />
          <input
            className="ui-input"
            placeholder="Search order, email, phone..."
            value={search}
            onChange={(e) => {
              setPage(1)
              setSearch(e.target.value)
            }}
          />
        </div>
        <select
          className="ui-select"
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

      {error && <div className="ui-alert ui-alert--error">{error}</div>}

      {loading ? (
        <Loader layout="section" label="Loading orders..." />
      ) : orders.length === 0 ? (
        <p className="ui-empty">No orders found.</p>
      ) : (
        <>
          <div className="table-wrap table-wrap--desktop">
            <table className="data-table data-table--orders">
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
                {orders.map((order) => {
                  const expanded = expandedId === order.id
                  return (
                    <React.Fragment key={order.id}>
                      <tr
                        className={`order-row ${expanded ? 'order-row--expanded' : ''}`}
                        onClick={() => toggleExpanded(order.id)}
                      >
                        <td>
                          <span className="order-pill">{order.shopifyOrderName}</span>
                          <small>{order.shopifyOrderId}</small>
                        </td>
                        <td>
                          {order.customerName || '—'}
                          <small>{order.customerEmail}</small>
                        </td>
                        <td>{order.customerPhone || '—'}</td>
                        <td><PaymentBadge method={order.paymentMethod} /></td>
                        <td><strong>{formatMoney(order.amountPaise)}</strong></td>
                        <td><StatusBadge status={order.status} /></td>
                        <td>{formatDate(order.createdAt)}</td>
                      </tr>
                      {expanded && (
                        <tr className="order-row__details">
                          <td colSpan={7}>
                            <CartItemsPanel cartSnapshot={order.cartSnapshot} />
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="mobile-card-list">
            {orders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                expanded={expandedId === order.id}
                onToggle={() => toggleExpanded(order.id)}
              />
            ))}
          </div>
        </>
      )}

      {pagination.totalPages > 1 && (
        <div className="ui-pagination">
          <button type="button" className="ui-btn ui-btn--secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </button>
          <span>Page {page} of {pagination.totalPages}</span>
          <button
            type="button"
            className="ui-btn ui-btn--secondary"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      )}
    </section>
  )
}
