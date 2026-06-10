import React, { useEffect, useState } from 'react'
import { fetchMe, login, setAuthToken } from './services/api'
import LoginPage from './pages/LoginPage'
import DashboardLayout from './components/DashboardLayout'
import OverviewPage from './pages/OverviewPage'
import SettingsPage from './pages/SettingsPage'
import FunnelPage from './pages/FunnelPage'
import RtoEnginePage from './pages/RtoEnginePage'
import OrdersPage from './pages/OrdersPage'
import Loader from './components/ui/Loader'

const AUTH_KEY = 'moon_dashboard_auth'

function loadStoredAuth() {
  try {
    const raw = localStorage.getItem(AUTH_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function saveAuth(data) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(data))
}

function clearAuth() {
  localStorage.removeItem(AUTH_KEY)
}

export default function App() {
  const [auth, setAuth] = useState(loadStoredAuth)
  const [merchant, setMerchant] = useState(null)
  const [page, setPage] = useState('overview')
  const [loading, setLoading] = useState(!!loadStoredAuth())
  const [error, setError] = useState('')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const token = params.get('token')
    const shop = params.get('shop')

    if (token && shop) {
      const nextAuth = { token, shop }
      setAuthToken(token)
      setAuth(nextAuth)
      saveAuth(nextAuth)
      window.history.replaceState({}, '', window.location.pathname)
    }
  }, [])

  useEffect(() => {
    if (!auth?.token) {
      setLoading(false)
      return
    }

    setAuthToken(auth.token)
    setLoading(true)
    fetchMe()
      .then((data) => {
        setMerchant(data.merchant || null)
        setError('')
      })
      .catch(() => {
        clearAuth()
        setAuth(null)
        setMerchant(null)
        setError('Session expired. Please log in again.')
      })
      .finally(() => setLoading(false))
  }, [auth?.token])

  async function handleLogin(shop) {
    setError('')
    setLoading(true)
    try {
      const data = await login(shop)
      const nextAuth = { token: data.token, shop: data.shop }
      setAuthToken(data.token)
      setAuth(nextAuth)
      setMerchant(data.merchant || null)
      saveAuth(nextAuth)
    } catch (err) {
      setError(err?.response?.data?.error || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function handleLogout() {
    clearAuth()
    setAuthToken(null)
    setAuth(null)
    setMerchant(null)
    setPage('overview')
  }

  if (!auth) {
    return <LoginPage onLogin={handleLogin} loading={loading} error={error} />
  }

  if (loading) {
    return <Loader layout="full" size="lg" label="Loading dashboard..." />
  }

  return (
    <DashboardLayout
      shop={auth.shop}
      merchant={merchant}
      page={page}
      onNavigate={setPage}
      onLogout={handleLogout}
    >
      {page === 'overview' && <OverviewPage onNavigate={setPage} />}
      {page === 'funnel' && <FunnelPage />}
      {page === 'settings' && <SettingsPage merchant={merchant} shop={auth.shop} />}
      {page === 'rto' && <RtoEnginePage />}
      {page === 'orders' && <OrdersPage />}
    </DashboardLayout>
  )
}
