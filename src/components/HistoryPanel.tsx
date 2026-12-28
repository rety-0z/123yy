'use client'

import { useState, useEffect } from 'react'
import type { History } from '@/types/database'

interface HistoryPanelProps {
  initialHistory: History[]
}

export function HistoryPanel({ initialHistory }: HistoryPanelProps) {
  const [history, setHistory] = useState<History[]>(initialHistory)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)

  // Update history when initialHistory changes
  useEffect(() => {
    setHistory(initialHistory)
  }, [initialHistory])

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const params = new URLSearchParams()
        if (search.trim()) {
          params.set('search', search.trim())
        }
        
        const res = await fetch(`/api/history?${params.toString()}`)
        const data = await res.json()
        setHistory(data)
      } catch {
        console.error('Failed to search history')
      } finally {
        setLoading(false)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [search])

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const temp = document.createElement('textarea')
      temp.value = text
      temp.style.position = 'fixed'
      temp.style.opacity = '0'
      document.body.appendChild(temp)
      temp.select()
      document.execCommand('copy')
      document.body.removeChild(temp)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const exportCSV = () => {
    const csv = history.map(e => `${e.first_name},${e.email},${e.last_name}`).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'email-history.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div
      className="p-5 rounded-2xl"
      style={{
        backgroundColor: '#111',
        border: '1px solid #292929',
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-lg">📜</span>
          <h3 className="text-sm font-semibold" style={{ color: '#eee' }}>
            Generation History
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span 
            className="text-xs px-2 py-1 rounded-md"
            style={{ 
              color: '#60a5fa',
              backgroundColor: '#1e3a5f'
            }}
          >
            {history.length} entries
          </span>
          {history.length > 0 && (
            <button
              onClick={exportCSV}
              className="text-xs px-3 py-1 rounded-md transition-colors hover:bg-blue-600 hover:text-white"
              style={{
                backgroundColor: '#1a1a1a',
                border: '1px solid #333',
                color: '#888',
              }}
            >
              Export CSV
            </button>
          )}
        </div>
      </div>

      {/* Search Input */}
      <div className="mb-4 relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm" style={{ color: '#555' }}>
          🔍
        </span>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email..."
          className="w-full pl-9 pr-3 py-2.5 rounded-lg text-sm outline-none transition-all duration-200"
          style={{
            backgroundColor: '#0a0a0a',
            border: '1px solid #1a1a1a',
            color: '#eee',
          }}
          onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
          onBlur={(e) => e.target.style.borderColor = '#1a1a1a'}
        />
      </div>

      {/* History List */}
      <div
        className="overflow-y-auto"
        style={{ maxHeight: '400px' }}
      >
        {loading ? (
          <div className="text-center py-8">
            <div 
              className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin mx-auto mb-2"
              style={{ borderColor: '#333', borderTopColor: 'transparent' }}
            />
            <div className="text-sm" style={{ color: '#666' }}>
              Loading...
            </div>
          </div>
        ) : history.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-3xl mb-2">📭</div>
            <div className="text-sm" style={{ color: '#666' }}>
              {search ? 'No matching entries found' : 'No entries yet. Generate some emails!'}
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {history.map((entry, index) => (
              <div
                key={entry.id}
                className="p-3 rounded-xl transition-all duration-200 hover:border-blue-500/30"
                style={{
                  backgroundColor: '#0a0a0a',
                  border: '1px solid #1a1a1a',
                }}
              >
                <div className="flex justify-between items-start gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className="font-semibold text-sm"
                        style={{ color: '#fff' }}
                      >
                        {entry.first_name} {entry.last_name}
                      </span>
                      <span
                        className="text-xs px-1.5 py-0.5 rounded"
                        style={{ backgroundColor: '#1a1a1a', color: '#555' }}
                      >
                        #{index + 1}
                      </span>
                    </div>
                    <div
                      className="text-xs font-mono"
                      style={{ color: '#60a5fa' }}
                    >
                      {entry.email}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => copyToClipboard(entry.email)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 hover:bg-blue-600 hover:text-white"
                      style={{
                        backgroundColor: '#1a1a1a',
                        border: '1px solid #333',
                        color: '#888',
                      }}
                    >
                      Copy
                    </button>
                  </div>
                </div>
                <div className="text-xs mt-2" style={{ color: '#444' }}>
                  {formatDate(entry.created_at)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
