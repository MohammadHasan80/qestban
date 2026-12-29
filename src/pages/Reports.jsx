import React, { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { CircleCheck, TriangleAlert, Wallet, ReceiptText } from '../lib/icons'
import useInstallments from '../hooks/useInstallments'
import { MonthlyBarChart, DebtDonut } from '../components/charts'
import { computeTotals, monthlyBuckets } from '../lib/stats'
import { compactMoney, toFa } from '../lib/format'

function StatCard({ icon: Icon, label, amount, tone = 'muted' }) {
  const color = tone === 'danger' ? 'text-destructive' : tone === 'primary' ? 'text-primary' : 'text-foreground'
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-3.5 shadow-sm">
      <Icon className={`h-4 w-4 ${color}`} />
      <p className={`num mt-2 font-heading text-lg font-bold leading-tight ${color}`}>{compactMoney(amount)}</p>
      <p className="mt-1 text-sm text-muted-foreground">{label}</p>
    </div>
  )
}

export default function Reports() {
  const { items, loading } = useInstallments()
  const totals = useMemo(() => computeTotals(items), [items])
  const buckets = useMemo(() => monthlyBuckets(items, 6), [items])

  return (
    <div className="space-y-5 pt-4">
      <header>
        <h1 className="font-heading text-2xl font-bold tracking-tight">گزارش</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">قسط‌های هر ماه و میزان پرداخت‌ها</p>
      </header>

      {loading ? (
        <div className="space-y-3">
          <div className="h-28 animate-pulse rounded-2xl bg-muted" />
          <div className="h-64 animate-pulse rounded-2xl bg-muted" />
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-14 text-center">
          <ReceiptText className="h-9 w-9 text-muted-foreground/60" />
          <p className="mt-3 font-semibold">هنوز قسطی ثبت نشده</p>
          <p className="mt-1 text-sm text-muted-foreground">با ثبت اولین قسط، گزارش ماهانه ساخته می‌شود</p>
          <Link
            to="/installments"
            className="mt-4 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            رفتن به اقساط
          </Link>
        </div>
      ) : (
        <>
          <section className="grid grid-cols-3 gap-3">
            <StatCard icon={CircleCheck} label="پرداخت‌شده" amount={totals.paid} tone="primary" />
            <StatCard icon={Wallet} label="مانده" amount={totals.remaining} />
            <StatCard icon={TriangleAlert} label="معوق" amount={totals.overdue} tone="danger" />
          </section>

          <section className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
            <div className="mb-1 flex items-center justify-between gap-2">
              <h2 className="font-heading text-base font-bold">قسط هر ماه</h2>
              <span className="text-xs text-muted-foreground">میلیون تومان</span>
            </div>
            <div className="mb-3 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-primary" />
                پرداخت‌شده
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-accent" />
                مانده
              </span>
            </div>
            {buckets.length > 0 ? <MonthlyBarChart rows={buckets} /> : <p className="py-8 text-center text-sm text-muted-foreground">سررسید معتبری برای نمودار نیست</p>}
          </section>

          <section className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
            <h2 className="mb-3 font-heading text-base font-bold">وضعیت کل بدهی</h2>
            <DebtDonut paid={totals.paid} remaining={totals.remaining} progress={totals.progress} />
            <p className="mt-3 border-t border-border/70 pt-3 text-sm text-muted-foreground">
              از مجموع <span className="num font-semibold text-foreground">{compactMoney(totals.total)}</span>،{' '}
              <span className="num font-semibold text-foreground">{toFa(totals.paidCount)}</span> قسط پرداخت شده است.
            </p>
          </section>
        </>
      )}
    </div>
  )
}
