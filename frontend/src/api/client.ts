import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: `${API_BASE}/api/v1`,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

// Whale endpoints
export const getTransactions = (limit = 50, offset = 0, minEth?: number) =>
  api.get('/whales/transactions', { params: { limit, offset, min_eth: minEth } })

export const getTopWhales = () => api.get('/whales/top')

export const getWalletHistory = (address: string, limit = 50) =>
  api.get(`/whales/${address}/history`, { params: { limit } })

export const getWalletProfile = (address: string) =>
  api.get(`/whales/${address}/profile`)

// Graph endpoints
export const getGraphTopology = () => api.get('/graph/topology')

export const getEgoNetwork = (address: string) =>
  api.get(`/graph/ego/${address}`)

// Price endpoints
export const getCurrentPrices = () => api.get('/prices/current')

export const getPriceHistory = (coin: string) =>
  api.get(`/prices/history/${coin}`)

// Alert endpoints
export const getAlerts = (limit = 100) =>
  api.get('/alerts', { params: { limit } })

// Watchlist endpoints
export const getWatchlist = () => api.get('/watchlist')

export const addToWatchlist = (address: string, label?: string) =>
  api.post(`/watchlist/${address}`, null, { params: { label } })

export const removeFromWatchlist = (address: string) =>
  api.delete(`/watchlist/${address}`)

// AI endpoints
export const analyzeWallet = (address: string) =>
  api.post(`/ai/analyze/${address}`)

export const getNarrative = (txHash: string) =>
  api.get(`/ai/narrative/${txHash}`)

export default api
