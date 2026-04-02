import React from 'react'
import { GraphNode } from '../../types/graph'

interface NodeTooltipProps {
  node: GraphNode
  position: { x: number; y: number }
}

export function NodeTooltip({ node, position }: NodeTooltipProps) {
  const shortAddr = `${node.address.slice(0, 6)}...${node.address.slice(-4)}`

  return (
    <div
      className="fixed z-50 pointer-events-none animate-fade-in"
      style={{
        left: position.x + 16,
        top: position.y - 10,
      }}
    >
      <div className="glass-card p-3 min-w-[220px] shadow-xl shadow-black/50">
        <div className="flex items-center gap-2 mb-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{
              backgroundColor: node.isRecentlyActive
                ? '#ff6600'
                : node.isExchange
                ? '#ffd700'
                : node.isWhale
                ? '#ff4444'
                : '#4488ff',
            }}
          />
          <span className="text-xs font-mono text-white font-semibold">
            {shortAddr}
          </span>
        </div>

        {node.label && (
          <div className="text-xs text-orange-400 mb-1.5 font-medium">
            {node.label}
          </div>
        )}

        <div className="space-y-1 text-[11px]">
          <div className="flex justify-between">
            <span className="text-gray-500">Balance</span>
            <span className="text-white font-mono">
              {node.balanceEth.toLocaleString(undefined, {
                maximumFractionDigits: 2,
              })}{' '}
              ETH
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Transactions</span>
            <span className="text-white font-mono">{node.txCount}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Type</span>
            <span
              className={`font-medium ${
                node.isExchange
                  ? 'text-yellow-400'
                  : node.isWhale
                  ? 'text-red-400'
                  : 'text-blue-400'
              }`}
            >
              {node.isExchange
                ? 'Exchange'
                : node.isWhale
                ? 'Whale'
                : 'Standard'}
            </span>
          </div>
          {node.isRecentlyActive && (
            <div className="flex justify-between">
              <span className="text-gray-500">Status</span>
              <span className="text-orange-400 font-medium">● Active</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
