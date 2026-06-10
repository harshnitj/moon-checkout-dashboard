import React, { useEffect, useState } from 'react'
import { fetchSettings, updateSettings } from '../services/api'
import Toggle from '../components/ui/Toggle'
import Loader from '../components/ui/Loader'
import {
  DEFAULT_RTO_SETTINGS,
  RTO_MITIGATIONS,
  RTO_PAYMENT_BLOCKS,
  listToTextarea,
  textareaToList,
  createRtoRule,
} from '../constants/rtoSettings'

function Field({ label, hint, children }) {
  return (
    <div className="form-field">
      <label className="form-field__label">{label}</label>
      {children}
      {hint && <p className="form-field__hint">{hint}</p>}
    </div>
  )
}

function RtoMitigationCard({ config, settings, updateField }) {
  return (
    <div className="rule-card rto-mitigation-card">
      <div className="rto-mitigation-card__header">
        <h4>{config.title}</h4>
        <Toggle
          label={`Enable ${config.title.toLowerCase()}`}
          checked={!!settings[config.enabledKey]}
          onChange={(value) => updateField(config.enabledKey, value)}
        />
      </div>
      <Field label="List" hint={config.hint}>
        <textarea
          className="ui-input ui-textarea"
          rows={4}
          value={listToTextarea(settings[config.listKey])}
          onChange={(e) => updateField(config.listKey, textareaToList(e.target.value))}
          placeholder={config.placeholder}
          spellCheck={false}
        />
      </Field>
      <div className="rto-payment-blocks">
        {config.blocks.map((block) => (
          <label key={block.key} className="rto-payment-blocks__item">
            <input
              type="checkbox"
              checked={!!settings[block.key]}
              onChange={(e) => updateField(block.key, e.target.checked)}
            />
            <span>{block.label}</span>
          </label>
        ))}
      </div>
    </div>
  )
}

