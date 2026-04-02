import { create } from 'zustand'
import { GraphNode, GraphEdge } from '../types/graph'
import { getGraphTopology } from '../api/client'

interface GraphState {
  nodes: GraphNode[]
  edges: GraphEdge[]
  isLoading: boolean
  selectedNode: GraphNode | null
  setSelectedNode: (node: GraphNode | null) => void
  fetchTopology: () => Promise<void>
  addNode: (node: GraphNode) => void
  addEdge: (edge: GraphEdge) => void
}

export const useGraphStore = create<GraphState>((set) => ({
  nodes: [],
  edges: [],
  isLoading: false,
  selectedNode: null,

  setSelectedNode: (node) => set({ selectedNode: node }),

  fetchTopology: async () => {
    try {
      set({ isLoading: true })
      const res = await getGraphTopology()
      set({
        nodes: res.data.nodes || [],
        edges: res.data.edges || [],
        isLoading: false,
      })
    } catch (err) {
      console.error('Failed to fetch graph topology:', err)
      set({ isLoading: false })
    }
  },

  addNode: (node) => {
    set((state) => {
      if (state.nodes.find((n) => n.id === node.id)) return state
      return { nodes: [...state.nodes, node] }
    })
  },

  addEdge: (edge) => {
    set((state) => ({
      edges: [...state.edges, edge],
    }))
  },
}))
