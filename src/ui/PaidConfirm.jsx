import React, { useEffect } from 'react'
import { CircleCheckBig, CalendarDays } from '../lib/icons'
import { formatMoney, formatDate, toFa } from '../lib/format'

// دیالوگ «قسط پرداخت شد» — بعد از علامت‌گذاری پرداخت
// نشان می‌دهد کدام قسط (شماره در طرح) و در کدام ماه سررسید تأیید شد
export default function PaidConfirm({ data, onClose }) {
  useEffect(() => {
    if (!data) return
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [data, onClose])

  if (!data) return null
  const which = data.total_count > 1 ? `قسط ${toFa(data.installment_no || 1)} از ${toFa(data.total_count)}` : 'قسط تک'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" data-overlay>
      <div className="fade-anim absolute inset-0 bg-black/80" onClick={() => onClose?.()} />
      <div className="dialog-anim relative w-full max-w-sm rounded-3xl border border-border bg-card p-6 text-center shadow-2xl">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
          <CircleCheckBig className="h-8 w-8" />
        </span>
        <h2 className="mt-4 font-heading text-lg font-bold">قسط پرداخت شد</h2>
        <p className="mt-1 truncate text-sm font-medium">{data.title}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">{which}</p>
        <p className="mt-1.5 flex items-center justify-center gap-1 text-sm text-muted-foreground">
          <CalendarDays className="h-4 w-4" />
          سررسید {formatDate(data.due_date)}
        </p>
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
