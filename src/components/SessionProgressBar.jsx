import React from 'react'

const STEPS = [
  { key: 'contact', label: 'Contact' },
  { key: 'address', label: 'Address' },
  { key: 'payment', label: 'Payment' },
]

function stageForProgress(lead = {}) {
  return lead.peakFunnelStage || lead.funnelStage
}

export function hasContactMilestone(lead = {}) {
  const stage = stageForProgress(lead)
  if (['contact_completed', 'address_completed', 'payment_viewed', 'completed'].includes(stage)) {
    return true
  }
  if (lead.checkoutVariant === 'three-step' && lead.lastStep >= 2) return true
  if (lead.customerPhone && (lead.customerEmail || lead.customerName)) return true
  return false
}

export function hasAddressMilestone(lead = {}) {
  const stage = stageForProgress(lead)
  if (['address_completed', 'payment_viewed', 'completed'].includes(stage)) {
    return true
  }
  if (lead.checkoutVariant === 'three-step' && lead.lastStep >= 3) return true
  const delivery = lead.delivery || {}
  if (delivery.pincode || (delivery.city && delivery.state)) return true
  if (delivery.street || delivery.houseNumber) return true
  return false
}

export function hasPaymentReached(lead = {}) {
  const stage = stageForProgress(lead)
  if (stage === 'completed') return true
  if (stage === 'payment_viewed' || stage === 'completed') return true
  if (lead.paymentReached) return true
  if (lead.checkoutVariant === 'three-step') return lead.lastStep >= 3
  return false
}

export function resolveMilestoneStates(lead = {}) {
  const contactDone = hasContactMilestone(lead)
  const addressDone = hasAddressMilestone(lead)
  const paymentReached = hasPaymentReached(lead)
  const converted = stageForProgress(lead) === 'completed'
  const abandoned = lead.funnelStage === 'abandoned' || !!lead.abandonedAt

  return STEPS.map((step, index) => {
    if (index === 0) return contactDone ? 'done' : 'pending'
    if (index === 1) return addressDone ? 'done' : 'pending'
    if (converted) return 'done'
    if (abandoned && paymentReached) return 'abandoned'
    return 'pending'
  })
}

export function resolveProgressLabel(lead = {}) {
  const states = resolveMilestoneStates(lead)
  if (lead.funnelStage === 'completed') return 'Order completed'
  if (states[2] === 'abandoned') return 'Abandoned at payment'
  if (states[1] === 'done' && states[2] === 'pending') return 'Left at payment step'
  if (states[0] === 'done' && states[1] === 'pending') return 'Left at address step'
  if (states[0] === 'done') return 'Contact done'
  return 'Checkout opened'
}

export default function SessionProgressBar({ lead, compact = false }) {
  const states = resolveMilestoneStates(lead)

  return (
    <div className={`session-progress ${compact ? 'session-progress--compact' : ''}`} aria-label="Checkout progress">
      <div className="session-progress__track">
        {STEPS.map((step, index) => (
          <div
            key={step.key}
            className={`session-progress__segment session-progress__segment--${states[index]}`}
            title={step.label}
          >
            <span className="session-progress__dot" />
            {!compact && <span className="session-progress__label">{step.label}</span>}
          </div>
        ))}
      </div>
      {!compact && (
        <span className="session-progress__status">{resolveProgressLabel(lead)}</span>
      )}
    </div>
  )
}
