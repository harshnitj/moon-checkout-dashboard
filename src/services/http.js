import axios from 'axios'

const BASE = import.meta.env.VITE_BACKEND_URL || ''

const http = axios.create({
  baseURL: `${BASE}/api/dashboard`,
})

export default http
