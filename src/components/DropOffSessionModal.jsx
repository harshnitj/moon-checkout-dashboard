import React from 'react'
import Modal from './ui/Modal'
import CartItemsPanel from './CartItemsPanel'
import SessionProgressBar from './SessionProgressBar'
import { formatDate, formatMoney, paymentLabel } from '../utils/format'

function DetailRow({ label, value }) {
  if (!value) return null
  return (
    <div className="detail-grid__row">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function formatSessionId(sessionId) {
  if (!sessionId) return '—'
  if (sessionId.length <= 16) return sessionId
  return `${sessionId.slice(0, 8)}…${sessionId.slice(-6)}`
}

export default function DropOffSessionModal({ lead, stageLabels, open, onClose }) {
  if (!lead) return null

  const delivery = lead.delivery || {}
  const addressLines = [
    delivery.houseNumber,
    delivery.street,
    delivery.landmark,
    [delivery.city, delivery.state].filter(Boolean).join(', '),
    delivery.pincode,
  ].filter(Boolean)

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Session details"
      subtitle={lead.sessionId}
      size="lg"
    >
      <div className="dropoff-modal">
        <section className="dropoff-modal__section">
          <div className="dropoff-modal__section-head">
            <h4>Checkout progress</h4>
            <span className={`ui-badge ui-badge--${lead.funnelStage === 'abandoned' ? 'danger' : 'default'}`}>
              {stageLabels?.[lead.funnelStage] || lead.funnelStage}
            </span>
          </div>
          <SessionProgressBar lead={lead} />
          <div className="dropoff-modal__meta">
            <span>
              {lead.checkoutVariant === 'three-step' ? '3-step checkout' : 'Single page'}
              {' · Step '}
              {lead.lastStep || 1}
            </span>
            <span>Last active {formatDate(lead.lastActivityAt)}</span>
          </div>
        </section>

        <section className="dropoff-modal__section">
          <h4>Contact</h4>
          <div className="detail-grid">
            <DetailRow label="Session ID" value={lead.sessionId} />
            <DetailRow label="Phone" value={lead.customerPhone} />
            <DetailRow label="Email" value={lead.customerEmail} />
            <DetailRow label="Name" value={lead.customerName || delivery.name} />
            <DetailRow
              label="Payment method"
              value={lead.paymentMethodSelected ? paymentLabel(lead.paymentMethodSelected) : null}
            />
          </div>
        </section>

        <section className="dropoff-modal__section">
          <h4>Address captured</h4>
          {addressLines.length ? (
            <div className="detail-grid">
              <DetailRow label="House / flat" value={delivery.houseNumber} />
              <DetailRow label="Street" value={delivery.street} />
              <DetailRow label="Landmark" value={delivery.landmark} />
              <DetailRow label="City" value={delivery.city} />
              <DetailRow label="State" value={delivery.state} />
              <DetailRow label="Pincode" value={delivery.pincode} />
            </div>
          ) : (
            <p className="dropoff-modal__empty">No address details captured for this session.</p>
          )}
        </section>

        <section className="dropoff-modal__section">
          <div className="dropoff-modal__section-head">
            <h4>Cart ({lead.itemCount || 0} items)</h4>
            <strong>{formatMoney(lead.cartValuePaise)}</strong>
          </div>
          <CartItemsPanel cartSnapshot={lead.cartSnapshot} />
        </section>
      </div>
    </Modal>
  )
}

export { formatSessionId }
