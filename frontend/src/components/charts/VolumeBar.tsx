import React from 'react'

interface VolumeBarProps {
  label: string
  value: number
  maxValue: number
  color?: string
}

export function VolumeBar({ label, value, maxValue, color = '#3b82f6' }: VolumeBarProps) {
  const pct = maxValue > 0 ? (value / maxValue) * 100 : 0

  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="text-gray-500 w-12 truncate font-mono">{label}</span>
      <div className="flex-1 h-2 bg-whale-bg rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      <span className="text-gray-400 font-mono w-16 text-right">
        {value.toLocaleString(undefined, { maximumFractionDigits: 0 })}Ξ
      </span>
    </div>
  )
}
