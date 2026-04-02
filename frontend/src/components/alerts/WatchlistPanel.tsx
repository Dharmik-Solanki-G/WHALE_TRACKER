import React, { useEffect, useState } from 'react'
import { Eye, Plus, Trash2 } from 'lucide-react'
import { getWatchlist, addToWatchlist, removeFromWatchlist } from '../../api/client'
import { WatchlistEntry } from '../../types/alert'

export function WatchlistPanel() {
  const [entries, setEntries] = useState<WatchlistEntry[]>([])
  const [newAddr, setNewAddr] = useState('')
  const [newLabel, setNewLabel] = useState('')

  useEffect(() => {
    fetchList()
  }, [])

  const fetchList = async () => {
    try {
      const res = await getWatchlist()
      setEntries(Array.isArray(res.data) ? res.data : [])
    } catch (err) {
      console.error('Watchlist fetch error:', err)
    }
  }

  const handleAdd = async () => {
    if (!newAddr.trim()) return
    try {
      await addToWatchlist(newAddr.trim(), newLabel.trim() || undefined)
      setNewAddr('')
      setNewLabel('')
      fetchList()
    } catch (err) {
      console.error('Watchlist add error:', err)
    }
  }

  const handleRemove = async (addr: string) => {
    try {
      await removeFromWatchlist(addr)
      fetchList()
    } catch (err) {
      console.error('Watchlist remove error:', err)
    }
  }

  return (
    <div className="space-y-3">
      {/* Add form */}
      <div className="glass-card p-3">
        <div className="text-[10px] uppercase text-gray-400 font-semibold tracking-wider mb-2">
          Add Wallet
        </div>
        <input
          type="text"
          placeholder="0x address..."
          value={newAddr}
          onChange={(e) => setNewAddr(e.target.value)}
          className="w-full bg-whale-bg border border-whale-border rounded px-2 py-1.5 text-xs text-white placeholder-gray-600 focus:border-blue-500 focus:outline-none mb-1.5"
        />
        <input
          type="text"
          placeholder="Label (optional)"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          className="w-full bg-whale-bg border border-whale-border rounded px-2 py-1.5 text-xs text-white placeholder-gray-600 focus:border-blue-500 focus:outline-none mb-2"
        />
        <button
          onClick={handleAdd}
          className="w-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold py-1.5 rounded flex items-center justify-center gap-1 transition-colors"
        >
          <Plus size={12} /> Add to Watchlist
        </button>
      </div>

      {/* Entries */}
      {entries.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-20 text-gray-500">
          <Eye size={20} className="mb-1 opacity-30" />
          <span className="text-xs">No wallets watched</span>
        </div>
      ) : (
        entries.map((entry) => (
          <div
            key={entry.id}
            className="glass-card glass-card-hover p-2.5 flex items-center justify-between"
          >
            <div>
              <div className="text-xs font-mono text-white">
                {entry.address.slice(0, 6)}...{entry.address.slice(-4)}
              </div>
              {entry.label && (
                <div className="text-[10px] text-blue-400 mt-0.5">{entry.label}</div>
              )}
            </div>
            <button
              onClick={() => handleRemove(entry.address)}
              className="text-gray-500 hover:text-red-400 transition-colors"
            >
              <Trash2 size={13} />
            </button>
          </div>
        ))
      )}
    </div>
  )
}
