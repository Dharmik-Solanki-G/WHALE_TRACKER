export interface WhaleTransaction {
  id: number
  tx_hash: string
  from_address: string
  to_address: string
  value_eth: number
  value_usd: number | null
  token_symbol: string
  chain: string
  block_number: number | null
  tx_timestamp: number
  ai_narrative: string | null
  ai_signal: string | null
  ai_confidence: number | null
}

export interface Wallet {
  address: string
  label: string | null
  balance_eth: number
  balance_usd: number
  tx_count: number
  is_exchange: boolean
  is_whale: boolean
  is_watchlisted: boolean
  behavior_pattern: string | null
  last_active_timestamp: number | null
}

export interface TopWhale {
  address: string
  label: string | null
  balance_eth: number
  tx_count: number
  is_exchange: boolean
  last_active_timestamp: number | null
}
