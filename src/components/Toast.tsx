'use client'

import { useState, useEffect, useCallback } from 'react'

interface ToastProps {
  message: string | null
}

export function Toast({ message }: ToastProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (message) {
      setVisible(true)
      const timer = setTimeout(() => setVisible(false), 1800)
      return () => clearTimeout(timer)
    }
  }, [message])

  if (!visible || !message) return null

  return (
    <div
      className="fixed bottom-6 left-1/2 transform -translate-x-1/2 px-4 py-3 rounded-lg text-sm font-semibold z-50"
      style={{
        backgroundColor: '#eee',
        color: '#080808',
        boxShadow: '0 5px 25px rgba(0,0,0,0.5)',
      }}
    >
      {message}
    </div>
  )
}

// Hook for toast management
export function useToast() {
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const showToast = useCallback((message: string) => {
    setToastMessage(message)
  }, [])

  return { toastMessage, showToast }
}
