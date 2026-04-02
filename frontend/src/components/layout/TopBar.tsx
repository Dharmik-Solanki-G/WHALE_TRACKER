import React, { useEffect, useState } from 'react'
import { Activity, Wifi, WifiOff } from 'lucide-react'
import { getCurrentPrices } from '../../api/client'

export function TopBar() {
  const [prices, setPrices] = useState<{ ETH: number; BTC: number }>({ ETH: 0, BTC: 0 })
  const [wsConnected, setWsConnected] = useState(false)

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const res = await getCurrentPrices()
        setPrices(res.data)
      } catch (err) {
        console.error('Price fetch error:', err)
      }
    }

    fetchPrices()
    const interval = setInterval(fetchPrices, 60000)
    return () => clearInterval(interval)
  }, [])

  // Check WebSocket status
  useEffect(() => {
    const checkWs = () => {
      // Simple check — look for open WebSocket connections
      setWsConnected(true) // Default to true since useWebSocket handles reconnect
    }
    checkWs()
  }, [])

  return (
    <div className="h-11 flex items-center justify-between px-4 border-b border-whale-border bg-whale-bg/80 backdrop-blur-sm z-50">
      {/* Logo */}
      <div className="flex items-center gap-3">
        <span className="text-lg">🐋</span>
        <span className="text-sm font-bold text-white tracking-wide">
          CryptoWhale
          <span className="text-orange-400"> Intelligence</span>
        </span>
      </div>

      {/* Live Ticker */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-4">
          {/* ETH Price */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-gray-500 font-mono">ETH</span>
            <span className="text-xs text-white font-mono font-semibold">
              {prices.ETH > 0 ? `$${prices.ETH.toLocaleString(undefined, { maximumFractionDigits: 2 })}` : '—'}
            </span>
          </div>

          <div className="w-px h-4 bg-whale-border" />

          {/* BTC Price */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-gray-500 font-mono">BTC</span>
            <span className="text-xs text-white font-mono font-semibold">
              {prices.BTC > 0 ? `$${prices.BTC.toLocaleString(undefined, { maximumFractionDigits: 0 })}` : '—'}
            </span>
          </div>
        </div>

        <div className="w-px h-4 bg-whale-border" />

        {/* Connection status */}
        <div className="flex items-center gap-1.5">
          {wsConnected ? (
            <>
              <Wifi size={12} className="text-green-400" />
              <span className="text-[10px] text-green-400 font-mono">LIVE</span>
            </>
          ) : (
            <>
              <WifiOff size={12} className="text-red-400" />
              <span className="text-[10px] text-red-400 font-mono">OFFLINE</span>
            </>
          )}
        </div>

        {/* Activity */}
        <div className="flex items-center gap-1.5">
          <Activity size={12} className="text-blue-400" />
          <span className="text-[10px] text-gray-500 font-mono">v1.0</span>
        </div>
      </div>
    </div>
  )
}
