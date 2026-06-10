import React from 'react'
import { formatMoney } from '../utils/format'

function formatVariantLabel(variantTitle) {
  if (!variantTitle || variantTitle === 'Default Title') return null
  return variantTitle
}

export default function CartItemsPanel({ cartSnapshot, emptyLabel = 'No cart items saved for this record.' }) {
  const items = cartSnapshot?.items || []

  if (!items.length) {
    return <p className="cart-items-panel__empty">{emptyLabel}</p>
  }

  return (
    <div className="cart-items-panel">
      <div className="cart-items-panel__summary">
        <span>{cartSnapshot.itemCount || items.reduce((sum, item) => sum + (item.quantity || 0), 0)} items</span>
        <strong>{formatMoney(cartSnapshot.totalPrice || 0)}</strong>
      </div>
      <div className="cart-items-panel__list">
        {items.map((item, index) => {
          const variant = formatVariantLabel(item.variantTitle)
          return (
            <article key={`${item.variantId || item.productId || index}`} className="cart-items-panel__item">
              <div className="cart-items-panel__image-wrap">
                {item.image ? (
                  <img src={item.image} alt={item.title || 'Product'} className="cart-items-panel__image" />
                ) : (
                  <div className="cart-items-panel__image cart-items-panel__image--placeholder" />
                )}
              </div>
              <div className="cart-items-panel__content">
                <strong className="cart-items-panel__title">{item.title || 'Product'}</strong>
                <div className="cart-items-panel__meta">
                  {variant && <span>Size: {variant}</span>}
                  <span>Qty: {item.quantity || 1}</span>
                  {item.sku && <span>SKU: {item.sku}</span>}
                </div>
                <div className="cart-items-panel__price">
                  {formatMoney((item.price || 0) * (item.quantity || 1))}
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
