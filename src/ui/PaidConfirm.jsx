import React, { useEffect } from 'react'
import { CircleCheckBig } from '../lib/icons'
import { formatMoney } from '../lib/format'

// دیالوگ «قسط پرداخت شد» — بعد از علامت‌گذاری پرداخت
export default function PaidConfirm({ data, onClose }) {
  useEffect(() => {
    if (!data) return
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [data, onClose])

  if (!data) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" data-overlay>
      <div className="fade-anim absolute inset-0 bg-black/80" onClick={() => onClose?.()} />
      <div className="dialog-anim relative w-full max-w-sm rounded-3xl border border-border bg-card p-6 text-center shadow-2xl">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
          <CircleCheckBig className="h-8 w-8" />
        </span>
        <h2 className="mt-4 font-heading text-lg font-bold">قسط پرداخت شد</h2>
        <p className="mt-1 truncate text-sm text-muted-foreground">{data.title}</p>
        <p className="num mt-3 font-heading text-2xl font-extrabold leading-tight text-primary">
          {formatMoney(data.amount)}
          <span className="mr-1 text-sm font-medium">تومان</span>
        </p>
        <button
          type="button"
          onClick={() => onClose?.()}
          className="mt-5 min-h-12 w-full rounded-2xl bg-primary font-semibold text-primary-foreground shadow-lg transition active:scale-[0.99]"
        >
          باشه
        </button>
      </div>
    </div>
  )
}
