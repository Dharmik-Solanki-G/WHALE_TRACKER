import React, { useState } from 'react'
import { Bell, Brain } from 'lucide-react'
import { AlertCard } from './AlertCard'
import { WatchlistPanel } from './WatchlistPanel'
import { AIInsightPanel } from '../ai/AIInsightPanel'
import { useAlertStore } from '../../store/alertStore'

export function AlertFeed() {
  const { alerts } = useAlertStore()
  const [activeTab, setActiveTab] = useState<'alerts' | 'watchlist' | 'ai'>('alerts')

  return (
    <div className="w-[320px] h-full flex flex-col border-l border-whale-border bg-whale-bg/50">
      {/* Tab header */}
      <div className="flex border-b border-whale-border">
        <button
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold transition-colors ${
            activeTab === 'alerts'
              ? 'text-orange-400 border-b-2 border-orange-400'
              : 'text-gray-500 hover:text-gray-300'
          }`}
          onClick={() => setActiveTab('alerts')}
        >
          <Bell size={12} />
          ALERTS
          {alerts.length > 0 && (
            <span className="ml-1 bg-orange-500/20 text-orange-400 px-1.5 py-0.5 rounded-full text-[9px]">
              {alerts.length}
            </span>
          )}
        </button>
        <button
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold transition-colors ${
            activeTab === 'watchlist'
              ? 'text-blue-400 border-b-2 border-blue-400'
              : 'text-gray-500 hover:text-gray-300'
          }`}
          onClick={() => setActiveTab('watchlist')}
        >
          👁 WATCH
        </button>
        <button
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold transition-colors ${
            activeTab === 'ai'
              ? 'text-green-400 border-b-2 border-green-400'
              : 'text-gray-500 hover:text-gray-300'
          }`}
          onClick={() => setActiveTab('ai')}
        >
          <Brain size={12} />
          AI
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {activeTab === 'alerts' && (
          <>
            {alerts.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-gray-500">
                <Bell size={24} className="mb-2 opacity-30" />
                <span className="text-xs">Waiting for whale activity...</span>
                <span className="text-[10px] text-gray-600 mt-1">Alerts appear in real-time</span>
              </div>
            ) : (
              alerts.map((alert, i) => <AlertCard key={alert.id || i} alert={alert} />)
            )}
          </>
        )}

        {activeTab === 'watchlist' && <WatchlistPanel />}

        {activeTab === 'ai' && <AIInsightPanel />}
      </div>
    </div>
  )
}
