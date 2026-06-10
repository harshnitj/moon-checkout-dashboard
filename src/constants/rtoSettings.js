export const DEFAULT_RTO_SETTINGS = {
  rtoEngineEnabled: false,
  rtoDefaultBlockMessage: 'This payment method is not available for your order.',
  rtoMitigationPincodeEnabled: false,
  rtoBlockedPincodes: [],
  rtoPincodeBlockCod: true,
  rtoPincodeBlockAdvance: true,
  rtoPincodeBlockOnline: false,
  rtoMitigationPhoneEnabled: false,
  rtoBlockedPhonePrefixes: [],
  rtoPhoneBlockCod: true,
  rtoPhoneBlockAdvance: false,
  rtoPhoneBlockOnline: false,
  rtoMitigationProductEnabled: false,
  rtoBlockedProductIds: [],
  rtoProductBlockCod: true,
  rtoProductBlockAdvance: true,
  rtoProductBlockOnline: false,
  rtoMitigationCollectionEnabled: false,
  rtoBlockedCollectionIds: [],
  rtoCollectionProductIds: [],
  rtoCollectionBlockCod: true,
  rtoCollectionBlockAdvance: true,
  rtoCollectionBlockOnline: false,
  rtoMitigationStateEnabled: false,
  rtoBlockedStates: [],
  rtoStateBlockCod: true,
  rtoStateBlockAdvance: false,
  rtoStateBlockOnline: false,
  rtoRules: [],
}

export const RTO_MITIGATIONS = [
  {
    enabledKey: 'rtoMitigationPincodeEnabled',
    listKey: 'rtoBlockedPincodes',
    title: 'Pincode blocking',
    hint: 'Block payment methods for high-RTO pincodes. One 6-digit pincode per line.',
    placeholder: '110001\n400001',
    blocks: [
      { key: 'rtoPincodeBlockCod', label: 'Block COD' },
      { key: 'rtoPincodeBlockAdvance', label: 'Block Partial COD' },
      { key: 'rtoPincodeBlockOnline', label: 'Block Online' },
    ],
  },
  {
    enabledKey: 'rtoMitigationPhoneEnabled',
    listKey: 'rtoBlockedPhonePrefixes',
    title: 'Phone prefix blocking',
    hint: 'Block payment methods when phone starts with these digits (e.g. 98, 99).',
    placeholder: '98\n99',
    blocks: [
      { key: 'rtoPhoneBlockCod', label: 'Block COD' },
      { key: 'rtoPhoneBlockAdvance', label: 'Block Partial COD' },
      { key: 'rtoPhoneBlockOnline', label: 'Block Online' },
    ],
  },
  {
    enabledKey: 'rtoMitigationProductEnabled',
    listKey: 'rtoBlockedProductIds',
    title: 'Product blocking',
    hint: 'Block payment methods when cart contains these Shopify product IDs.',
    placeholder: '1234567890\n9876543210',
    blocks: [
      { key: 'rtoProductBlockCod', label: 'Block COD' },
      { key: 'rtoProductBlockAdvance', label: 'Block Partial COD' },
      { key: 'rtoProductBlockOnline', label: 'Block Online' },
    ],
  },
  {
    enabledKey: 'rtoMitigationCollectionEnabled',
    listKey: 'rtoBlockedCollectionIds',
    title: 'Collection blocking',
    hint: 'Block payment methods when cart has products from these Shopify collection IDs. Products are resolved on save.',
    placeholder: '123456789\n987654321',
    blocks: [
      { key: 'rtoCollectionBlockCod', label: 'Block COD' },
      { key: 'rtoCollectionBlockAdvance', label: 'Block Partial COD' },
      { key: 'rtoCollectionBlockOnline', label: 'Block Online' },
    ],
  },
  {
    enabledKey: 'rtoMitigationStateEnabled',
    listKey: 'rtoBlockedStates',
    title: 'State blocking',
    hint: 'Block payment methods for delivery states (e.g. Jammu and Kashmir, Assam).',
    placeholder: 'jammu and kashmir\nassam',
    blocks: [
      { key: 'rtoStateBlockCod', label: 'Block COD' },
      { key: 'rtoStateBlockAdvance', label: 'Block Partial COD' },
      { key: 'rtoStateBlockOnline', label: 'Block Online' },
    ],
  },
]

export const RTO_PAYMENT_BLOCKS = [
  { key: 'blockCod', label: 'Block COD' },
  { key: 'blockAdvance', label: 'Block Partial COD' },
  { key: 'blockOnline', label: 'Block Online' },
]

export function listToTextarea(values) {
  if (!Array.isArray(values) || !values.length) return ''
  return values.join('\n')
}

export function textareaToList(value) {
  return String(value || '')
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean)
}

export function createRtoRule() {
  return {
    id: `rto-rule-${Date.now()}`,
    name: 'Custom rule',
    enabled: true,
    matchMode: 'any',
    pincodes: [],
    phonePrefixes: [],
    productIds: [],
    collectionIds: [],
    states: [],
    minCartPaise: null,
    maxCartPaise: null,
    blockCod: true,
    blockAdvance: false,
    blockOnline: false,
    blockCheckout: false,
    message: '',
  }
}
