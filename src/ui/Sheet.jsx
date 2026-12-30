import React, { useEffect } from 'react'
import { X } from '../lib/icons'

// شیت پایین (Bottom Sheet) مثل اپ اصلی
// data-overlay: برای مدیریت دکمه برگشت اندروید
export default function Sheet({ open, onOpenChange, children }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onOpenChange?.(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onOpenChange])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50" data-overlay>
      <div className="fade-anim absolute inset-0 bg-black/80" onClick={() => onOpenChange?.(false)} />
      <div className="sheet-anim absolute inset-x-0 bottom-0 mx-auto flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border-t border-border/60 bg-card shadow-2xl">
        <div className="flex shrink-0 justify-center pt-2">
          <span className="h-1.5 w-10 rounded-full bg-muted-foreground/25" />
        </div>
        <button
          type="button"
          aria-label="بستن"
          onClick={() => onOpenChange?.(false)}
          className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </div>
    </div>
  )
}

export function SheetHeader({ className = '', children }) {
  return <div className={`shrink-0 px-4 pb-2 pt-3 ${className}`}>{children}</div>
}

export function SheetTitle({ className = '', children }) {
  return <h2 className={`font-heading text-base font-bold ${className}`}>{children}</h2>
}
