import React, { useState } from 'react'

export default function LoginPage({ onLogin, loading, error }) {
  const [shop, setShop] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    onLogin(shop)
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <span className="login-brand__icon">🌙</span>
          <h1>Moon Checkout</h1>
          <p>Merchant Dashboard</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <label className="dash-label">Shopify Store</label>
          <input
            className="dash-input"
            placeholder="your-store.myshopify.com"
            value={shop}
            onChange={(e) => setShop(e.target.value)}
            required
          />
          <p className="dash-hint">Use the store where Moon Checkout app is installed.</p>

          {error && <div className="dash-alert dash-alert--error">{error}</div>}

          <button type="submit" className="dash-btn dash-btn--primary" disabled={loading}>
            {loading ? 'Signing in...' : 'Open Dashboard'}
          </button>
        </form>
      </div>
    </div>
  )
}
