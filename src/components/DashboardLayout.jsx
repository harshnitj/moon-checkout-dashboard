import React from 'react'

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: '📊' },
  { id: 'settings', label: 'Checkout Settings', icon: '⚙️' },
  { id: 'transactions', label: 'Transactions', icon: '💳' },
]

export default function DashboardLayout({ shop, page, onNavigate, onLogout, children }) {
  return (
    <div className="dash-shell">
      <aside className="dash-sidebar">
        <div className="dash-sidebar__brand">
          <span>🌙</span>
          <div>
            <strong>Moon Checkout</strong>
            <small>Merchant Panel</small>
          </div>
        </div>

        <nav className="dash-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`dash-nav__item ${page === item.id ? 'dash-nav__item--active' : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="dash-sidebar__footer">
          <div className="dash-shop-pill">{shop}</div>
          <button type="button" className="dash-btn dash-btn--ghost" onClick={onLogout}>
            Log out
          </button>
        </div>
      </aside>

      <main className="dash-main">
        <header className="dash-topbar">
          <div>
            <h1>{NAV_ITEMS.find((item) => item.id === page)?.label}</h1>
            <p>Manage checkout rules, offers, and orders for your store.</p>
          </div>
        </header>
        <div className="dash-content">{children}</div>
      </main>
    </div>
  )
}
