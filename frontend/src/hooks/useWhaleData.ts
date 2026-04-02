import { useEffect, useState } from 'react'
import { getTransactions } from '../api/client'
import { WhaleTransaction } from '../types/whale'

export function useWhaleData(limit = 50) {
  const [transactions, setTransactions] = useState<WhaleTransaction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true)
        const res = await getTransactions(limit)
        setTransactions(res.data)
      } catch (err) {
        console.error('Whale data fetch error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetch()
    const interval = setInterval(fetch, 30000)
    return () => clearInterval(interval)
  }, [limit])

  return { transactions, loading }
}
