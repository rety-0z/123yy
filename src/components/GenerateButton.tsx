'use client'

interface GenerateButtonProps {
  onClick: () => void
  loading: boolean
  disabled: boolean
}

export function GenerateButton({ onClick, loading, disabled }: GenerateButtonProps) {
  return (
    <div className="mt-5">
      <button
        onClick={onClick}
        disabled={loading || disabled}
        className="w-full py-4 rounded-xl font-bold text-sm transition-all duration-300 relative overflow-hidden group"
        style={{
          background: disabled 
            ? '#1a1a1a' 
            : 'linear-gradient(135deg, #3b82f6, #2563eb)',
          color: disabled ? '#444' : '#fff',
          border: disabled ? '1px solid #222' : 'none',
          cursor: loading || disabled ? 'not-allowed' : 'pointer',
          opacity: loading ? 0.8 : 1,
          boxShadow: disabled ? 'none' : '0 4px 20px rgba(37, 99, 235, 0.4)',
          transform: loading ? 'scale(0.99)' : 'scale(1)',
        }}
      >
        <span className="flex items-center justify-center gap-2">
          {loading ? (
            <>
              <span 
                className="inline-block w-4 h-4 border-2 border-t-transparent rounded-full animate-spin"
                style={{ borderColor: '#fff', borderTopColor: 'transparent' }}
              />
              Generating...
            </>
          ) : (
            <>
              ✨ Generate Entry
              <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </>
          )}
        </span>
      </button>
    </div>
  )
}
