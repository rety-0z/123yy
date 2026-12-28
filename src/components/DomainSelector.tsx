'use client'

import { AVAILABLE_DOMAINS, type EmailDomain } from '@/types/database'

interface DomainSelectorProps {
  selectedDomains: string[]
  onChange: (domains: string[]) => void
}

export function DomainSelector({ selectedDomains, onChange }: DomainSelectorProps) {
  const toggleDomain = (domain: EmailDomain) => {
    if (selectedDomains.includes(domain)) {
      // Don't allow deselecting all domains
      if (selectedDomains.length === 1) return
      onChange(selectedDomains.filter(d => d !== domain))
    } else {
      onChange([...selectedDomains, domain])
    }
  }

  const selectAll = () => {
    onChange([...AVAILABLE_DOMAINS])
  }

  const clearAll = () => {
    // Keep at least one domain selected
    onChange([AVAILABLE_DOMAINS[0]])
  }

  return (
    <div
      className="p-5 rounded-2xl"
      style={{
        backgroundColor: '#111111',
        border: '1px solid #292929',
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold" style={{ color: '#eee' }}>
          Email Domains
        </h3>
        <span
          className="text-xs px-2 py-1 rounded-md"
          style={{
            backgroundColor: '#202020',
            color: '#999',
            letterSpacing: '1px',
          }}
        >
          {selectedDomains.length} selected
        </span>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {AVAILABLE_DOMAINS.map((domain) => {
          const isSelected = selectedDomains.includes(domain)
          return (
            <button
              key={domain}
              onClick={() => toggleDomain(domain)}
              className="px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200"
              style={{
                backgroundColor: isSelected ? '#2563eb' : '#1a1a1a',
                border: `1px solid ${isSelected ? '#3b82f6' : '#333'}`,
                color: isSelected ? '#fff' : '#888',
                transform: isSelected ? 'scale(1.02)' : 'scale(1)',
              }}
            >
              {domain}
            </button>
          )
        })}
      </div>

      <div className="flex gap-2">
        <button
          onClick={selectAll}
          className="flex-1 py-2 rounded-lg text-xs font-medium transition-colors"
          style={{
            backgroundColor: '#1a1a1a',
            border: '1px solid #333',
            color: '#888',
          }}
        >
          Select All
        </button>
        <button
          onClick={clearAll}
          className="flex-1 py-2 rounded-lg text-xs font-medium transition-colors"
          style={{
            backgroundColor: '#1a1a1a',
            border: '1px solid #333',
            color: '#888',
          }}
        >
          Clear
        </button>
      </div>

      <p className="mt-3 text-xs" style={{ color: '#666' }}>
        Only selected domains will be used for email generation
      </p>
    </div>
  )
}