export default function RtoEnginePage() {
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchSettings()
      .then((data) => setSettings({
        ...DEFAULT_RTO_SETTINGS,
        ...data.settings,
        rtoRules: data.settings.rtoRules || [],
        razorpayKeySecret: '',
        metaCapiAccessToken: '',
        googleApiSecret: '',
      }))
      .catch((err) => setError(err?.response?.data?.error || 'Failed to load RTO settings.'))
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
      setSettings({
        ...DEFAULT_RTO_SETTINGS,
        ...data.settings,
        rtoRules: data.settings.rtoRules || [],
        razorpayKeySecret: '',
        metaCapiAccessToken: '',
        googleApiSecret: '',
      })
      setMessage('RTO settings saved. Changes apply to new checkouts immediately.')
    } catch (err) {
      const details = err?.response?.data?.details
      setError(
        details
          ? `${err?.response?.data?.error || 'Failed to save RTO settings.'} ${details}`
          : err?.response?.data?.error || 'Failed to save RTO settings.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="panel">
        <Loader layout="panel" label="Loading RTO Engine..." />
      </div>
    )
  }
  if (!settings) return <div className="ui-alert ui-alert--error">{error}</div>

  return (
    <form className="settings-layout settings-layout--single" onSubmit={handleSave}>
      <div className="settings-panel">
        {message && <div className="ui-alert ui-alert--success">{message}</div>}
        {error && <div className="ui-alert ui-alert--error">{error}</div>}

        <section className="panel settings-section">
          <h3>RTO Engine</h3>
          <p>
            Reduce Return-to-Origin (RTO) by blocking risky payment methods based on pincode,
            phone, products, collections, state, and custom rules.
          </p>
          <Toggle
            label="Enable RTO Engine"
            checked={settings.rtoEngineEnabled}
            onChange={(value) => updateField('rtoEngineEnabled', value)}
          />
          <Field label="Default block message" hint="Shown to customers when a payment method is blocked">
            <input
              className="ui-input"
              value={settings.rtoDefaultBlockMessage || ''}
              onChange={(e) => updateField('rtoDefaultBlockMessage', e.target.value)}
            />
          </Field>
        </section>

        <section className="panel settings-section">
          <h3>Mitigation techniques</h3>
          <p>Quick blocks you can turn on individually. Combine multiple techniques for stronger RTO control.</p>
          {RTO_MITIGATIONS.map((config) => (
            <RtoMitigationCard
              key={config.enabledKey}
              config={config}
              settings={settings}
              updateField={updateField}
            />
          ))}
          {settings.rtoMitigationCollectionEnabled && settings.rtoCollectionProductIds?.length > 0 && (
            <div className="ui-alert ui-alert--success">
              {settings.rtoCollectionProductIds.length} product(s) resolved from collections.
            </div>
          )}
        </section>

        <section className="panel settings-section">
          <h3>Advanced rules</h3>
          <p>
            Combine multiple conditions (pincode + cart value + product, etc.) and choose which
            payment methods to block. Use &quot;Block entire checkout&quot; for hard stops.
          </p>

          {(settings.rtoRules || []).map((rule, index) => (
            <div key={rule.id || index} className="rule-card rto-rule-card">
              <div className="settings-grid">
                <Field label="Rule name">
                  <input
                    className="ui-input"
                    value={rule.name || ''}
                    onChange={(e) => {
                      const rules = [...(settings.rtoRules || [])]
                      rules[index] = { ...rules[index], name: e.target.value }
                      updateField('rtoRules', rules)
                    }}
                  />
                </Field>
                <Field label="Match mode" hint="Any = one condition matches. All = every condition must match.">
                  <select
                    className="ui-select"
                    value={rule.matchMode || 'any'}
                    onChange={(e) => {
                      const rules = [...(settings.rtoRules || [])]
                      rules[index] = { ...rules[index], matchMode: e.target.value }
                      updateField('rtoRules', rules)
                    }}
                  >
                    <option value="any">Match any condition</option>
                    <option value="all">Match all conditions</option>
                  </select>
                </Field>
                <Toggle
                  label="Rule enabled"
                  checked={rule.enabled !== false}
                  onChange={(value) => {
                    const rules = [...(settings.rtoRules || [])]
                    rules[index] = { ...rules[index], enabled: value }
                    updateField('rtoRules', rules)
                  }}
                />
              </div>

              <div className="settings-grid">
                <Field label="Pincodes" hint="One per line">
                  <textarea
                    className="ui-input ui-textarea"
                    rows={3}
                    value={listToTextarea(rule.pincodes)}
                    onChange={(e) => {
                      const rules = [...(settings.rtoRules || [])]
                      rules[index] = { ...rules[index], pincodes: textareaToList(e.target.value) }
                      updateField('rtoRules', rules)
                    }}
                  />
                </Field>
                <Field label="Phone prefixes" hint="One per line">
                  <textarea
                    className="ui-input ui-textarea"
                    rows={3}
                    value={listToTextarea(rule.phonePrefixes)}
                    onChange={(e) => {
                      const rules = [...(settings.rtoRules || [])]
                      rules[index] = { ...rules[index], phonePrefixes: textareaToList(e.target.value) }
                      updateField('rtoRules', rules)
                    }}
                  />
                </Field>
                <Field label="Product IDs" hint="One per line">
                  <textarea
                    className="ui-input ui-textarea"
                    rows={3}
                    value={listToTextarea(rule.productIds)}
                    onChange={(e) => {
                      const rules = [...(settings.rtoRules || [])]
                      rules[index] = { ...rules[index], productIds: textareaToList(e.target.value) }
                      updateField('rtoRules', rules)
                    }}
                  />
                </Field>
                <Field label="Collection IDs" hint="Resolved to products on save">
                  <textarea
                    className="ui-input ui-textarea"
                    rows={3}
                    value={listToTextarea(rule.collectionIds)}
                    onChange={(e) => {
                      const rules = [...(settings.rtoRules || [])]
                      rules[index] = { ...rules[index], collectionIds: textareaToList(e.target.value) }
                      updateField('rtoRules', rules)
                    }}
                  />
                </Field>
                <Field label="States" hint="Lowercase state names, one per line">
                  <textarea
                    className="ui-input ui-textarea"
                    rows={3}
                    value={listToTextarea(rule.states)}
                    onChange={(e) => {
                      const rules = [...(settings.rtoRules || [])]
                      rules[index] = { ...rules[index], states: textareaToList(e.target.value) }
                      updateField('rtoRules', rules)
                    }}
                  />
                </Field>
                <Field label="Min cart (₹)" hint="Optional">
                  <input
                    className="ui-input"
                    type="number"
                    min="0"
                    value={rule.minCartPaise ? rule.minCartPaise / 100 : ''}
                    onChange={(e) => {
                      const rules = [...(settings.rtoRules || [])]
                      const val = Number(e.target.value)
                      rules[index] = {
                        ...rules[index],
                        minCartPaise: val > 0 ? val * 100 : null,
                      }
                      updateField('rtoRules', rules)
                    }}
                  />
                </Field>
                <Field label="Max cart (₹)" hint="Optional">
                  <input
                    className="ui-input"
                    type="number"
                    min="0"
                    value={rule.maxCartPaise ? rule.maxCartPaise / 100 : ''}
                    onChange={(e) => {
                      const rules = [...(settings.rtoRules || [])]
                      const val = Number(e.target.value)
                      rules[index] = {
                        ...rules[index],
                        maxCartPaise: val > 0 ? val * 100 : null,
                      }
                      updateField('rtoRules', rules)
                    }}
                  />
                </Field>
              </div>

              <div className="rto-payment-blocks">
                {RTO_PAYMENT_BLOCKS.map((block) => (
                  <label key={block.key} className="rto-payment-blocks__item">
                    <input
                      type="checkbox"
                      checked={block.key === 'blockCod' ? rule[block.key] !== false : !!rule[block.key]}
                      onChange={(e) => {
                        const rules = [...(settings.rtoRules || [])]
                        rules[index] = { ...rules[index], [block.key]: e.target.checked }
                        updateField('rtoRules', rules)
                      }}
                    />
                    <span>{block.label}</span>
                  </label>
                ))}
                <label className="rto-payment-blocks__item">
                  <input
                    type="checkbox"
                    checked={!!rule.blockCheckout}
                    onChange={(e) => {
                      const rules = [...(settings.rtoRules || [])]
                      rules[index] = { ...rules[index], blockCheckout: e.target.checked }
                      updateField('rtoRules', rules)
                    }}
                  />
                  <span>Block entire checkout</span>
                </label>
              </div>

              <Field label="Custom message" hint="Optional message for this rule">
                <input
                  className="ui-input"
                  value={rule.message || ''}
                  onChange={(e) => {
                    const rules = [...(settings.rtoRules || [])]
                    rules[index] = { ...rules[index], message: e.target.value }
                    updateField('rtoRules', rules)
                  }}
                />
              </Field>

              <button
                type="button"
                className="ui-btn ui-btn--danger"
                onClick={() => {
                  const rules = (settings.rtoRules || []).filter((_, i) => i !== index)
                  updateField('rtoRules', rules)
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
            onClick={() => updateField('rtoRules', [...(settings.rtoRules || []), createRtoRule()])}
          >
            + Add advanced rule
          </button>
        </section>

        <div className="settings-sticky-actions">
          <button type="submit" className="ui-btn ui-btn--primary ui-btn--with-loader" disabled={saving}>
            {saving && <Loader size="sm" />}
            {saving ? 'Saving...' : 'Save RTO settings'}
          </button>
        </div>
      </div>
    </form>
  )
}
