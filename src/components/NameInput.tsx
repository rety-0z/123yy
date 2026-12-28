'use client'

import { useState, useEffect } from 'react'

interface NameInputProps {
  type: 'first' | 'last'
  names: string[]
  onChange: (names: string[]) => void
}

export function NameInput({ type, names, onChange }: NameInputProps) {
  const [value, setValue] = useState(names.join('\n'))
  const [count, setCount] = useState(names.length)
  const [focused, setFocused] = useState(false)

  // Update local state when props change (from real-time sync)
  useEffect(() => {
    setValue(names.join('\n'))
    setCount(names.length)
  }, [names])

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value
    setValue(newValue)
    
    const parsedNames = newValue
      .split(/\r?\n/)
      .map(name => name.trim())
      .filter(Boolean)
    
    setCount(parsedNames.length)
    onChange(parsedNames)
  }

  const placeholder = type === 'first' 
    ? 'James\nOliver\nWilliam\nHenry\nLucas'
    : 'Smith\nJohnson\nBrown\nTaylor\nWilson'

  const title = type === 'first' ? 'First Names' : 'Last Names'
  const tag = type === 'first' ? 'INPUT 01' : 'INPUT 02'
  const icon = type === 'first' ? '👤' : '👥'

  return (
    <div
      className="p-5 rounded-2xl transition-all duration-300"
      style={{
        backgroundColor: '#111111',
        border: `1px solid ${focused ? '#3b82f6' : '#292929'}`,
        boxShadow: focused ? '0 0 20px rgba(59, 130, 246, 0.1)' : 'none',
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-lg">{icon}</span>
          <h3 className="text-sm font-semibold" style={{ color: '#eee' }}>
            {title}
          </h3>
        </div>
        <span
          className="text-xs px-2 py-1 rounded-md transition-colors duration-200"
          style={{
            backgroundColor: count > 0 ? '#1e3a5f' : '#202020',
            color: count > 0 ? '#60a5fa' : '#999',
            letterSpacing: '1px',
          }}
        >
          {tag}
        </span>
      </div>

      <textarea
        value={value}
        onChange={handleChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        className="w-full rounded-xl p-4 outline-none transition-all duration-200"
        style={{
          backgroundColor: '#0a0a0a',
          border: '1px solid #1a1a1a',
          color: '#eee',
          fontSize: '13px',
          lineHeight: 1.8,
          fontFamily: 'Consolas, monospace',
          height: '180px',
          resize: 'vertical',
        }}
      />

      <div className="flex justify-between mt-3 text-xs" style={{ color: '#777' }}>
        <span>One name per line</span>
        <span 
          className="font-medium transition-colors duration-200"
          style={{ color: count > 0 ? '#60a5fa' : '#777' }}
        >
          {count} name{count !== 1 ? 's' : ''}
        </span>
      </div>
    </div>
  )
}
