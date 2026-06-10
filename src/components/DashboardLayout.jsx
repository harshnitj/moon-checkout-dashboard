import React, { useEffect, useState } from 'react'
import {
  IconBell,
  IconClose,
  IconExternal,
  IconLogout,
  IconMenu,
  IconFunnel,
  IconOverview,
  IconRto,
  IconSettings,
  IconStore,
  IconTransactions,
} from './ui/Icons'
import MoonLogo from './ui/MoonLogo'

const NAV_ITEMS = [
  { id: 'overview', label: 'Dashboard', Icon: IconOverview },
  { id: 'orders', label: 'Orders', Icon: IconTransactions },
  { id: 'funnel', label: 'Funnel', Icon: IconFunnel },
  { id: 'settings', label: 'Checkout Settings', Icon: IconSettings },
  { id: 'rto', label: 'RTO Engine', Icon: IconRto },
]

const PAGE_ICONS = {
  overview: IconOverview,
  funnel: IconFunnel,
  settings: IconSettings,
  rto: IconRto,
  orders: IconTransactions,
}

const PAGE_COPY = {
  overview: {
    title: 'Dashboard',
    subtitle: 'Track orders, revenue, and payment performance.',
  },
  funnel: {
    title: 'Conversion Funnel',
    subtitle: 'See checkout drop-offs and recover customers who entered their phone.',
  },
  settings: {
    title: 'Checkout Settings',
    subtitle: 'Payments, offers, COD rules, and form configuration.',
  },
  rto: {
    title: 'RTO Engine',
    subtitle: 'Block risky payment methods by pincode, phone, product, and custom rules.',
  },
  orders: {
    title: 'Orders',
    subtitle: 'Search orders and view product size, quantity, and cart details.',
  },
}

function shopLabel(shop, merchant) {
  return merchant?.shopName || shop?.replace('.myshopify.com', '') || 'Store'
}

function storefrontUrl(shop, merchant) {
  if (merchant?.primaryDomainUrl) return merchant.primaryDomainUrl
  if (merchant?.primaryDomain) return `https://${merchant.primaryDomain}`
  return shop ? `https://${shop}` : '#'
}

export default function DashboardLayout({ shop, merchant, page, onNavigate, onLogout, children }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const copy = PAGE_COPY[page] || PAGE_COPY.overview
  const PageIcon = PAGE_ICONS[page] || IconOverview

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  function navigate(id) {
    onNavigate(id)
    setMenuOpen(false)
  }

  const storeUrl = storefrontUrl(shop, merchant)
  const displayName = shopLabel(shop, merchant)

  return (
    <div className={`dash-shell ${menuOpen ? 'dash-shell--menu-open' : ''}`}>
      <button
        type="button"
        className="dash-overlay"
        aria-label="Close menu"
        onClick={() => setMenuOpen(false)}
      />

      <aside className="dash-sidebar">
        <div className="dash-sidebar__brand">
          <MoonLogo className="moon-logo--sidebar" />
          <div>
            <small>Merchant Console</small>
          </div>
          <button
            type="button"
            className="dash-sidebar__close"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          >
            <IconClose />
          </button>
        </div>

        <nav className="dash-nav" aria-label="Dashboard">
          {NAV_ITEMS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              className={`dash-nav__item ${page === id ? 'dash-nav__item--active' : ''}`}
              onClick={() => navigate(id)}
            >
              <Icon />
              {label}
            </button>
          ))}
        </nav>

        <div className="dash-sidebar__footer">
          <div className="credits-card">
            <div className="credits-card__store">
              {merchant?.shopLogoUrl ? (
                <img
                  src={merchant.shopLogoUrl}
                  alt={displayName}
                  className="credits-card__logo"
                />
              ) : null}
              <div>
                <span className="credits-card__label">Connected store</span>
                <strong className="credits-card__value">{displayName}</strong>
              </div>
            </div>
            <a
              href={storeUrl}
              target="_blank"
              rel="noreferrer"
              className="credits-card__action"
              aria-label="View store"
            >
              <IconExternal size={14} />
            </a>
          </div>

          <a href={storeUrl} target="_blank" rel="noreferrer" className="view-store-btn">
            <IconStore />
            View Store
          </a>

          <button type="button" className="ui-btn ui-btn--ghost ui-btn--block" onClick={onLogout}>
            <span className="inline-icon">
              <IconLogout />
              Log out
            </span>
          </button>
        </div>
      </aside>

      <main className="dash-main">
        <header className="dash-topbar">
          <div className="dash-topbar__left">
            <button
              type="button"
              className="icon-btn"
              aria-label="Open menu"
              onClick={() => setMenuOpen(true)}
            >
              <IconMenu />
            </button>
            <div className="dash-topbar__title">
              <span className="dash-topbar__page-icon" aria-hidden="true">
                <PageIcon size={18} />
              </span>
              <div>
                <h1>{copy.title}</h1>
                <p className="dash-topbar__subtitle--desktop">{copy.subtitle}</p>
              </div>
            </div>
          </div>

          <div className="dash-topbar__right">
            <span className="dash-topbar__badge dash-topbar__badge--desktop">Live</span>
            <button type="button" className="icon-btn" aria-label="Notifications">
              <IconBell />
            </button>
            <div className="store-chip">
              {merchant?.shopLogoUrl ? (
                <img src={merchant.shopLogoUrl} alt="" className="store-chip__logo" />
              ) : (
                <IconStore size={14} />
              )}
              <span>{displayName}</span>
            </div>
          </div>
        </header>

        <div className="dash-content">{children}</div>
      </main>
    </div>
  )
}
