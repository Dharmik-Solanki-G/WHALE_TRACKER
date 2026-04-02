import React from 'react'
import { useWhaleStore } from '../../store/whaleStore'
import { Wallet, TrendingUp } from 'lucide-react'

export function Sidebar() {
  const { topWhales } = useWhaleStore()

  const shortAddr = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`

  return (
    <div className="w-[240px] h-full flex flex-col border-r border-whale-border bg-whale-bg/50">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-whale-border">
        <TrendingUp size={14} className="text-orange-400" />
        <span className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
          Top 10 Whales
        </span>
      </div>

      {/* Whale list */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {topWhales.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-gray-600">
            <Wallet size={20} className="mb-2 opacity-30" />
            <span className="text-xs">Loading whales...</span>
          </div>
        ) : (
          topWhales.map((whale, i) => (
            <div
              key={whale.address}
              className="glass-card glass-card-hover p-2.5 cursor-pointer transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold ${
                      i < 3
                        ? 'bg-orange-500/20 text-orange-400'
                        : 'bg-gray-700/50 text-gray-500'
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className="text-xs font-mono text-white">
                    {shortAddr(whale.address)}
                  </span>
                </div>
                {whale.is_exchange && (
                  <span className="text-[9px] bg-yellow-500/10 text-yellow-400 px-1.5 py-0.5 rounded">
                    EX
                  </span>
                )}
              </div>

              {whale.label && (
                <div className="text-[10px] text-gray-400 mt-0.5 ml-7 truncate">
                  {whale.label}
                </div>
              )}

              <div className="flex items-center justify-between mt-1.5 ml-7">
                <span className="text-[10px] text-gray-500">
                  {whale.tx_count} txs
                </span>
                <span className="text-[10px] text-orange-400 font-mono font-semibold">
                  {whale.balance_eth.toLocaleString(undefined, {
                    maximumFractionDigits: 0,
                  })}{' '}
                  ETH
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-2.5 border-t border-whale-border">
        <div className="text-[9px] text-gray-600 text-center">
          Updated every 30s · Last 24h activity
        </div>
      </div>
    </div>
  )
}
