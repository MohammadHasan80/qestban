import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarClock, TriangleAlert, CircleCheck, ChartColumn, Plus, ChevronLeft, Wallet } from '../lib/icons'
import useInstallments from '../hooks/useInstallments'
import InstallmentCard from '../components/InstallmentCard'
import InstallmentFormSheet from '../components/InstallmentFormSheet'
import { toFa, formatMoney, moneyWithUnit, numberToWords } from '../lib/format'
import { daysFromToday } from '../lib/jalaali'
import { computeTotals, thisMonthSummary } from '../lib/stats'
import { useToast } from '../ui/Toast'
import PaidConfirm from '../ui/PaidConfirm'
import { isNativeApp, nativeNotificationsEnabled, syncNativeReminders } from '../lib/reminders'

function StatCard({ icon: Icon, label, value, tone = 'muted' }) {
  const color = tone === 'danger' ? 'text-destructive' : tone === 'primary' ? 'text-primary' : 'text-foreground'
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-3.5 shadow-sm">
      <Icon className={`h-4 w-4 ${color}`} />
      <p className={`num mt-2 font-heading text-xl font-bold ${color}`}>{value}</p>
      <p className="mt-0.5 text-sm text-muted-foreground">{label}</p>
    </div>
  )
}

export default function Home() {
  const toast = useToast()
  const { items, loading, reload, togglePaid } = useInstallments()
  const [formOpen, setFormOpen] = useState(false)
  const [paidConfirm, setPaidConfirm] = useState(null)

  const { unpaid, paid, overdue, upcoming, progress, remaining } = useMemo(() => {
    const n = items.filter((x) => x.status !== 'paid')
    const sorted = [...n].sort((a, b) => (a.due_date || '').localeCompare(b.due_date || ''))
    return {
      unpaid: n,
      paid: items.filter((x) => x.status === 'paid'),
      overdue: sorted.filter((x) => daysFromToday(x.due_date) < 0),
      upcoming: sorted.slice(0, 5),
      progress: computeTotals(items).progress,
      remaining: computeTotals(items).remaining,
    }
  }, [items])

  const month = useMemo(() => thisMonthSummary(items), [items])

  // همگام‌سازی خودکار یادآوری‌های بومی اندروید با داده‌های فعلی
  useEffect(() => {
    if (isNativeApp() && nativeNotificationsEnabled()) {
      try {
        syncNativeReminders(items)
      } catch {}
    }
  }, [items])

  useEffect(() => {
    // یادآوری روزانه اعلان مرورگر (اگر اجازه داده شده باشد)
    if (!('Notification' in window) || Notification.permission !== 'granted') return
    const now = new Date()
    const key = `qestban-due-${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`
    if (localStorage.getItem(key)) return
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    const due = items.filter((x) => x.status !== 'paid' && x.due_date && x.due_date <= today)
    if (due.length) {
      try {
        new Notification('قسط‌بان', { body: `${toFa(due.length)} قسط سررسید شده داری`, tag: 'qestban-due' })
        localStorage.setItem(key, '1')
      } catch {}
    }
  }, [items])

  async function onToggle(item) {
    const wasUnpaid = item.status !== 'paid'
    try {
      await togglePaid(item)
      if (wasUnpaid) setPaidConfirm(item)
    } catch {
      toast.error('تغییر وضعیت ذخیره نشد')
    }
  }

  return (
    <div className="space-y-5 pt-4">
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">'سلام 👋'</p>
          <h1 className="font-heading text-2xl font-bold tracking-tight">خلاصه اقساط</h1>
        </div>
        <span className="rounded-full bg-secondary px-3 py-1.5 text-sm font-medium text-secondary-foreground">قسط‌بان</span>
      </header>

      <section className="relative overflow-hidden rounded-[28px] bg-primary p-6 text-primary-foreground shadow-[0_18px_40px_-18px_rgba(15,92,77,0.8)]">
        <div className="pointer-events-none absolute -left-10 -top-14 h-40 w-40 rounded-full bg-primary-foreground/10" />
        <div className="pointer-events-none absolute -bottom-16 -right-6 h-44 w-44 rounded-full bg-primary-foreground/5" />
        <div className="relative">
          <div className="flex items-center gap-2 text-sm opacity-80">
            <Wallet className="h-4 w-4" />
            مانده کل اقساط
          </div>
          <p className="num mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1 font-heading text-[34px] font-extrabold leading-none">
            <span>{formatMoney(remaining)}</span>
            <span className="text-base font-medium opacity-80">تومان</span>
          </p>
          <p className="mt-2 text-sm leading-6 opacity-75">{numberToWords(remaining)} تومان</p>

          <div className="mt-5">
            <div className="mb-1.5 flex items-center justify-between text-sm opacity-90">
              <span>
                {toFa(paid.length)} از {toFa(items.length)} قسط پرداخت شده
              </span>
              <span className="num">{toFa(progress)}٪</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-primary-foreground/20">
              <div className="h-full rounded-full bg-primary-foreground transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-primary-foreground/15 pt-4">
            <div>
              <p className="text-sm opacity-75">این ماه ({month.label})</p>
              <p className="num mt-1 text-base font-bold">{moneyWithUnit(month.unpaid + month.paid)}</p>
            </div>
            <div>
              <p className="text-sm opacity-75">از این ماه پرداخت‌شده</p>
              <p className="num mt-1 text-base font-bold">{moneyWithUnit(month.paid)}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-3 gap-3">
        <StatCard icon={CalendarClock} label="پیش رو" value={toFa(unpaid.length)} />
        <StatCard icon={TriangleAlert} label="معوق" value={toFa(overdue.length)} tone="danger" />
        <StatCard icon={CircleCheck} label="پرداخت‌شده" value={toFa(paid.length)} tone="primary" />
      </section>

      {overdue.length > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-destructive/25 bg-destructive/5 p-4">
          <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
          <p className="text-sm leading-6">
            <span className="font-semibold">{toFa(overdue.length)} قسط معوق</span> داری. برای جلوگیری از جریمه، زودتر پرداختش کن.
          </p>
        </div>
      )}

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-heading text-lg font-bold">سررسیدهای پیش رو</h2>
          {upcoming.length > 0 && (
            <Link to="/installments" className="flex items-center gap-0.5 text-sm font-medium text-primary">
              همه
              <ChevronLeft className="h-4 w-4" />
            </Link>
          )}
        </div>
        {loading ? (
          <div className="space-y-2.5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-24 animate-pulse rounded-2xl bg-muted" />
            ))}
          </div>
        ) : upcoming.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border py-12 text-center">
            <p className="font-semibold">قسطی برای پرداخت نیست</p>
            <p className="mt-1 text-sm text-muted-foreground">اولین قسطت را ثبت کن</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {upcoming.map((item) => (
              <InstallmentCard key={item.id} item={item} onTogglePaid={onToggle} />
            ))}
          </div>
        )}
      </section>

      <Link to="/reports" className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <ChartColumn className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">گزارش ماهانه</span>
          <span className="mt-0.5 block text-sm text-muted-foreground">نمودار قسط هر ماه و پرداخت‌ها</span>
        </span>
        <ChevronLeft className="h-5 w-5 shrink-0 text-muted-foreground" />
      </Link>

      <button
        type="button"
        onClick={() => setFormOpen(true)}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 font-semibold text-primary-foreground shadow-lg transition active:scale-[0.99]"
      >
        <Plus className="h-5 w-5" />
        ثبت قسط جدید
      </button>

      <InstallmentFormSheet open={formOpen} onOpenChange={setFormOpen} onSaved={reload} />
      <PaidConfirm data={paidConfirm} onClose={() => setPaidConfirm(null)} />
    </div>
  )
}
