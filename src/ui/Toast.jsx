import React, { createContext, useCallback, useContext, useRef, useState } from 'react'
import { CircleCheckBig, CircleX, Info } from '../lib/icons'

const ToastContext = createContext({ success: () => {}, error: () => {}, info: () => {} })
export const useToast = () => useContext(ToastContext)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)

  const push = useCallback((message, variant) => {
    const id = ++idRef.current
    setToasts((t) => [...t, { id, message, variant }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200)
  }, [])

  const api = {
    success: (m) => push(m, 'success'),
    error: (m) => push(m, 'error'),
    info: (m) => push(m, 'info'),
  }

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 bottom-24 z-[100] flex flex-col items-center gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="toast-anim pointer-events-auto flex w-full max-w-sm items-center gap-2.5 rounded-xl border border-border/60 bg-card/95 px-4 py-3 text-sm shadow-[0_10px_36px_-8px_rgba(0,0,0,0.35)] backdrop-blur-xl"
          >
            {t.variant === 'success' && <CircleCheckBig className="h-4 w-4 shrink-0 text-primary" />}
            {t.variant === 'error' && <CircleX className="h-4 w-4 shrink-0 text-destructive" />}
            {t.variant === 'info' && <Info className="h-4 w-4 shrink-0 text-muted-foreground" />}
            <span className="min-w-0 flex-1">{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
