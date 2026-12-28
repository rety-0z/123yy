'use client'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ backgroundColor: '#080808' }}
    >
      <div
        className="max-w-md p-6 rounded-2xl"
        style={{
          backgroundColor: '#111',
          border: '1px solid #292929',
        }}
      >
        <h1
          className="text-xl font-bold mb-4"
          style={{ color: '#fff' }}
        >
          Something went wrong
        </h1>
        <p className="text-sm mb-4" style={{ color: '#888' }}>
          {error.message || 'An unexpected error occurred'}
        </p>
        <button
          onClick={() => reset()}
          className="w-full py-3 rounded-lg font-bold text-sm"
          style={{
            backgroundColor: '#f1f1f1',
            color: '#080808',
            border: '1px solid #eee',
          }}
        >
          Try again
        </button>
      </div>
    </div>
  )
}
