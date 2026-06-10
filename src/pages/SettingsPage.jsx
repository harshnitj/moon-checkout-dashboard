import React, { useEffect, useState } from 'react'
import { fetchSettings, updateSettings } from '../services/api'

function Toggle({ checked, onChange, label, disabled = false }) {
  return (
    <label className={`dash-toggle ${disabled ? 'dash-toggle--disabled' : ''}`}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>{label}</span>
    </label>
  )
}

function Field({ label, hint, children }) {
  return (
    <div className="dash-field">
      <label className="dash-label">{label}</label>
      {children}
      {hint && <p className="dash-hint">{hint}</p>}
    </div>
  )
}

export default function SettingsPage() {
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
      }))
      .catch((err) => setError(err?.response?.data?.error || 'Failed to load settings.'))
      .finally(() => setLoading(false))
  }, [])

  function updateField(key, value) {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')
    try {
      const data = await updateSettings(settings)
      setSettings(data.settings)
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

  if (loading) return <div className="dash-panel">Loading settings...</div>
  if (!settings) return <div className="dash-alert dash-alert--error">{error}</div>

  return (
    <form className="dash-settings" onSubmit={handleSave}>
      {message && <div className="dash-alert dash-alert--success">{message}</div>}
      {error && <div className="dash-alert dash-alert--error">{error}</div>}

      <section className="dash-panel">
        <h2>Checkout Status</h2>
        <Toggle
          label="Enable Moon Checkout on storefront"
          checked={settings.checkoutEnabled}
          onChange={(v) => updateField('checkoutEnabled', v)}
        />
      </section>

      <section className="dash-panel">
        <h2>Payment Methods</h2>
        <div className="dash-toggle-grid">
          <Toggle label="Cash on Delivery (COD)" checked={settings.codEnabled} onChange={(v) => updateField('codEnabled', v)} />
          <Toggle label="Pay Online" checked={settings.onlineEnabled} onChange={(v) => updateField('onlineEnabled', v)} />
          <Toggle label="Partial COD" checked={settings.advanceEnabled} onChange={(v) => updateField('advanceEnabled', v)} />
        </div>
      </section>

      <section className="dash-panel">
        <h2>Payment Labels & Offers</h2>
        <div className="dash-form-grid">
          <Field label="COD Label">
            <input className="dash-input" value={settings.codLabel} onChange={(e) => updateField('codLabel', e.target.value)} />
          </Field>
          <Field label="Online Payment Label">
            <input className="dash-input" value={settings.onlineLabel} onChange={(e) => updateField('onlineLabel', e.target.value)} />
          </Field>
          <Field label="Online Offer Badge">
            <input className="dash-input" value={settings.onlineBadge} onChange={(e) => updateField('onlineBadge', e.target.value)} />
          </Field>
          <Field label="Partial COD Label">
            <input className="dash-input" value={settings.advanceLabel} onChange={(e) => updateField('advanceLabel', e.target.value)} />
          </Field>
          <Field label="Partial COD Offer Badge">
            <input className="dash-input" value={settings.advanceBadge} onChange={(e) => updateField('advanceBadge', e.target.value)} />
          </Field>
        </div>
      </section>

      <section className="dash-panel">
        <h2>Discount Rules</h2>
        <div className="dash-form-grid">
          <Field label="Online Discount %" hint="Percentage off for online payment">
            <input className="dash-input" type="number" min="0" max="100" value={settings.onlineDiscountPercent} onChange={(e) => updateField('onlineDiscountPercent', Number(e.target.value))} />
          </Field>
          <Field label="Online Max Discount (₹)">
            <input className="dash-input" type="number" min="0" value={settings.onlineDiscountMaxPaise / 100} onChange={(e) => updateField('onlineDiscountMaxPaise', Number(e.target.value) * 100)} />
          </Field>
          <Field label="Partial COD Discount %" hint="Discount when customer chooses partial COD">
            <input className="dash-input" type="number" min="0" max="100" value={settings.advanceDiscountPercent} onChange={(e) => updateField('advanceDiscountPercent', Number(e.target.value))} />
          </Field>
          <Field label="Partial COD Max Discount (₹)">
            <input className="dash-input" type="number" min="0" value={settings.advanceDiscountMaxPaise / 100} onChange={(e) => updateField('advanceDiscountMaxPaise', Number(e.target.value) * 100)} />
          </Field>
          <Field label="Partial COD Online Amount (₹)" hint="Amount paid online now; balance is collected as COD on delivery">
            <input className="dash-input" type="number" min="1" value={settings.advanceAmountPaise / 100} onChange={(e) => updateField('advanceAmountPaise', Number(e.target.value) * 100)} />
          </Field>
        </div>
      </section>

      <section className="dash-panel">
        <h2>Contact & Validation</h2>
        <div className="dash-form-grid">
          <Toggle
            label="Show email field"
            checked={settings.emailEnabled}
            onChange={(v) => updateField('emailEnabled', v)}
          />
          <Toggle
            label="Email is mandatory"
            checked={settings.emailRequired}
            onChange={(v) => updateField('emailRequired', v)}
            disabled={!settings.emailEnabled}
          />
          <Field label="Name min characters">
            <input className="dash-input" type="number" min="1" max="20" value={settings.nameMinLength} onChange={(e) => updateField('nameMinLength', Number(e.target.value))} />
          </Field>
          <Field label="Name max characters">
            <input className="dash-input" type="number" min="5" max="100" value={settings.nameMaxLength} onChange={(e) => updateField('nameMaxLength', Number(e.target.value))} />
          </Field>
          <Field label="Phone digits" hint="Usually 10 for Indian mobile">
            <input className="dash-input" type="number" min="10" max="15" value={settings.phoneLength} onChange={(e) => updateField('phoneLength', Number(e.target.value))} />
          </Field>
          <Field label="Valid starting digits" hint="e.g. 6789 for Indian numbers">
            <input className="dash-input" value={settings.phoneStartDigits} onChange={(e) => updateField('phoneStartDigits', e.target.value.replace(/\D/g, ''))} />
          </Field>
        </div>
      </section>

      <section className="dash-panel">
        <h2>Address Fields</h2>
        <div className="dash-form-grid">
          <Toggle label="Show House / Flat No." checked={settings.houseNumberEnabled} onChange={(v) => updateField('houseNumberEnabled', v)} />
          <Toggle label="House / Flat No. required" checked={settings.houseNumberRequired} onChange={(v) => updateField('houseNumberRequired', v)} />
          <Field label="House label">
            <input className="dash-input" value={settings.houseNumberLabel} onChange={(e) => updateField('houseNumberLabel', e.target.value)} />
          </Field>
          <Field label="House max characters">
            <input className="dash-input" type="number" min="5" max="80" value={settings.houseNumberMaxLength} onChange={(e) => updateField('houseNumberMaxLength', Number(e.target.value))} />
          </Field>

          <Toggle label="Show Street / Area" checked={settings.streetEnabled} onChange={(v) => updateField('streetEnabled', v)} />
          <Toggle label="Street required" checked={settings.streetRequired} onChange={(v) => updateField('streetRequired', v)} />
          <Field label="Street label">
            <input className="dash-input" value={settings.streetLabel} onChange={(e) => updateField('streetLabel', e.target.value)} />
          </Field>
          <Field label="Street max characters">
            <input className="dash-input" type="number" min="20" max="200" value={settings.streetMaxLength} onChange={(e) => updateField('streetMaxLength', Number(e.target.value))} />
          </Field>

          <Toggle label="Show Nearest Landmark" checked={settings.landmarkEnabled} onChange={(v) => updateField('landmarkEnabled', v)} />
          <Toggle label="Landmark required" checked={settings.landmarkRequired} onChange={(v) => updateField('landmarkRequired', v)} />
          <Field label="Landmark label">
            <input className="dash-input" value={settings.landmarkLabel} onChange={(e) => updateField('landmarkLabel', e.target.value)} />
          </Field>
          <Field label="Landmark max characters">
            <input className="dash-input" type="number" min="10" max="200" value={settings.landmarkMaxLength} onChange={(e) => updateField('landmarkMaxLength', Number(e.target.value))} />
          </Field>
        </div>
      </section>

      <section className="dash-panel">
        <h2>COD Rules</h2>
        <div className="dash-form-grid">
          <Field label="Minimum Cart for COD (₹)" hint="COD hidden below this cart value">
            <input className="dash-input" type="number" min="0" value={settings.codMinCartPaise / 100} onChange={(e) => updateField('codMinCartPaise', Number(e.target.value) * 100)} />
          </Field>
          <Field label="Maximum Cart for COD (₹)" hint="Leave 0 for no limit">
            <input
              className="dash-input"
              type="number"
              min="0"
              value={settings.codMaxCartPaise ? settings.codMaxCartPaise / 100 : 0}
              onChange={(e) => updateField('codMaxCartPaise', Number(e.target.value) > 0 ? Number(e.target.value) * 100 : null)}
            />
          </Field>
        </div>
      </section>

      <section className="dash-panel">
        <h2>COD Charges</h2>
        <Toggle
          label="Enable COD charges"
          checked={settings.codChargeEnabled}
          onChange={(v) => updateField('codChargeEnabled', v)}
        />
        <p className="dash-hint" style={{ marginTop: 10 }}>
          Add extra COD fees based on cart value. Applies to full COD and Partial COD orders.
        </p>

        {(settings.codChargeRules || []).map((rule, index) => (
          <div key={rule.id || index} className="dash-rule-card">
            <div className="dash-form-grid">
              <Field label="When cart value is at least (₹)">
                <input
                  className="dash-input"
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
                  className="dash-input"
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
                  className="dash-input"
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
              className="dash-btn dash-btn--ghost dash-btn--danger"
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
          className="dash-btn dash-btn--ghost"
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

      <div className="dash-actions">
        <button type="submit" className="dash-btn dash-btn--primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </form>
  )
}
