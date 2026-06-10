import React from 'react'

const APP_CLIENT_ID = '37e83fa76cacbeece84bcb7af9bde498'
const EXTENSION_HANDLE = 'moon-checkout-extension'

function themeEditorUrl(shop, params = '') {
  const base = `https://${shop}/admin/themes/current/editor`
  return params ? `${base}?${params}` : base
}

export default function SetupGuide({ shop, onNavigate, hasOrders = false }) {
  if (!shop) return null

  const appEmbedUrl = themeEditorUrl(
    shop,
    `context=apps&activateAppId=${APP_CLIENT_ID}/${EXTENSION_HANDLE}`,
  )
  const buyNowBlockUrl = themeEditorUrl(
    shop,
    `template=product&addAppBlockId=${APP_CLIENT_ID}/${EXTENSION_HANDLE}/moon_buy_now`,
  )

  const steps = [
    {
      id: 'embed',
      title: 'Enable Moon Checkout on your storefront',
      body: 'Turn on the app embed in your theme so buyers see the Moon checkout button on cart and drawer.',
      actionLabel: 'Open Theme Editor → App embeds',
      href: appEmbedUrl,
      external: true,
    },
    {
      id: 'buy-now',
      title: 'Add Buy Now on product pages (optional)',
      body: 'Add the Moon Buy Now block under Product information for one-click checkout from PDPs.',
      actionLabel: 'Add Buy Now block',
      href: buyNowBlockUrl,
      external: true,
    },
    {
      id: 'payments',
      title: 'Configure payment methods',
      body: 'Set up COD, online payments (Razorpay), discounts, and checkout form fields.',
      actionLabel: 'Open Checkout Settings',
      onClick: () => onNavigate?.('settings'),
    },
    {
      id: 'test',
      title: 'Run your first test checkout',
      body: hasOrders
        ? 'Your store has orders via Moon Checkout. Share the checkout link or test again from the storefront.'
        : 'Add a product to cart on your store, click the Moon checkout button, and complete a test order.',
      actionLabel: hasOrders ? 'View orders' : 'View storefront checklist',
      onClick: () => onNavigate?.(hasOrders ? 'orders' : 'overview'),
    },
  ]

  return (
    <section className="panel setup-guide">
      <div className="panel__header">
        <div>
          <h2>Get started with Moon Checkout</h2>
          <p>Complete these steps so your checkout is live on the storefront</p>
        </div>
      </div>

      <ol className="setup-guide__steps">
        {steps.map((step, index) => (
          <li key={step.id} className="setup-guide__step">
            <span className="setup-guide__index">{index + 1}</span>
            <div className="setup-guide__content">
              <strong>{step.title}</strong>
              <p>{step.body}</p>
              {step.href ? (
                <a
                  className="ui-btn ui-btn--secondary ui-btn--sm"
                  href={step.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {step.actionLabel}
                </a>
              ) : (
                <button
                  type="button"
                  className="ui-btn ui-btn--secondary ui-btn--sm"
                  onClick={step.onClick}
                >
                  {step.actionLabel}
                </button>
              )}
            </div>
          </li>
        ))}
      </ol>

      <div className="setup-guide__note">
        <strong>Theme Editor path:</strong>
        {' '}Online Store → Themes → Customize → App embeds → enable <em>Moon Checkout</em>
      </div>
    </section>
  )
}
