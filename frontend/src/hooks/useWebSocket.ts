import { useEffect, useRef, useCallback } from 'react'
import { useWhaleStore } from '../store/whaleStore'
import { useAlertStore } from '../store/alertStore'
import { useGraphStore } from '../store/graphStore'

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws/feed'

export function useWebSocket() {
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<number>()
  const { addTransaction, fetchTopWhales } = useWhaleStore()
  const { addAlert } = useAlertStore()
  const { addNode, addEdge } = useGraphStore()

  const connect = useCallback(() => {
    try {
      const ws = new WebSocket(WS_URL)
      wsRef.current = ws

      ws.onopen = () => {
        console.log('🐋 WebSocket connected to whale feed')
        clearTimeout(reconnectTimeoutRef.current)
      }

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data)

          switch (message.type) {
            case 'whale_transaction': {
              const tx = message.data
              addTransaction(tx)

              // Add nodes/edges for real-time graph updates
              if (tx.from_address) {
                addNode({
                  id: tx.from_address,
                  address: tx.from_address,
                  label: null,
                  balanceEth: tx.value_eth || 0,
                  txCount: 1,
                  isExchange: false,
                  isWhale: (tx.value_eth || 0) >= 1000,
                  isRecentlyActive: true,
                  lastActiveTimestamp: tx.timestamp,
                })
              }
              if (tx.to_address) {
                addNode({
                  id: tx.to_address,
                  address: tx.to_address,
                  label: null,
                  balanceEth: 0,
                  txCount: 1,
                  isExchange: false,
                  isWhale: false,
                  isRecentlyActive: true,
                  lastActiveTimestamp: tx.timestamp,
                })
              }
              if (tx.from_address && tx.to_address) {
                addEdge({
                  source: tx.from_address,
                  target: tx.to_address,
                  valueEth: tx.value_eth || 0,
                  txCount: 1,
                  isRecent: true,
                })
              }

              // Refresh top whales
              fetchTopWhales()
              break
            }
            case 'alert':
              addAlert(message.data)
              // Browser notification
              if (
                'Notification' in window &&
                Notification.permission === 'granted'
              ) {
                new Notification(`🐋 Whale Alert`, {
                  body: message.data.message || message.data.rule,
                })
              }
              break
            case 'price_update':
              break
            case 'ping':
              break
          }
        } catch (e) {
          console.error('WS message parse error:', e)
        }
      }

      ws.onclose = () => {
        console.log('WebSocket closed. Reconnecting in 3s...')
        reconnectTimeoutRef.current = window.setTimeout(connect, 3000)
      }

      ws.onerror = (error) => {
        console.error('WebSocket error:', error)
        ws.close()
      }
    } catch (e) {
      console.error('WebSocket connection failed:', e)
      reconnectTimeoutRef.current = window.setTimeout(connect, 5000)
    }
  }, [addTransaction, addAlert, addNode, addEdge, fetchTopWhales])

  useEffect(() => {
    connect()
    // Request notification permission
    if ('Notification' in window) {
      Notification.requestPermission()
    }
    return () => {
      clearTimeout(reconnectTimeoutRef.current)
      wsRef.current?.close()
    }
  }, [connect])

  return wsRef
}
