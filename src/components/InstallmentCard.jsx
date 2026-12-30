import React from 'react'
import { Link } from 'react-router-dom'
import { Check, Paperclip } from '../lib/icons'
import { toFa, formatDate, statusFor, formatMoney } from '../lib/format'

const toneClass = {
  paid: 'bg-primary/10 text-primary',
  danger: 'bg-destructive/10 text-destructive',
  warn: 'bg-accent/20 text-accent-foreground dark:text-accent',
  muted: 'bg-muted text-muted-foreground',
}

// کارت قسط — با حالت انتخاب برای پرداخت گروهی
export default function InstallmentCard({ item, onTogglePaid, selectable, selected, onSelect }) {
  const status = statusFor(item.due_date, item.status === 'paid')

  const body = (
    <>
      <p className="truncate font-semibold">{item.title}</p>
      <p className="mt-0.5 truncate text-sm text-muted-foreground">
        {item.person_name || 'خودم'}
        {item.total_count > 1 ? ` · قسط ${toFa(item.installment_no)} از ${toFa(item.total_count)}` : ''}
        {item.due_date ? ` · ${formatDate(item.due_date, { withYear: false })}` : ''}
      </p>
      <div className="mt-2 flex items-center gap-2">
        <span className="num text-sm font-bold">{formatMoney(item.amount)}</span>
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${toneClass[status.tone]}`}>{status.text}</span>
        {item.receipt ? <Paperclip className="h-3.5 w-3.5 shrink-0 text-muted-foreground" /> : null}
      </div>
    </>
  )

  return (
    <div
      className={`flex items-center gap-2 rounded-2xl border bg-card p-3.5 shadow-sm ${
        selected ? 'border-primary ring-1 ring-primary/30' : 'border-border/70'
      }`}
    >
      {selectable ? (
        <div
          role="checkbox"
          aria-checked={selected}
          aria-label={`انتخاب ${item.title}`}
          tabIndex={0}
          onClick={() => onSelect?.(item)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              onSelect?.(item)
            }
          }}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-xl text-right outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition ${
              selected ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background'
            }`}
          >
            {selected && <Check className="h-4 w-4" />}
          </span>
          <span className="min-w-0 flex-1">{body}</span>
        </div>
      ) : (
        <>
          <Link
            to={`/installments/${item.id}`}
            className="min-w-0 flex-1 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {body}
          </Link>
          <button
            type="button"
            onClick={() => onTogglePaid?.(item)}
            aria-label={item.status === 'paid' ? 'برگرداندن به پرداخت‌نشده' : 'علامت‌گذاری به عنوان پرداخت‌شده'}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition active:scale-95 ${
              item.status === 'paid'
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-background text-muted-foreground'
            }`}
          >
            <Check className="h-5 w-5" />
          </button>
        </>
      )}
    </div>
  )
}
