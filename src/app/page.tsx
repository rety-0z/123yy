'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Header } from '@/components/Header'
import { NameInput } from '@/components/NameInput'
import { GenerateButton } from '@/components/GenerateButton'
import { ResultPanel } from '@/components/ResultPanel'
import { HistoryPanel } from '@/components/HistoryPanel'
import { DomainSelector } from '@/components/DomainSelector'
import { Toast, useToast } from '@/components/Toast'
import type { History, NameLists } from '@/types/database'

export default function Home() {
  const { toastMessage, showToast } = useToast()
  
  // Create supabase client lazily (only on client side)
  const [supabase] = useState(() => {
    // Check if we have the required env vars
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (url && key) {
      return createClient()
    }
    return null
  })

  // State
  const [firstNames, setFirstNames] = useState<string[]>([])
  const [lastNames, setLastNames] = useState<string[]>([])
  const [selectedDomains, setSelectedDomains] = useState<string[]>([])
  const [history, setHistory] = useState<History[]>([])
  const [currentResult, setCurrentResult] = useState<History | null>(null)
  const [status, setStatus] = useState('Waiting for input')
  const [generating, setGenerating] = useState(false)
  const [loading, setLoading] = useState(true)
  const [configError, setConfigError] = useState<string | null>(null)

  // Debounce timers
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Check for configuration and fetch initial data
  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    
    if (!url || !key || url === '' || key === '') {
      setConfigError('Supabase not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local')
      setLoading(false)
      return
    }

    // Fetch initial data
    fetchInitialData()
  }, [])

  // Fetch initial data
  const fetchInitialData = async () => {
    try {
      // Fetch name lists
      const namesRes = await fetch('/api/names')
      if (namesRes.ok) {
        const namesData = await namesRes.json()
        setFirstNames(namesData.first_names || [])
        setLastNames(namesData.last_names || [])
        setSelectedDomains(namesData.selected_domains || [])
      }

      // Fetch history
      const historyRes = await fetch('/api/history')
      if (historyRes.ok) {
        const historyData = await historyRes.json()
        setHistory(historyData)
      }
    } catch {
      showToast('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  // Subscribe to real-time updates
  useEffect(() => {
    if (configError || !supabase) return

    // Subscribe to name_lists changes
    const namesChannel = supabase
      .channel('name-lists-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'name_lists' },
        (payload) => {
          const newData = payload.new as NameLists
          if (newData) {
            setFirstNames(newData.first_names || [])
            setLastNames(newData.last_names || [])
            setSelectedDomains(newData.selected_domains || [])
          }
        }
      )
      .subscribe()

    // Subscribe to history changes
    const historyChannel = supabase
      .channel('history-changes')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'history' },
        (payload) => {
          const newEntry = payload.new as History
          if (newEntry) {
            setHistory(prev => [newEntry, ...prev])
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(namesChannel)
      supabase.removeChannel(historyChannel)
    }
  }, [supabase, configError])

  // Debounced save for name lists
  const saveNameLists = useCallback(async (updates: Partial<{
    first_names: string[]
    last_names: string[]
    selected_domains: string[]
  }>) => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current)
    }

    saveTimeoutRef.current = setTimeout(async () => {
      try {
        await fetch('/api/names', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updates),
        })
      } catch {
        showToast('Failed to save changes')
      }
    }, 500)
  }, [showToast])

  const handleFirstNamesChange = (names: string[]) => {
    setFirstNames(names)
    saveNameLists({ first_names: names })
  }

  const handleLastNamesChange = (names: string[]) => {
    setLastNames(names)
    saveNameLists({ last_names: names })
  }

  const handleDomainsChange = (domains: string[]) => {
    setSelectedDomains(domains)
    saveNameLists({ selected_domains: domains })
  }

  // Generate new entry
  const handleGenerate = async () => {
    if (firstNames.length === 0 || lastNames.length === 0) {
      showToast('Enter both first and last names')
      setStatus('Missing input')
      return
    }

    if (selectedDomains.length === 0) {
      showToast('Select at least one email domain')
      setStatus('Missing domains')
      return
    }

    setGenerating(true)
    setStatus('Generating...')

    try {
      const res = await fetch('/api/generate', { method: 'POST' })
      const data = await res.json()

      if (!res.ok) {
        showToast(data.error || 'Generation failed')
        setStatus('Error')
        return
      }

      setCurrentResult(data)
      setStatus('Entry generated')
      showToast('Generated successfully')
    } catch {
      showToast('Network error')
      setStatus('Error')
    } finally {
      setGenerating(false)
    }
  }

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: '#080808' }}
      >
        <div className="flex flex-col items-center gap-4">
          <div 
            className="w-10 h-10 border-2 border-t-transparent rounded-full animate-spin"
            style={{ borderColor: '#333', borderTopColor: 'transparent' }}
          />
          <div className="text-sm" style={{ color: '#888' }}>
            Loading...
          </div>
        </div>
      </div>
    )
  }

  // Configuration error screen
  if (configError) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-4"
        style={{ backgroundColor: '#080808' }}
      >
        <div
          className="max-w-xl p-6 rounded-2xl"
          style={{
            backgroundColor: '#111',
            border: '1px solid #292929',
          }}
        >
          <h1
            className="text-xl font-bold mb-4"
            style={{ color: '#fff' }}
          >
            Setup Required
          </h1>
          <p className="text-sm mb-4" style={{ color: '#888' }}>
            {configError}
          </p>
          <div
            className="p-4 rounded-lg text-xs font-mono"
            style={{
              backgroundColor: '#090909',
              border: '1px solid #252525',
              color: '#aaa',
            }}
          >
            <div className="mb-2"># 1. Create a Supabase project at https://supabase.com</div>
            <div className="mb-2"># 2. Run the SQL migration in supabase/migrations/001_initial_schema.sql</div>
            <div className="mb-2"># 3. Copy your project URL and anon key to .env.local</div>
            <div className="mb-2"># 4. Set a secure APP_PASSWORD in .env.local</div>
            <div># 5. Restart the dev server</div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className="min-h-screen p-7 max-w-6xl mx-auto"
      style={{ backgroundColor: '#080808' }}
    >
      <Header />

      {/* Name Lists Grid */}
      <div
        className="grid gap-5 mb-5"
        style={{
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        }}
      >
        <NameInput
          type="first"
          names={firstNames}
          onChange={handleFirstNamesChange}
        />
        <NameInput
          type="last"
          names={lastNames}
          onChange={handleLastNamesChange}
        />
      </div>

      {/* Domain Selector */}
      <div className="mb-5">
        <DomainSelector
          selectedDomains={selectedDomains}
          onChange={handleDomainsChange}
        />
      </div>

      <GenerateButton
        onClick={handleGenerate}
        loading={generating}
        disabled={firstNames.length === 0 || lastNames.length === 0 || selectedDomains.length === 0}
      />

      <ResultPanel result={currentResult} status={status} />

      <div className="mt-5">
        <HistoryPanel initialHistory={history} />
      </div>

      <div
        className="mt-5 text-xs text-center"
        style={{ color: '#666', lineHeight: 1.7 }}
      >
        Generated addresses are synthetic and are not verified inboxes.
        Use only for testing, mock data, or authorized purposes.
        <br />
        Output format: firstname,email,lastname
      </div>

      <Toast message={toastMessage} />
    </div>
  )
}
