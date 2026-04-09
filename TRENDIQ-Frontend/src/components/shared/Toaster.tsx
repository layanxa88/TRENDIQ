import React, { useState, useEffect, useCallback } from 'react'
import { ToastPayload, ToastType } from '../../hooks/useToast'

interface ToastItem {
  id: number
  message: string
  type: ToastType
  visible: boolean
}

let toastId = 0

const icons: Record<ToastType, React.ReactNode> = {
  success: (
    <svg className="w-4 h-4 text-green-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  ),
  error: (
    <svg className="w-4 h-4 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  info: (
    <svg className="w-4 h-4 text-blue-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
}

export const Toaster: React.FC = () => {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const dismiss = useCallback((id: number) => {
    setToasts(prev =>
      prev.map(t => t.id === id ? { ...t, visible: false } : t)
    )
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 300)
  }, [])

  useEffect(() => {
    const handler = (e: Event) => {
      const { message, type = 'success' } = (e as CustomEvent<ToastPayload>).detail
      const id = ++toastId
      setToasts(prev => [...prev, { id, message, type, visible: false }])
      // Trigger enter animation on next tick
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setToasts(prev => prev.map(t => t.id === id ? { ...t, visible: true } : t))
        })
      })
      setTimeout(() => dismiss(id), 3500)
    }
    window.addEventListener('app:toast', handler)
    return () => window.removeEventListener('app:toast', handler)
  }, [dismiss])

  if (toasts.length === 0) return null

  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className="pointer-events-auto"
          style={{
            transition: 'opacity 250ms ease, transform 250ms ease',
            opacity: toast.visible ? 1 : 0,
            transform: toast.visible ? 'translateY(0)' : 'translateY(-8px)',
          }}
        >
          <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-3 min-w-[220px] max-w-xs">
            {icons[toast.type]}
            <span className="text-sm text-gray-800 font-medium flex-1">{toast.message}</span>
            <button
              onClick={() => dismiss(toast.id)}
              className="text-gray-400 hover:text-gray-600 transition-colors ml-1"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
