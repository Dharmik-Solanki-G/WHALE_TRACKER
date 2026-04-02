import React, { useRef, useState } from 'react'
import { useGraphEngine } from './useGraphEngine'
import { NodeTooltip } from './NodeTooltip'
import { GraphControls } from './GraphControls'
import { GraphNode } from '../../types/graph'
import { useGraphStore } from '../../store/graphStore'

export function WhaleGraph3D() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const { nodes, edges, setSelectedNode } = useGraphStore()

  useGraphEngine(containerRef, {
    nodes,
    edges,
    onNodeHover: setHoveredNode,
    onNodeClick: setSelectedNode,
  })

  return (
    <div className="relative w-full h-full">
      {/* Three.js canvas mount */}
      <div
        ref={containerRef}
        className="w-full h-full"
        onMouseMove={(e) => setMousePos({ x: e.clientX, y: e.clientY })}
      />

      {/* Legend overlay */}
      <div className="absolute top-4 left-4 glass-card p-3 text-xs text-gray-300">
        <div className="font-semibold text-white mb-2 tracking-wider text-[10px] uppercase">
          Wallet Legend
        </div>
        <div className="flex items-center gap-2 mb-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse-orange" />
          <span>Active (last 1h)</span>
        </div>
        <div className="flex items-center gap-2 mb-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
          <span>Exchange wallet</span>
        </div>
        <div className="flex items-center gap-2 mb-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
          <span>Mega whale (&gt;10k ETH)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
          <span>Standard whale</span>
        </div>
      </div>

      {/* Live indicator */}
      <div className="absolute top-4 right-4 flex items-center gap-2 glass-card rounded-full px-3 py-1.5">
        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        <span className="text-xs text-green-400 font-mono font-semibold">LIVE</span>
      </div>

      {/* Node count */}
      <div className="absolute bottom-4 right-4 text-xs text-gray-500 font-mono">
        {nodes.length} wallets · {edges.length} connections
      </div>

      {/* Graph controls */}
      <GraphControls />

      {/* Hover tooltip */}
      {hoveredNode && <NodeTooltip node={hoveredNode} position={mousePos} />}
    </div>
  )
}
