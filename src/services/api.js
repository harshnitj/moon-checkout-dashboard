import http from './http'

const api = http

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`
  } else {
    delete api.defaults.headers.common.Authorization
  }
}

export async function login(shop) {
  const res = await api.post('/login', { shop })
  return res.data
}

export async function fetchMe() {
  const res = await api.get('/me')
  return res.data
}

export async function fetchOverview() {
  const res = await api.get('/overview')
  return res.data
}

export async function fetchSettings() {
  const res = await api.get('/settings')
  return res.data
}

export async function updateSettings(settings) {
  const res = await api.put('/settings', settings)
  return res.data
}

export async function fetchOrders(params = {}) {
  const res = await api.get('/orders', { params })
  return res.data
}

export async function fetchTransactions(params = {}) {
  return fetchOrders(params)
}

export async function fetchFunnel(params = {}) {
  const res = await api.get('/funnel', { params })
  return res.data
}
