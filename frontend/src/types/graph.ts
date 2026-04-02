export interface GraphNode {
  id: string
  address: string
  label: string | null
  balanceEth: number
  txCount: number
  isExchange: boolean
  isWhale: boolean
  isRecentlyActive: boolean
  lastActiveTimestamp: number | null
  // D3 force simulation adds these
  x?: number
  y?: number
  vx?: number
  vy?: number
  fx?: number | null
  fy?: number | null
}

export interface GraphEdge {
  source: string | GraphNode
  target: string | GraphNode
  valueEth: number
  txCount: number
  isRecent: boolean
}

export interface GraphTopology {
  nodes: GraphNode[]
  edges: GraphEdge[]
}
