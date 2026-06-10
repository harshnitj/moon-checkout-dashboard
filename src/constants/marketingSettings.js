export const DEFAULT_MARKETING_SETTINGS = {
  metaAdsEnabled: false,
  metaPixelId: '',
  metaCapiEnabled: false,
  metaPixelEventInitiateCheckout: true,
  metaPixelEventAddPaymentInfo: true,
  metaPixelEventPurchase: true,
  metaCapiEventInitiateCheckout: true,
  metaCapiEventAddPaymentInfo: true,
  metaCapiEventPurchase: true,
  googleAdsEnabled: false,
  googleAdsId: '',
  googleAdsPurchaseLabel: '',
  googleAdsCheckoutLabel: '',
  googleCapiEnabled: false,
  googleMeasurementId: '',
  googlePixelEventInitiateCheckout: true,
  googlePixelEventAddPaymentInfo: true,
  googlePixelEventPurchase: true,
  googleCapiEventInitiateCheckout: true,
  googleCapiEventAddPaymentInfo: true,
  googleCapiEventPurchase: true,
}

export const META_EVENT_ROWS = [
  {
    label: 'Initiate Checkout',
    pixelKey: 'metaPixelEventInitiateCheckout',
    capiKey: 'metaCapiEventInitiateCheckout',
  },
  {
    label: 'Add Payment Info',
    pixelKey: 'metaPixelEventAddPaymentInfo',
    capiKey: 'metaCapiEventAddPaymentInfo',
  },
  {
    label: 'Purchase',
    pixelKey: 'metaPixelEventPurchase',
    capiKey: 'metaCapiEventPurchase',
  },
]

export const GOOGLE_EVENT_ROWS = [
  {
    label: 'Begin checkout',
    pixelKey: 'googlePixelEventInitiateCheckout',
    capiKey: 'googleCapiEventInitiateCheckout',
  },
  {
    label: 'Add payment info',
    pixelKey: 'googlePixelEventAddPaymentInfo',
    capiKey: 'googleCapiEventAddPaymentInfo',
  },
  {
    label: 'Purchase',
    pixelKey: 'googlePixelEventPurchase',
    capiKey: 'googleCapiEventPurchase',
  },
]
