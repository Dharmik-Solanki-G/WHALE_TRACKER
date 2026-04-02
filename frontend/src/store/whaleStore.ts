import { create } from 'zustand'
import { WhaleTransaction, TopWhale } from '../types/whale'
import { getTransactions, getTopWhales } from '../api/client'

interface WhaleState {
  transactions: WhaleTransaction[]
  topWhales: TopWhale[]
  isLoading: boolean
  addTransaction: (tx: any) => void
  fetchTransactions: () => Promise<void>
  fetchTopWhales: () => Promise<void>
}

export const useWhaleStore = create<WhaleState>((set, get) => ({
  transactions: [],
  topWhales: [],
  isLoading: false,

  addTransaction: (tx: any) => {
    set((state) => ({
      transactions: [tx, ...state.transactions].slice(0, 200),
    }))
  },

  fetchTransactions: async () => {
    try {
      set({ isLoading: true })
      const res = await getTransactions(50)
      set({ transactions: res.data, isLoading: false })
    } catch (err) {
      console.error('Failed to fetch transactions:', err)
      set({ isLoading: false })
    }
  },

  fetchTopWhales: async () => {
    try {
      const res = await getTopWhales()
      set({ topWhales: res.data })
    } catch (err) {
      console.error('Failed to fetch top whales:', err)
    }
  },
}))
