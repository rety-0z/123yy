'use client'

import type { History } from '@/types/database'

interface ResultPanelProps {
  result: History | null
  status: string
}

export function ResultPanel({ result, status }: ResultPanelProps) {
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // Fallback for older browsers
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

  const copyFullRow = () => {
    if (result) {
      copyToClipboard(`${result.first_name},${result.email},${result.last_name}`)
    }
  }

  const copyCSV = () => {
    if (result) {
      copyToClipboard(`${result.first_name},${result.email},${result.last_name}`)
    }
  }

  return (
    <div
      className="mt-5 p-5 rounded-2xl transition-all duration-300"
      style={{
        backgroundColor: '#111',
        border: `1px solid ${result ? '#2563eb' : '#292929'}`,
        boxShadow: result ? '0 0 30px rgba(37, 99, 235, 0.15)' : 'none',
      }}
    >
      <div className="flex justify-between items-center mb-5">
        <div className="flex items-center gap-2">
          <span className="text-lg">✨</span>
          <h3 className="text-sm font-semibold" style={{ color: '#eee' }}>
            Generated Result
          </h3>
        </div>
        <span 
          className="text-xs px-2 py-1 rounded-md"
          style={{ 
            color: result ? '#60a5fa' : '#999',
            backgroundColor: result ? '#1e3a5f' : 'transparent'
          }}
        >
          {status}
        </span>
      </div>

      <div
        className="grid gap-4"
        style={{
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        }}
      >
        {/* First Name */}
        <div
          className="p-4 rounded-xl min-w-0 transition-all duration-200 hover:border-blue-500/30"
          style={{
            backgroundColor: '#0a0a0a',
            border: '1px solid #1a1a1a',
          }}
        >
          <div
            className="text-xs uppercase mb-2 flex items-center gap-1"
            style={{ color: '#777', letterSpacing: '1.5px' }}
          >
            <span>👤</span> First Name
          </div>
          <div
            className="text-base font-semibold truncate"
            style={{ color: result ? '#fff' : '#444' }}
          >
            {result?.first_name || '—'}
          </div>
          {result && (
            <button
              onClick={() => copyToClipboard(result.first_name)}
              className="w-full mt-3 py-2.5 rounded-lg text-xs font-medium transition-all duration-200 hover:bg-blue-600 hover:text-white"
              style={{
                backgroundColor: '#1b1b1b',
                border: '1px solid #303030',
                color: '#ccc',
              }}
            >
              Copy
            </button>
          )}
        </div>

        {/* Email */}
        <div
          className="p-4 rounded-xl min-w-0 transition-all duration-200 hover:border-blue-500/30"
          style={{
            backgroundColor: '#0a0a0a',
            border: '1px solid #1a1a1a',
          }}
        >
          <div
            className="text-xs uppercase mb-2 flex items-center gap-1"
            style={{ color: '#777', letterSpacing: '1.5px' }}
          >
            <span>📧</span> Email
          </div>
          <div
            className="text-base font-semibold break-all"
            style={{ color: result ? '#60a5fa' : '#444', minHeight: '20px' }}
          >
            {result?.email || '—'}
          </div>
          {result && (
            <button
              onClick={() => copyToClipboard(result.email)}
              className="w-full mt-3 py-2.5 rounded-lg text-xs font-medium transition-all duration-200 hover:bg-blue-600 hover:text-white"
              style={{
                backgroundColor: '#1b1b1b',
                border: '1px solid #303030',
                color: '#ccc',
              }}
            >
              Copy
            </button>
          )}
        </div>

        {/* Last Name */}
        <div
          className="p-4 rounded-xl min-w-0 transition-all duration-200 hover:border-blue-500/30"
          style={{
            backgroundColor: '#0a0a0a',
            border: '1px solid #1a1a1a',
          }}
        >
          <div
            className="text-xs uppercase mb-2 flex items-center gap-1"
            style={{ color: '#777', letterSpacing: '1.5px' }}
          >
            <span>👥</span> Last Name
          </div>
          <div
            className="text-base font-semibold truncate"
            style={{ color: result ? '#fff' : '#444' }}
          >
            {result?.last_name || '—'}
          </div>
          {result && (
            <button
              onClick={() => copyToClipboard(result.last_name)}
              className="w-full mt-3 py-2.5 rounded-lg text-xs font-medium transition-all duration-200 hover:bg-blue-600 hover:text-white"
              style={{
                backgroundColor: '#1b1b1b',
                border: '1px solid #303030',
                color: '#ccc',
              }}
            >
              Copy
            </button>
          )}
        </div>
      </div>

      {result && (
        <div className="flex gap-3 mt-5" style={{ flexWrap: 'wrap' }}>
          <button
            onClick={copyFullRow}
            className="flex-1 py-3.5 rounded-xl text-xs font-semibold transition-all duration-200 hover:scale-[1.02] min-w-[120px]"
            style={{
              background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
              color: '#fff',
              border: 'none',
              boxShadow: '0 4px 15px rgba(37, 99, 235, 0.3)',
            }}
          >
            📋 Copy Full Row
          </button>
          <button
            onClick={copyCSV}
            className="flex-1 py-3.5 rounded-xl text-xs font-semibold transition-all duration-200 hover:bg-[#222] min-w-[120px]"
            style={{
              backgroundColor: '#161616',
              color: '#ddd',
              border: '1px solid #333',
            }}
          >
            📄 Copy CSV
          </button>
        </div>
      )}
    </div>
  )
}
