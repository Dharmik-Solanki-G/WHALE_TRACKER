import { create } from 'zustand'
import { Alert } from '../types/alert'
import { getAlerts } from '../api/client'

interface AlertState {
  alerts: Alert[]
  isLoading: boolean
  addAlert: (alert: Alert) => void
  fetchAlerts: () => Promise<void>
}

export const useAlertStore = create<AlertState>((set) => ({
  alerts: [],
  isLoading: false,

  addAlert: (alert) => {
    set((state) => ({
      alerts: [alert, ...state.alerts].slice(0, 100),
    }))
  },

  fetchAlerts: async () => {
    try {
      set({ isLoading: true })
      const res = await getAlerts(100)
      set({ alerts: res.data, isLoading: false })
    } catch (err) {
      console.error('Failed to fetch alerts:', err)
      set({ isLoading: false })
    }
  },
}))
