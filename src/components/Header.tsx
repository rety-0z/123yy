'use client'

import { useRouter } from 'next/navigation'

export function Header() {
  const router = useRouter()

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  return (
    <div className="mb-8">
      <div
        className="text-xs tracking-widest uppercase mb-3 flex items-center gap-2"
        style={{ color: '#999', letterSpacing: '3px' }}
      >
        <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        Private Workspace / Utility
      </div>
      <h1
        className="text-4xl font-bold mb-3"
        style={{ color: '#fff', letterSpacing: '-1.5px' }}
      >
        Email Generator<span style={{ color: '#777' }}>.</span>
      </h1>
      <p style={{ color: '#888', fontSize: '14px', lineHeight: 1.7 }}>
        Generate randomized email-style entries from your name lists.
        Simple, fast, and minimal.
      </p>
      <div className="flex items-center gap-3 mt-4">
        <button
          onClick={handleLogout}
          className="text-xs px-4 py-2 rounded-lg transition-all duration-200 hover:bg-red-900/30"
          style={{
            backgroundColor: '#1a1a1a',
            border: '1px solid #333',
            color: '#888',
          }}
        >
          Logout
        </button>
      </div>
    </div>
  )
}
