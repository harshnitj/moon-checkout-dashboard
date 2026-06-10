import React, { useEffect, useState } from 'react'
import { fetchSettings, updateSettings } from '../services/api'
import Toggle from '../components/ui/Toggle'
import Loader from '../components/ui/Loader'
import MoonLogo from '../components/ui/MoonLogo'
import ColorField from '../components/ui/ColorField'
import { DEFAULT_THEME_COLORS } from '../constants/themeColors'
import {
  DEFAULT_MARKETING_SETTINGS,
  META_EVENT_ROWS,
  GOOGLE_EVENT_ROWS,
} from '../constants/marketingSettings'
const TABS = [
  { id: 'general', label: 'General' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'payments', label: 'Payments & Offers' },
  { id: 'marketing', label: 'Marketing' },
  { id: 'form', label: 'Form & Validation' },
  { id: 'cod', label: 'COD Rules' },
]

const THEME_COLOR_FIELDS = [
  { key: 'colorPrimary', label: 'Primary / brand', hint: 'Buttons, links, and accents' },
  { key: 'colorPrimaryHover', label: 'Primary hover', hint: 'Button hover state' },
  { key: 'colorBackground', label: 'Page background', hint: 'Checkout page backdrop' },
  { key: 'colorSurface', label: 'Surface', hint: 'Cards, header, and form panels' },
  { key: 'colorText', label: 'Text', hint: 'Headings and primary copy' },
  { key: 'colorTextMuted', label: 'Muted text', hint: 'Labels, hints, and secondary text' },
]

function Field({ label, hint, children }) {
  return (
    <div className="form-field">
      <label className="form-field__label">{label}</label>
      {children}
      {hint && <p className="form-field__hint">{hint}</p>}
    </div>
  )
}

function MarketingEventTable({
  rows,
  settings,
  updateField,
  pixelDisabled,
  capiDisabled,
  serverColumnLabel = 'Server-side',
}) {
  return (
    <div className="marketing-events-table">
      <div className="marketing-events-table__head">
        <span>Event</span>
        <span>Client-side</span>
        <span>{serverColumnLabel}</span>
      </div>
      {rows.map((row) => (
        <div key={row.pixelKey} className="marketing-events-table__row">
          <span className="marketing-events-table__name">{row.label}</span>
          <label className="marketing-events-table__check">
            <input
              type="checkbox"
              checked={!!settings[row.pixelKey]}
              disabled={pixelDisabled}
              onChange={(e) => updateField(row.pixelKey, e.target.checked)}
            />
          </label>
          <label className="marketing-events-table__check">
            <input
              type="checkbox"
              checked={!!settings[row.capiKey]}
              disabled={capiDisabled}
              onChange={(e) => updateField(row.capiKey, e.target.checked)}
            />
          </label>
        </div>
      ))}
    </div>
  )
}

function MerchantInfoRow({ label, value, href }) {
  if (!value) return null

  return (
    <div className="merchant-info__row">
      <span className="merchant-info__label">{label}</span>
      {href ? (
        <a href={href} target="_blank" rel="noreferrer" className="merchant-info__value merchant-info__value--link">
          {value}
        </a>
      ) : (
        <span className="merchant-info__value">{value}</span>
      )}
    </div>
  )
}

