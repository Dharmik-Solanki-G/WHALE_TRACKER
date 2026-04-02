import React from 'react'
import { PriceCorrelation } from '../charts/PriceCorrelation'

export function BottomPanel() {
  return (
    <div className="h-[200px] border-t border-whale-border bg-whale-bg/50 px-4 py-2">
      <PriceCorrelation />
    </div>
  )
}
