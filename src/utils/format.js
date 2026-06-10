export function formatMoney(paise) {
  return '₹' + (Number(paise || 0) / 100).toLocaleString('en-IN')
}

export function formatDate(value) {
  return new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function paymentLabel(method) {
  if (method === 'cod') return 'COD'
  if (method === 'advance') return 'Partial COD'
  if (method === 'online') return 'Online'
  return method
}
