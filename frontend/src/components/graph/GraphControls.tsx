import React from 'react'
import { ZoomIn, ZoomOut, Maximize2, RotateCcw } from 'lucide-react'

export function GraphControls() {
  return (
    <div className="absolute bottom-4 left-4 flex flex-col gap-1.5">
      <button
        className="glass-card glass-card-hover w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
        title="Zoom In"
      >
        <ZoomIn size={14} />
      </button>
      <button
        className="glass-card glass-card-hover w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
        title="Zoom Out"
      >
        <ZoomOut size={14} />
      </button>
      <button
        className="glass-card glass-card-hover w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
        title="Fit to Screen"
      >
        <Maximize2 size={14} />
      </button>
      <button
        className="glass-card glass-card-hover w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
        title="Reset View"
      >
        <RotateCcw size={14} />
      </button>
    </div>
  )
}
