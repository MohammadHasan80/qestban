import React, { useEffect, useMemo, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from '../lib/icons'
import { toJalaali, jalaaliToStr, jalaaliMonthLength, firstWeekdayOfMonth, todayStr } from '../lib/jalaali'
import { JALALI_MONTHS, WEEKDAYS, toFa, formatDate } from '../lib/format'
import Sheet, { SheetHeader, SheetTitle } from './Sheet'

// انتخاب تاریخ شمسی مثل اپ اصلی
// دکمه‌ی انتخاب همیشه نمایش داده می‌شود و تقویم در شیت پایین باز می‌شود
export default function JalaliDatePicker({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const initial = toJalaali(value) || toJalaali(todayStr())
  const [view, setView] = useState({ jy: initial.jy, jm: initial.jm })

  useEffect(() => {
    if (!open) return
    const j = toJalaali(value) || toJalaali(todayStr())
    setView({ jy: j.jy, jm: j.jm })
  }, [open, value])

  const today = todayStr()
  const lead = firstWeekdayOfMonth(view.jy, view.jm)
  const len = jalaaliMonthLength(view.jy, view.jm)

  const cells = useMemo(() => {
    const arr = []
    for (let i = 0; i < lead; i++) arr.push(null)
    for (let d = 1; d <= len; d++) arr.push(d)
    return arr
  }, [lead, len])

  const shift = (n) => {
    const total = view.jy * 12 + (view.jm - 1) + n
    setView({ jy: Math.floor(total / 12), jm: (total % 12) + 1 })
  }

  return (
    <>
      <button
        type="button"
        aria-label="انتخاب تاریخ"
        onClick={() => setOpen(true)}
        className="flex min-h-12 w-full items-center justify-between rounded-xl border border-input bg-background px-3 text-right text-sm"
      >
        <span className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-muted-foreground" />
          {value ? formatDate(value) : 'انتخاب تاریخ'}
        </span>
        <ChevronRight className="h-4 w-4 text-muted-foreground" />
      </button>

      <Sheet open={open} onOpenChange={setOpen}>
        <div className="px-4 pb-8">
          <SheetHeader className="px-0 pb-2">
            <SheetTitle className="text-right text-base">انتخاب تاریخ</SheetTitle>
          </SheetHeader>

          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <button type="button" onClick={() => shift(-12)} aria-label="سال قبل" className="flex h-11 w-9 items-center justify-center rounded-lg text-muted-foreground active:bg-muted">
                <ChevronsRight className="h-5 w-5" />
              </button>
              <button type="button" onClick={() => shift(-1)} aria-label="ماه قبل" className="flex h-11 w-9 items-center justify-center rounded-lg text-muted-foreground active:bg-muted">
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
            <p className="font-heading text-base font-bold">
              {JALALI_MONTHS[view.jm - 1]} {toFa(view.jy)}
            </p>
            <div className="flex items-center">
              <button type="button" onClick={() => shift(1)} aria-label="ماه بعد" className="flex h-11 w-9 items-center justify-center rounded-lg text-muted-foreground active:bg-muted">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button type="button" onClick={() => shift(12)} aria-label="سال بعد" className="flex h-11 w-9 items-center justify-center rounded-lg text-muted-foreground active:bg-muted">
                <ChevronsLeft className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="mt-2 grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((d) => (
              <div key={d} className="py-1 text-xs font-medium text-muted-foreground">
                {d}
              </div>
            ))}
            {cells.map((day, i) => {
              if (day === null) return <div key={`empty-${i}`} />
              const iso = jalaaliToStr(view.jy, view.jm, day)
              return (
                <button
                  type="button"
                  key={iso}
                  onClick={() => {
                    onChange(iso)
                    setOpen(false)
                  }}
                  className={`flex h-11 items-center justify-center rounded-xl text-sm transition ${
                    iso === value
                      ? 'bg-primary font-bold text-primary-foreground'
                      : iso === today
                        ? 'bg-secondary font-bold text-secondary-foreground'
                        : 'hover:bg-muted active:bg-muted'
                  }`}
                >
                  {toFa(day)}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              onChange(today)
              setOpen(false)
            }}
            className="mt-4 min-h-11 w-full rounded-xl bg-secondary text-sm font-semibold text-secondary-foreground"
          >
            امروز
          </button>
        </div>
      </Sheet>
    </>
  )
}
