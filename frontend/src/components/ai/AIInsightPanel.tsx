import React, { useState } from 'react'
import { Brain, Loader2, Send } from 'lucide-react'
import { analyzeWallet } from '../../api/client'

interface AIResult {
  narrative: string
  signal: string
  confidence: number
  action_hint?: string
}

export function AIInsightPanel() {
  const [address, setAddress] = useState('')
  const [result, setResult] = useState<AIResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleAnalyze = async () => {
    if (!address.trim()) return
    setLoading(true)
    setError('')
    setResult(null)

    try {
      const res = await analyzeWallet(address.trim())
      setResult(res.data)
    } catch (err: any) {
      setError(err.response?.data?.error || 'Analysis failed')
    } finally {
      setLoading(false)
    }
  }

  const signalColor =
    result?.signal === 'BULLISH'
      ? 'text-green-400'
      : result?.signal === 'BEARISH'
      ? 'text-red-400'
      : 'text-gray-400'

  const signalBg =
    result?.signal === 'BULLISH'
      ? 'bg-green-500/10 border-green-500/20'
      : result?.signal === 'BEARISH'
      ? 'bg-red-500/10 border-red-500/20'
      : 'bg-gray-500/10 border-gray-500/20'

  return (
    <div className="space-y-3">
      {/* Input */}
      <div className="glass-card p-3">
        <div className="flex items-center gap-1.5 mb-2">
          <Brain size={13} className="text-green-400" />
          <span className="text-[10px] uppercase text-gray-400 font-semibold tracking-wider">
            NVIDIA NIM Analysis
          </span>
        </div>
        <div className="flex gap-1.5">
          <input
            type="text"
            placeholder="Enter wallet address..."
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
            className="flex-1 bg-whale-bg border border-whale-border rounded px-2 py-1.5 text-xs text-white placeholder-gray-600 focus:border-green-500 focus:outline-none"
          />
          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white px-2.5 py-1.5 rounded text-xs transition-colors"
          >
            {loading ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />}
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="glass-card p-2.5 border-red-500/30 text-xs text-red-400">
          {error}
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="glass-card p-3 animate-fade-in">
          <div className={`flex items-center justify-between mb-2 p-2 rounded border ${signalBg}`}>
            <span className={`text-sm font-bold ${signalColor}`}>
              {result.signal}
            </span>
            <span className="text-xs text-gray-400">
              {((result.confidence || 0) * 100).toFixed(0)}% confidence
            </span>
          </div>

          <p className="text-xs text-gray-300 leading-relaxed mb-2">
            {result.narrative}
          </p>

          {result.action_hint && (
            <div className="flex items-start gap-1.5 text-[10px] text-gray-500 bg-whale-bg/50 p-2 rounded">
              <span className="text-yellow-500">💡</span>
              {result.action_hint}
            </div>
          )}
        </div>
      )}

      {/* Info */}
      {!result && !loading && (
        <div className="text-center text-[10px] text-gray-600 py-4">
          <p>Enter a wallet address to get AI-powered</p>
          <p>market intelligence from NVIDIA NIM</p>
        </div>
      )}
    </div>
  )
}