export default function SettingsPage({ merchant, shop }) {
  const [tab, setTab] = useState('general')
  const [marketingTab, setMarketingTab] = useState('meta')
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchSettings()
      .then((data) => setSettings({
        ...data.settings,
        codChargeRules: data.settings.codChargeRules || [],
        razorpayKeySecret: '',
        metaCapiAccessToken: '',
        googleApiSecret: '',
      }))
      .catch((err) => setError(err?.response?.data?.error || 'Failed to load settings.'))
      .finally(() => setLoading(false))
  }, [])

  function updateField(key, value) {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  function resetThemeColors() {
    setSettings((prev) => ({ ...prev, ...DEFAULT_THEME_COLORS }))
  }

  function setEventGroup(rows, channel, value) {
    const updates = {}
    rows.forEach((row) => {
      updates[row[channel === 'pixel' ? 'pixelKey' : 'capiKey']] = value
    })
    setSettings((prev) => ({ ...prev, ...updates }))
  }

  function setAllEventGroup(rows, value) {
    const updates = {}
    rows.forEach((row) => {
      updates[row.pixelKey] = value
      updates[row.capiKey] = value
    })
    setSettings((prev) => ({ ...prev, ...updates }))
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')
    try {
      const data = await updateSettings(settings)
      setSettings({
        ...data.settings,
        razorpayKeySecret: '',
        metaCapiAccessToken: '',
        googleApiSecret: '',
      })
      setMessage('Settings saved. Changes apply to new checkouts immediately.')
    } catch (err) {
      const details = err?.response?.data?.details
      setError(
        details
          ? `${err?.response?.data?.error || 'Failed to save settings.'} ${details}`
          : err?.response?.data?.error || 'Failed to save settings.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="panel">
        <Loader layout="panel" label="Loading settings..." />
      </div>
    )
  }
  if (!settings) return <div className="ui-alert ui-alert--error">{error}</div>

  return (
    <form className="settings-layout" onSubmit={handleSave}>
      <nav className="settings-tabs" aria-label="Settings sections">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`settings-tab ${tab === item.id ? 'settings-tab--active' : ''}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="settings-panel">
        {message && <div className="ui-alert ui-alert--success">{message}</div>}
        {error && <div className="ui-alert ui-alert--error">{error}</div>}

        {tab === 'general' && (
          <>
            <section className="panel settings-section merchant-info">
              <h3>Merchant information</h3>
              <p>Saved automatically when the app is installed on your Shopify store.</p>
              <div className="merchant-info__card">
                {merchant?.shopLogoUrl ? (
                  <img
                    src={merchant.shopLogoUrl}
                    alt={merchant.shopName || 'Store logo'}
                    className="merchant-info__logo"
                  />
                ) : (
                  <div className="merchant-info__logo merchant-info__logo--placeholder">No logo</div>
                )}
                <div className="merchant-info__details">
                  <MerchantInfoRow label="Store name" value={merchant?.shopName} />
                  <MerchantInfoRow
                    label="Myshopify domain (staging)"
                    value={merchant?.myshopifyDomain || shop}
                    href={merchant?.myshopifyDomain || shop ? `https://${merchant?.myshopifyDomain || shop}` : null}
                  />
                  <MerchantInfoRow
                    label="Primary domain (production)"
                    value={merchant?.primaryDomain}
                    href={merchant?.primaryDomainUrl || (merchant?.primaryDomain ? `https://${merchant.primaryDomain}` : null)}
                  />
                  <MerchantInfoRow
                    label="Logo URL"
                    value={merchant?.shopLogoUrl}
                    href={merchant?.shopLogoUrl}
                  />
                </div>
              </div>
            </section>

            <section className="panel settings-section">
              <h3>Checkout status</h3>
              <p>Turn Moon Checkout on or off for your storefront.</p>
              <Toggle
                label="Enable Moon Checkout on storefront"
                checked={settings.checkoutEnabled}
                onChange={(v) => updateField('checkoutEnabled', v)}
              />
            </section>

            <section className="panel settings-section">
              <h3>Checkout layout</h3>
              <p>Choose which checkout experience goes live for customers.</p>
              <div className="settings-variant-options">
                <label className={`settings-variant-card${settings.checkoutVariant !== 'three-step' ? ' settings-variant-card--active' : ''}`}>
                  <input
                    type="radio"
                    name="checkoutVariant"
                    value="single-page"
                    checked={settings.checkoutVariant !== 'three-step'}
                    onChange={() => updateField('checkoutVariant', 'single-page')}
                  />
                  <span className="settings-variant-card__title">Single page</span>
                  <span className="settings-variant-card__desc">
                    Cart, contact, address, payment, and billing on one scrollable screen.
                  </span>
                </label>
                <label className={`settings-variant-card${settings.checkoutVariant === 'three-step' ? ' settings-variant-card--active' : ''}`}>
                  <input
                    type="radio"
                    name="checkoutVariant"
                    value="three-step"
                    checked={settings.checkoutVariant === 'three-step'}
                    onChange={() => updateField('checkoutVariant', 'three-step')}
                  />
                  <span className="settings-variant-card__title">Three step</span>
                  <span className="settings-variant-card__desc">
                    Step 1: Cart & contact · Step 2: Address · Step 3: Payment, coupons & billing.
                  </span>
                </label>
              </div>
            </section>
          </>
        )}

        {tab === 'appearance' && (
          <>
            <section className="panel settings-section">
              <h3>Checkout color palette</h3>
              <p>Customize checkout colors for your storefront. Changes apply to new checkout sessions after you save.</p>
              <div className="settings-theme-layout">
                <div className="settings-grid settings-grid--colors">
                  {THEME_COLOR_FIELDS.map((field) => (
                    <ColorField
                      key={field.key}
                      label={field.label}
                      hint={field.hint}
                      value={settings[field.key] || DEFAULT_THEME_COLORS[field.key]}
                      onChange={(value) => updateField(field.key, value)}
                    />
                  ))}
                </div>

                <div
                  className="theme-preview"
                  style={{
                    '--preview-bg': settings.colorBackground || DEFAULT_THEME_COLORS.colorBackground,
                    '--preview-surface': settings.colorSurface || DEFAULT_THEME_COLORS.colorSurface,
                    '--preview-text': settings.colorText || DEFAULT_THEME_COLORS.colorText,
                    '--preview-text-muted': settings.colorTextMuted || DEFAULT_THEME_COLORS.colorTextMuted,
                    '--preview-primary': settings.colorPrimary || DEFAULT_THEME_COLORS.colorPrimary,
                    '--preview-primary-hover': settings.colorPrimaryHover || DEFAULT_THEME_COLORS.colorPrimaryHover,
                  }}
                >
                  <p className="theme-preview__label">Live preview</p>
                  <div className="theme-preview__card">
                    <div className="theme-preview__header">
                      <MoonLogo className="moon-logo--preview theme-preview__logo" />
                      <span className="theme-preview__brand">Your Store</span>
                    </div>
                    <div className="theme-preview__body">
                      <p className="theme-preview__title">Contact details</p>
                      <div className="theme-preview__input" />
                      <button type="button" className="theme-preview__button">Continue</button>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="ui-btn ui-btn--secondary"
                style={{ marginTop: 16 }}
                onClick={resetThemeColors}
              >
                Reset to defaults
              </button>
            </section>
          </>
        )}

        {tab === 'payments' && (
          <>
            <section className="panel settings-section">
              <h3>Razorpay credentials</h3>
              <p>
                Add your Razorpay API keys for online and partial COD payments.
                Find them in Razorpay Dashboard → Account &amp; Settings → API Keys.
              </p>
              {settings.razorpayConfigured ? (
                <div className="ui-alert ui-alert--success" style={{ marginBottom: 16 }}>
                  Razorpay is connected for this store.
                </div>
              ) : (
                <div className="ui-alert ui-alert--warning" style={{ marginBottom: 16 }}>
                  Razorpay is not connected. Online and partial COD payments stay hidden until both keys are saved.
                </div>
              )}
              <div className="settings-grid">
                <Field label="Key ID" hint="Public key, e.g. rzp_test_... or rzp_live_...">
                  <input
                    className="ui-input"
                    value={settings.razorpayKeyId || ''}
                    onChange={(e) => updateField('razorpayKeyId', e.target.value)}
                    placeholder="rzp_test_xxxxxxxx"
                    autoComplete="off"
                    spellCheck={false}
                  />
                </Field>
                <Field
                  label="Key Secret"
                  hint={
                    settings.razorpayKeySecretSet
                      ? 'Leave blank to keep the existing secret.'
                      : 'Stored encrypted. It will not be shown again after saving.'
                  }
                >
                  <input
                    className="ui-input"
                    type="password"
                    value={settings.razorpayKeySecret || ''}
                    onChange={(e) => updateField('razorpayKeySecret', e.target.value)}
                    placeholder={settings.razorpayKeySecretSet ? '••••••••••••' : 'Enter Razorpay key secret'}
                    autoComplete="new-password"
                    spellCheck={false}
                  />
                </Field>
              </div>
            </section>

            <section className="panel settings-section">
              <h3>Payment methods</h3>
              <p>Choose which payment options customers see at checkout and whether to show payment toasts.</p>
              <div className="settings-grid--toggles">
                <div className="payment-option-settings">
                  <Toggle label="Cash on Delivery (COD)" checked={settings.codEnabled} onChange={(v) => updateField('codEnabled', v)} />
                  <Toggle
                    label="Show COD charge toast"
                    hint="2 second toast when a COD fee is added"
                    checked={settings.codToastEnabled !== false}
                    onChange={(v) => updateField('codToastEnabled', v)}
                  />
                </div>
                <div className="payment-option-settings">
                  <Toggle label="Pay Online" checked={settings.onlineEnabled} onChange={(v) => updateField('onlineEnabled', v)} />
                  <Toggle
                    label="Show discount toast"
                    hint="1 second toast when prepaid discount applies"
                    checked={settings.onlineToastEnabled !== false}
                    onChange={(v) => updateField('onlineToastEnabled', v)}
                  />
                </div>
                <div className="payment-option-settings">
                  <Toggle label="Partial COD" checked={settings.advanceEnabled} onChange={(v) => updateField('advanceEnabled', v)} />
                  <Toggle
                    label="Show discount toast"
                    hint="1 second toast when partial COD discount applies"
                    checked={settings.advanceToastEnabled !== false}
                    onChange={(v) => updateField('advanceToastEnabled', v)}
                  />
                </div>
              </div>
            </section>

            <section className="panel settings-section">
              <h3>Payment labels & offer badges</h3>
              <p>Customize how payment options appear to shoppers.</p>
              <div className="settings-grid">
                <Field label="COD label">
                  <input className="ui-input" value={settings.codLabel} onChange={(e) => updateField('codLabel', e.target.value)} />
                </Field>
                <Field label="Online payment label">
                  <input className="ui-input" value={settings.onlineLabel} onChange={(e) => updateField('onlineLabel', e.target.value)} />
                </Field>
                <Field label="Online offer badge">
                  <input className="ui-input" value={settings.onlineBadge} onChange={(e) => updateField('onlineBadge', e.target.value)} />
                </Field>
                <Field label="Partial COD label">
                  <input className="ui-input" value={settings.advanceLabel} onChange={(e) => updateField('advanceLabel', e.target.value)} />
                </Field>
                <Field label="Partial COD offer badge">
                  <input className="ui-input" value={settings.advanceBadge} onChange={(e) => updateField('advanceBadge', e.target.value)} />
                </Field>
              </div>
            </section>

            <section className="panel settings-section">
              <h3>Discount rules</h3>
              <p>Configure incentives for online and partial COD payments.</p>
              <div className="settings-grid">
                <Field label="Online discount %" hint="Percentage off for online payment">
                  <input className="ui-input" type="number" min="0" max="100" value={settings.onlineDiscountPercent} onChange={(e) => updateField('onlineDiscountPercent', Number(e.target.value))} />
                </Field>
                <Field label="Online max discount (₹)">
                  <input className="ui-input" type="number" min="0" value={settings.onlineDiscountMaxPaise / 100} onChange={(e) => updateField('onlineDiscountMaxPaise', Number(e.target.value) * 100)} />
                </Field>
                <Field label="Partial COD discount %" hint="Discount when customer chooses partial COD">
                  <input className="ui-input" type="number" min="0" max="100" value={settings.advanceDiscountPercent} onChange={(e) => updateField('advanceDiscountPercent', Number(e.target.value))} />
                </Field>
                <Field label="Partial COD max discount (₹)">
                  <input className="ui-input" type="number" min="0" value={settings.advanceDiscountMaxPaise / 100} onChange={(e) => updateField('advanceDiscountMaxPaise', Number(e.target.value) * 100)} />
                </Field>
                <Field label="Partial COD online amount (₹)" hint="Paid online now; balance collected as COD">
                  <input className="ui-input" type="number" min="1" value={settings.advanceAmountPaise / 100} onChange={(e) => updateField('advanceAmountPaise', Number(e.target.value) * 100)} />
                </Field>
              </div>
            </section>
          </>
        )}

        {tab === 'marketing' && (
          <>
            <nav className="marketing-subtabs" aria-label="Marketing platforms">
              <button
                type="button"
                className={`marketing-subtab${marketingTab === 'meta' ? ' marketing-subtab--active' : ''}`}
                onClick={() => setMarketingTab('meta')}
              >
                Meta
              </button>
              <button
                type="button"
                className={`marketing-subtab${marketingTab === 'google' ? ' marketing-subtab--active' : ''}`}
                onClick={() => setMarketingTab('google')}
              >
                Google
              </button>
            </nav>

            {marketingTab === 'meta' && (
              <section className="panel settings-section">
                <h3>Meta Ads tracking</h3>
                <p>Pixel runs client-side in the browser. CAPI sends events server-side from Moon Checkout.</p>

                <div className="settings-form-stack">
                  <div className="settings-form-step">
                    <span className="settings-form-step__label">1. Inputs</span>
                    <div className="settings-input-group">
                      <p className="settings-input-group__title">Client-side (Pixel)</p>
                      <Field label="Pixel ID" hint="Browser Meta Pixel. Also used as the dataset for server-side CAPI.">
                        <input
                          className="ui-input"
                          value={settings.metaPixelId || ''}
                          onChange={(e) => updateField('metaPixelId', e.target.value.replace(/\D/g, ''))}
                          placeholder="123456789012345"
                          spellCheck={false}
                        />
                      </Field>

                      <p className="settings-input-group__title">Server-side (CAPI)</p>
                      <Field
                        label="Conversions API access token"
                        hint={
                          settings.metaCapiAccessTokenSet
                            ? 'Leave blank to keep the existing server-side token.'
                            : 'Meta Events Manager → Settings → Conversions API'
                        }
                      >
                        <input
                          className="ui-input"
                          type="password"
                          value={settings.metaCapiAccessToken || ''}
                          onChange={(e) => updateField('metaCapiAccessToken', e.target.value)}
                          placeholder={settings.metaCapiAccessTokenSet ? '••••••••••••' : 'Enter server-side CAPI token'}
                          autoComplete="new-password"
                          spellCheck={false}
                        />
                      </Field>
                    </div>
                  </div>

                  <div className="settings-form-step">
                    <span className="settings-form-step__label">2. Client-side config (Pixel)</span>
                    <Toggle
                      label="Enable client-side Meta Pixel"
                      checked={settings.metaAdsEnabled}
                      onChange={(v) => updateField('metaAdsEnabled', v)}
                    />
                  </div>

                  <div className="settings-form-step">
                    <span className="settings-form-step__label">3. Server-side config (CAPI)</span>
                    <Toggle
                      label="Enable server-side Meta CAPI"
                      checked={settings.metaCapiEnabled}
                      onChange={(v) => updateField('metaCapiEnabled', v)}
                    />
                    {settings.metaCapiConfigured ? (
                      <div className="ui-alert ui-alert--success">Meta CAPI is connected.</div>
                    ) : null}
                  </div>

                  <div className="settings-form-step">
                    <span className="settings-form-step__label">4. All events</span>
                    <div className="marketing-events-actions">
                      <button
                        type="button"
                        className="ui-btn ui-btn--secondary ui-btn--sm"
                        onClick={() => setEventGroup(META_EVENT_ROWS, 'pixel', true)}
                      >
                        Enable all client-side
                      </button>
                      <button
                        type="button"
                        className="ui-btn ui-btn--secondary ui-btn--sm"
                        onClick={() => setEventGroup(META_EVENT_ROWS, 'capi', true)}
                      >
                        Enable all server-side
                      </button>
                      <button
                        type="button"
                        className="ui-btn ui-btn--secondary ui-btn--sm"
                        onClick={() => setAllEventGroup(META_EVENT_ROWS, true)}
                      >
                        Enable all
                      </button>
                    </div>
                    <MarketingEventTable
                      rows={META_EVENT_ROWS}
                      settings={settings}
                      updateField={updateField}
                      pixelDisabled={!settings.metaAdsEnabled}
                      capiDisabled={!settings.metaCapiEnabled}
                      serverColumnLabel="CAPI"
                    />
                  </div>
                </div>
              </section>
            )}

            {marketingTab === 'google' && (
              <section className="panel settings-section">
                <h3>Google Ads tracking</h3>
                <p>Google Tag runs client-side in the browser. MAPI sends events server-side via GA4 Measurement Protocol.</p>

                <div className="settings-form-stack">
                  <div className="settings-form-step">
                    <span className="settings-form-step__label">1. Inputs</span>
                    <div className="settings-input-group">
                      <p className="settings-input-group__title">Client-side (Google Tag)</p>
                      <Field label="Conversion ID" hint="Client-side Google Ads tag. Format: AW-123456789">
                        <input
                          className="ui-input"
                          value={settings.googleAdsId || ''}
                          onChange={(e) => updateField('googleAdsId', e.target.value.trim().toUpperCase())}
                          placeholder="AW-123456789"
                          spellCheck={false}
                        />
                      </Field>
                      <Field label="Purchase conversion label" hint="Client-side purchase conversion label">
                        <input
                          className="ui-input"
                          value={settings.googleAdsPurchaseLabel || ''}
                          onChange={(e) => updateField('googleAdsPurchaseLabel', e.target.value.trim())}
                          placeholder="AbCdEfGhIjKlMnOpQr"
                          spellCheck={false}
                        />
                      </Field>
                      <Field label="Checkout conversion label" hint="Optional client-side begin checkout label">
                        <input
                          className="ui-input"
                          value={settings.googleAdsCheckoutLabel || ''}
                          onChange={(e) => updateField('googleAdsCheckoutLabel', e.target.value.trim())}
                          placeholder="Optional checkout label"
                          spellCheck={false}
                        />
                      </Field>

                      <p className="settings-input-group__title">Server-side (MAPI)</p>
                      <Field label="GA4 Measurement ID" hint="Server-side MAPI via GA4 stream. Format: G-XXXXXXXXXX">
                        <input
                          className="ui-input"
                          value={settings.googleMeasurementId || ''}
                          onChange={(e) => updateField('googleMeasurementId', e.target.value.trim().toUpperCase())}
                          placeholder="G-XXXXXXXXXX"
                          spellCheck={false}
                        />
                      </Field>
                      <Field
                        label="MAPI API secret"
                        hint={
                          settings.googleApiSecretSet
                            ? 'Leave blank to keep the existing server-side MAPI secret.'
                            : 'GA4 Admin → Data Streams → Measurement Protocol API secrets'
                        }
                      >
                        <input
                          className="ui-input"
                          type="password"
                          value={settings.googleApiSecret || ''}
                          onChange={(e) => updateField('googleApiSecret', e.target.value)}
                          placeholder={settings.googleApiSecretSet ? '••••••••••••' : 'Enter server-side MAPI secret'}
                          autoComplete="new-password"
                          spellCheck={false}
                        />
                      </Field>
                    </div>
                  </div>

                  <div className="settings-form-step">
                    <span className="settings-form-step__label">2. Client-side config (Google Tag)</span>
                    <Toggle
                      label="Enable client-side Google Tag"
                      checked={settings.googleAdsEnabled}
                      onChange={(v) => updateField('googleAdsEnabled', v)}
                    />
                  </div>

                  <div className="settings-form-step">
                    <span className="settings-form-step__label">3. Server-side config (MAPI)</span>
                    <Toggle
                      label="Enable server-side Google MAPI"
                      checked={settings.googleCapiEnabled}
                      onChange={(v) => updateField('googleCapiEnabled', v)}
                    />
                    {settings.googleCapiConfigured ? (
                      <div className="ui-alert ui-alert--success">Google MAPI is connected.</div>
                    ) : null}
                  </div>

                  <div className="settings-form-step">
                    <span className="settings-form-step__label">4. All events</span>
                    <div className="marketing-events-actions">
                      <button
                        type="button"
                        className="ui-btn ui-btn--secondary ui-btn--sm"
                        onClick={() => setEventGroup(GOOGLE_EVENT_ROWS, 'pixel', true)}
                      >
                        Enable all client-side
                      </button>
                      <button
                        type="button"
                        className="ui-btn ui-btn--secondary ui-btn--sm"
                        onClick={() => setEventGroup(GOOGLE_EVENT_ROWS, 'capi', true)}
                      >
                        Enable all MAPI
                      </button>
                      <button
                        type="button"
                        className="ui-btn ui-btn--secondary ui-btn--sm"
                        onClick={() => setAllEventGroup(GOOGLE_EVENT_ROWS, true)}
                      >
                        Enable all
                      </button>
                    </div>
                    <MarketingEventTable
                      rows={GOOGLE_EVENT_ROWS}
                      settings={settings}
                      updateField={updateField}
                      pixelDisabled={!settings.googleAdsEnabled}
                      capiDisabled={!settings.googleCapiEnabled}
                      serverColumnLabel="MAPI"
                    />
                  </div>
                </div>
              </section>
            )}

            <section className="panel settings-section">
              <p className="settings-marketing-note">
                Client-side (Meta Pixel / Google Tag) runs in the customer browser. Meta uses server-side
                CAPI; Google uses server-side MAPI. Both send events from Moon servers with a shared event
                ID for deduplication. Events also forward to your Shopify storefront when tags exist there.
              </p>
              <button
                type="button"
                className="ui-btn ui-btn--secondary"
                onClick={() => setSettings((prev) => ({ ...prev, ...DEFAULT_MARKETING_SETTINGS }))}
              >
                Reset marketing settings
              </button>
            </section>
          </>
        )}

        {tab === 'form' && (
          <>
            <section className="panel settings-section">
              <h3>Contact & validation</h3>
              <p>Control email and phone validation on the checkout form.</p>
              <div className="settings-grid--toggles">
                <Toggle label="Show email field" checked={settings.emailEnabled} onChange={(v) => updateField('emailEnabled', v)} />
                <Toggle
                  label="Email is mandatory"
                  checked={settings.emailRequired}
                  onChange={(v) => updateField('emailRequired', v)}
                  disabled={!settings.emailEnabled}
                />
              </div>
              <div className="settings-grid" style={{ marginTop: 16 }}>
                <Field label="Name min characters">
                  <input className="ui-input" type="number" min="1" max="20" value={settings.nameMinLength} onChange={(e) => updateField('nameMinLength', Number(e.target.value))} />
                </Field>
                <Field label="Name max characters">
                  <input className="ui-input" type="number" min="5" max="100" value={settings.nameMaxLength} onChange={(e) => updateField('nameMaxLength', Number(e.target.value))} />
                </Field>
                <Field label="Phone digits" hint="Usually 10 for Indian mobile">
                  <input className="ui-input" type="number" min="10" max="15" value={settings.phoneLength} onChange={(e) => updateField('phoneLength', Number(e.target.value))} />
                </Field>
                <Field label="Valid starting digits" hint="e.g. 6789 for Indian numbers">
                  <input className="ui-input" value={settings.phoneStartDigits} onChange={(e) => updateField('phoneStartDigits', e.target.value.replace(/\D/g, ''))} />
                </Field>
              </div>
            </section>

            <section className="panel settings-section">
              <h3>Address fields</h3>
              <p>Configure delivery form fields shown during checkout.</p>
              <div className="settings-grid--toggles">
                <Toggle label="Show House / Flat No." checked={settings.houseNumberEnabled} onChange={(v) => updateField('houseNumberEnabled', v)} />
                <Toggle label="House / Flat No. required" checked={settings.houseNumberRequired} onChange={(v) => updateField('houseNumberRequired', v)} />
              </div>
              <div className="settings-grid" style={{ marginTop: 16 }}>
                <Field label="House label">
                  <input className="ui-input" value={settings.houseNumberLabel} onChange={(e) => updateField('houseNumberLabel', e.target.value)} />
                </Field>
                <Field label="House max characters">
                  <input className="ui-input" type="number" min="5" max="80" value={settings.houseNumberMaxLength} onChange={(e) => updateField('houseNumberMaxLength', Number(e.target.value))} />
                </Field>
                <Toggle label="Show Street / Area" checked={settings.streetEnabled} onChange={(v) => updateField('streetEnabled', v)} />
                <Toggle label="Street required" checked={settings.streetRequired} onChange={(v) => updateField('streetRequired', v)} />
                <Field label="Street label">
                  <input className="ui-input" value={settings.streetLabel} onChange={(e) => updateField('streetLabel', e.target.value)} />
                </Field>
                <Field label="Street max characters">
                  <input className="ui-input" type="number" min="20" max="200" value={settings.streetMaxLength} onChange={(e) => updateField('streetMaxLength', Number(e.target.value))} />
                </Field>
                <Toggle label="Show Nearest Landmark" checked={settings.landmarkEnabled} onChange={(v) => updateField('landmarkEnabled', v)} />
                <Toggle label="Landmark required" checked={settings.landmarkRequired} onChange={(v) => updateField('landmarkRequired', v)} />
                <Field label="Landmark label">
                  <input className="ui-input" value={settings.landmarkLabel} onChange={(e) => updateField('landmarkLabel', e.target.value)} />
                </Field>
                <Field label="Landmark max characters">
                  <input className="ui-input" type="number" min="10" max="200" value={settings.landmarkMaxLength} onChange={(e) => updateField('landmarkMaxLength', Number(e.target.value))} />
                </Field>
              </div>
            </section>
          </>
        )}

        {tab === 'cod' && (
          <>
            <section className="panel settings-section">
              <h3>COD cart limits</h3>
              <p>Show or hide COD based on cart value.</p>
              <div className="settings-grid">
                <Field label="Minimum cart for COD (₹)" hint="COD hidden below this cart value">
                  <input className="ui-input" type="number" min="0" value={settings.codMinCartPaise / 100} onChange={(e) => updateField('codMinCartPaise', Number(e.target.value) * 100)} />
                </Field>
                <Field label="Maximum cart for COD (₹)" hint="Leave 0 for no limit">
                  <input
                    className="ui-input"
                    type="number"
                    min="0"
                    value={settings.codMaxCartPaise ? settings.codMaxCartPaise / 100 : 0}
                    onChange={(e) => updateField('codMaxCartPaise', Number(e.target.value) > 0 ? Number(e.target.value) * 100 : null)}
                  />
                </Field>
              </div>
            </section>

            <section className="panel settings-section">
              <h3>COD charges</h3>
              <p>Add extra COD fees based on cart value for full and partial COD orders.</p>
              <Toggle
                label="Enable COD charges"
                checked={settings.codChargeEnabled}
                onChange={(v) => updateField('codChargeEnabled', v)}
              />

              {(settings.codChargeRules || []).map((rule, index) => (
                <div key={rule.id || index} className="rule-card">
                  <div className="settings-grid">
                    <Field label="When cart value is at least (₹)">
                      <input
                        className="ui-input"
                        type="number"
                        min="0"
                        value={(rule.minCartPaise || 0) / 100}
                        onChange={(e) => {
                          const rules = [...(settings.codChargeRules || [])]
                          rules[index] = { ...rules[index], minCartPaise: Number(e.target.value) * 100 }
                          updateField('codChargeRules', rules)
                        }}
                      />
                    </Field>
                    <Field label="And at most (₹)" hint="Leave 0 for no upper limit">
                      <input
                        className="ui-input"
                        type="number"
                        min="0"
                        value={rule.maxCartPaise ? rule.maxCartPaise / 100 : 0}
                        onChange={(e) => {
                          const rules = [...(settings.codChargeRules || [])]
                          const val = Number(e.target.value)
                          rules[index] = {
                            ...rules[index],
                            maxCartPaise: val > 0 ? val * 100 : null,
                          }
                          updateField('codChargeRules', rules)
                        }}
                      />
                    </Field>
                    <Field label="Then add COD charge (₹)">
                      <input
                        className="ui-input"
                        type="number"
                        min="0"
                        value={(rule.chargePaise || 0) / 100}
                        onChange={(e) => {
                          const rules = [...(settings.codChargeRules || [])]
                          rules[index] = { ...rules[index], chargePaise: Number(e.target.value) * 100 }
                          updateField('codChargeRules', rules)
                        }}
                      />
                    </Field>
                  </div>
                  <button
                    type="button"
                    className="ui-btn ui-btn--danger"
                    onClick={() => {
                      const rules = (settings.codChargeRules || []).filter((_, i) => i !== index)
                      updateField('codChargeRules', rules)
                    }}
                  >
                    Remove rule
                  </button>
                </div>
              ))}

              <button
                type="button"
                className="ui-btn ui-btn--secondary"
                style={{ marginTop: 12 }}
                onClick={() => {
                  const rules = [...(settings.codChargeRules || [])]
                  rules.push({
                    id: `rule-${Date.now()}`,
                    minCartPaise: 0,
                    maxCartPaise: null,
                    chargePaise: 4000,
                  })
                  updateField('codChargeRules', rules)
                }}
              >
                + Add COD charge rule
              </button>
            </section>
          </>
        )}

        <div className="settings-sticky-actions">
          <button type="submit" className="ui-btn ui-btn--primary ui-btn--with-loader" disabled={saving}>
            {saving && <Loader size="sm" />}
            {saving ? 'Saving...' : 'Save settings'}
          </button>
        </div>
      </div>
    </form>
  )
}
