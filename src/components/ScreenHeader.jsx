import React from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from '../lib/icons'

// هدر صفحات جزئیات: دکمه بازگشت + عنوان + زیرعنوان + اکشن
export default function ScreenHeader({ title, subtitle, action }) {
  const navigate = useNavigate()
  return (
    <header className="mb-4 flex items-center gap-2 pt-4">
      <button
        type="button"
        onClick={() => navigate(-1)}
        aria-label="بازگشت"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground transition active:scale-95"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <div className="min-w-0 flex-1">
        <h1 className="truncate font-heading text-lg font-bold">{title}</h1>
        {subtitle ? <p className="truncate text-sm text-muted-foreground">{subtitle}</p> : null}
      </div>
      {action}
    </header>
  )
}
