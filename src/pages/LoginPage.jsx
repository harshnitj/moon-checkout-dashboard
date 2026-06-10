import React, { useState } from 'react'
import { IconMoon, IconOffer } from '../components/ui/Icons'
import Loader from '../components/ui/Loader'
import MoonLogo from '../components/ui/MoonLogo'

export default function LoginPage({ onLogin, loading, error }) {
  const [shop, setShop] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    onLogin(shop)
  }

  return (
    <div className="login-page">
      <section className="login-hero">
        <div className="login-hero__brand">
          <MoonLogo className="moon-logo--hero" />
        </div>

        <div>
          <h1>Run a high-converting checkout with Moon Checkout</h1>
          <p>
            Manage COD, online payments, partial COD offers, and checkout rules from one
            merchant console built for Indian D2C brands.
          </p>

          <div className="login-hero__features">
            <div className="login-hero__feature">
              <IconOffer size={22} />
              <div>
                <strong>Offers & discounts</strong>
                <span>Configure online and partial COD incentives in seconds.</span>
              </div>
            </div>
            <div className="login-hero__feature">
              <IconMoon size={22} />
              <div>
                <strong>Real-time control</strong>
                <span>Toggle payment methods, COD charges, and form fields instantly.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-card">
          <MoonLogo className="moon-logo--login-card" />
          <h2>Welcome back</h2>
          <p>Sign in with your Shopify store to open the merchant dashboard.</p>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-field">
              <label className="form-field__label" htmlFor="shop-domain">
                Shopify store
              </label>
              <input
                id="shop-domain"
                className="ui-input"
                placeholder="your-store.myshopify.com"
                value={shop}
                onChange={(e) => setShop(e.target.value)}
                required
              />
              <p className="form-field__hint">Use the store where Moon Checkout is installed.</p>
            </div>

            {error && <div className="ui-alert ui-alert--error">{error}</div>}

            <button type="submit" className="ui-btn ui-btn--primary ui-btn--with-loader" disabled={loading}>
              {loading && <Loader size="sm" />}
              {loading ? 'Signing in...' : 'Open Dashboard'}
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}
