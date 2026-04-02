import { useEffect, useState } from 'react'
import { getCurrentPrices, getPriceHistory } from '../api/client'

interface PriceData {
  ETH: number
  BTC: number
}

interface PricePoint {
  timestamp: number
  price: number
}

export function usePriceData() {
  const [prices, setPrices] = useState<PriceData>({ ETH: 0, BTC: 0 })
  const [priceHistory, setPriceHistory] = useState<PricePoint[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true)
        const [priceRes, historyRes] = await Promise.all([
          getCurrentPrices(),
          getPriceHistory('ethereum'),
        ])
        setPrices(priceRes.data)
        setPriceHistory(historyRes.data.prices || [])
      } catch (err) {
        console.error('Price data fetch error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetch()
    const interval = setInterval(fetch, 60000)
    return () => clearInterval(interval)
  }, [])

  return { prices, priceHistory, loading }
}
