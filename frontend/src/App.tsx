import React, { useEffect } from 'react'
import { TopBar } from './components/layout/TopBar'
import { Sidebar } from './components/layout/Sidebar'
import { BottomPanel } from './components/layout/BottomPanel'
import { WhaleGraph3D } from './components/graph/WhaleGraph3D'
import { AlertFeed } from './components/alerts/AlertFeed'
import { useWebSocket } from './hooks/useWebSocket'
import { useWhaleStore } from './store/whaleStore'
import { useGraphStore } from './store/graphStore'
import { useAlertStore } from './store/alertStore'

function App() {
  const { fetchTransactions, fetchTopWhales } = useWhaleStore()
  const { fetchTopology } = useGraphStore()
  const { fetchAlerts } = useAlertStore()

  // Connect WebSocket
  useWebSocket()

  // Initial data fetch
  useEffect(() => {
    fetchTransactions()
    fetchTopWhales()
    fetchTopology()
    fetchAlerts()

    // Re-fetch periodically
    const interval = setInterval(() => {
      fetchTopWhales()
      fetchTopology()
    }, 30000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="w-screen h-screen flex flex-col bg-whale-bg overflow-hidden">
      {/* Top Bar */}
      <TopBar />

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <Sidebar />

        {/* Center: 3D Graph */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 relative">
            <WhaleGraph3D />
          </div>

          {/* Bottom Panel: Price Correlation Chart */}
          <BottomPanel />
        </div>

        {/* Right Panel: Alerts */}
        <AlertFeed />
      </div>
    </div>
  )
}

export default App
