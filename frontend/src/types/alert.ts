export interface Alert {
  id: string
  rule: string
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM'
  emoji: string
  tx_hash: string | null
  from_address: string | null
  to_address: string | null
  value_eth: number | null
  value_usd: number | null
  timestamp: number | null
  ai_signal: string | null
  ai_narrative: string | null
  ai_confidence: number | null
  message?: string
}

export interface WatchlistEntry {
  id: number
  address: string
  label: string | null
  notes: string | null
}
