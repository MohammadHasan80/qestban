import React, { useEffect } from 'react'

// دیالوگ تأیید (دکمه‌ها راست‌به‌چپ مثل اپ اصلی)
export default function AlertDialog({ open, onOpenChange, title, description, confirmLabel = 'تأیید', onConfirm, destructive = true }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onOpenChange?.(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onOpenChange])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" data-overlay>
      <div className="fade-anim absolute inset-0 bg-black/80" onClick={() => onOpenChange?.(false)} />
      <div className="dialog-anim relative w-full max-w-sm rounded-xl border border-border bg-card p-6 shadow-2xl">
        <h2 className="text-right font-heading text-base font-bold">{title}</h2>
        {description ? <p className="mt-1.5 text-right text-sm leading-6 text-muted-foreground">{description}</p> : null}
        <div className="mt-5 flex flex-row-reverse gap-2">
          <button
            type="button"
            onClick={() => onOpenChange?.(false)}
            className="flex min-h-10 flex-1 items-center justify-center rounded-lg border border-border bg-background text-sm font-medium transition active:scale-95"
          >
            انصراف
          </button>
          <button
            type="button"
            onClick={() => { onConfirm?.(); onOpenChange?.(false) }}
            className={`flex min-h-10 flex-1 items-center justify-center rounded-lg text-sm font-semibold text-white transition active:scale-95 ${
              destructive ? 'bg-destructive hover:bg-destructive/90' : 'bg-primary text-primary-foreground hover:bg-primary/90'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
