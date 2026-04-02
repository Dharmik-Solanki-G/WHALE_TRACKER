import React from 'react'
import { Alert } from '../../types/alert'

interface AlertCardProps {
  alert: Alert
}

export function AlertCard({ alert }: AlertCardProps) {
  const timeAgo = (ts: number | null) => {
    if (!ts) return ''
    const diff = Math.floor(Date.now() / 1000 - ts)
    if (diff < 60) return `${diff}s ago`
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
    return `${Math.floor(diff / 86400)}d ago`
  }

  const shortAddr = (addr: string | null) => {
    if (!addr) return '—'
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`
  }

  const priorityClass =
    alert.priority === 'CRITICAL'
      ? 'badge-critical'
      : alert.priority === 'HIGH'
      ? 'badge-high'
      : 'badge-medium'

  const signalClass =
    alert.ai_signal === 'BULLISH'
      ? 'signal-bullish'
      : alert.ai_signal === 'BEARISH'
      ? 'signal-bearish'
      : 'signal-neutral'

  return (
    <div className="glass-card glass-card-hover p-3 animate-slide-in">
      <div className="flex items-start justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <span className="text-sm">{alert.emoji}</span>
          <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${priorityClass}`}>
            {alert.priority}
          </span>
        </div>
        <span className="text-[10px] text-gray-500 font-mono">
          {timeAgo(alert.timestamp)}
        </span>
      </div>

      <div className="text-xs text-gray-300 font-medium mb-1">{alert.rule}</div>

      <div className="flex items-center gap-1.5 text-[11px] mb-1.5">
        <span className="text-gray-500">From</span>
        <span className="text-white font-mono">{shortAddr(alert.from_address)}</span>
        <span className="text-gray-600">→</span>
        <span className="text-white font-mono">{shortAddr(alert.to_address)}</span>
      </div>

      <div className="flex items-center justify-between text-[11px]">
        <span className="text-orange-400 font-mono font-semibold">
          {alert.value_eth?.toLocaleString(undefined, { maximumFractionDigits: 1 })} ETH
        </span>
        {alert.value_usd && (
          <span className="text-gray-500 font-mono">
            ${alert.value_usd.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </span>
        )}
      </div>

      {/* AI Signal */}
      {alert.ai_signal && (
        <div className="mt-2 pt-2 border-t border-whale-border">
          <div className="flex items-center justify-between text-[10px]">
            <span className={`font-semibold ${signalClass}`}>
              {alert.ai_signal}
            </span>
            {alert.ai_confidence != null && (
              <span className="text-gray-500">
                {(alert.ai_confidence * 100).toFixed(0)}% confidence
              </span>
            )}
          </div>
          {alert.ai_narrative && (
            <p className="text-[10px] text-gray-400 mt-1 leading-relaxed line-clamp-2">
              {alert.ai_narrative}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
