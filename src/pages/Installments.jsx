import React, { useMemo, useState } from 'react'
import { CheckCheck, Plus, X, Search, ReceiptText } from '../lib/icons'
import useInstallments from '../hooks/useInstallments'
import InstallmentCard from '../components/InstallmentCard'
import InstallmentFormSheet from '../components/InstallmentFormSheet'
import { useToast } from '../ui/Toast'
import PaidConfirm from '../ui/PaidConfirm'
import { toFa, moneyWithUnit } from '../lib/format'
import { daysFromToday } from '../lib/jalaali'

const FILTERS = [
  { key: 'all', label: 'همه' },
  { key: 'unpaid', label: 'پرداخت‌نشده' },
  { key: 'overdue', label: 'معوق' },
  { key: 'paid', label: 'پرداخت‌شده' },
]

function SelectionBar({ count, amount, busy, onConfirm, onCancel }) {
  return (
    <div
      className="fixed inset-x-3 z-40 mx-auto flex max-w-md items-center gap-2 rounded-2xl border border-border/60 bg-card/95 p-2 shadow-[0_10px_36px_-8px_rgba(0,0,0,0.3)] backdrop-blur-xl"
      style={{ bottom: 'calc(84px + max(0px, env(safe-area-inset-bottom, 0px) - 8px))' }}
    >
      <button
        type="button"
        onClick={onCancel}
        aria-label="لغو انتخاب"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground"
      >
        <X className="h-5 w-5" />
      </button>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{toFa(count)} قسط انتخاب شده</p>
        <p className="num truncate text-sm text-muted-foreground">{moneyWithUnit(amount)}</p>
      </div>
      <button
        type="button"
        onClick={onConfirm}
        disabled={busy || count === 0}
        className="flex min-h-11 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-60"
      >
        <CheckCheck className="h-4 w-4" />
        پرداخت شد
      </button>
    </div>
  )
}

export default function Installments() {
  const { items, loading, reload, togglePaid, markPaidMany } = useInstallments()
  const toast = useToast()
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [selectMode, setSelectMode] = useState(false)
  const [selected, setSelected] = useState([])
  const [busy, setBusy] = useState(false)
  const [paidConfirm, setPaidConfirm] = useState(null)

  const filtered = useMemo(() => {
    const q = search.trim()
    return items.filter((x) => {
      if (filter === 'unpaid' && x.status === 'paid') return false
      if (filter === 'paid' && x.status !== 'paid') return false
      if (filter === 'overdue' && (x.status === 'paid' || daysFromToday(x.due_date) >= 0)) return false
      if (q && !`${x.title} ${x.person_name || ''}`.includes(q)) return false
      return true
    })
  }, [items, filter, search])

  const selectedAmount = useMemo(
    () => filtered.filter((x) => selected.includes(x.id)).reduce((s, x) => s + (x.amount || 0), 0),
    [filtered, selected]
  )
  const allSelected = filtered.length > 0 && filtered.every((x) => selected.includes(x.id))

  async function onToggle(item) {
    const wasUnpaid = item.status !== 'paid'
    try {
      await togglePaid(item)
      if (wasUnpaid) setPaidConfirm(item)
    } catch {
      toast.error('تغییر وضعیت ذخیره نشد')
    }
  }

  function toggleSelect(item) {
    setSelected((s) => (s.includes(item.id) ? s.filter((x) => x !== item.id) : [...s, item.id]))
  }

  function exitSelect() {
    setSelectMode(false)
    setSelected([])
  }

  async function confirmMany() {
    if (selected.length === 0) return
    setBusy(true)
    try {
      await markPaidMany(selected)
      toast.success(`${toFa(selected.length)} قسط پرداخت‌شده شد`)
      exitSelect()
    } catch {
      toast.error('ثبت پرداخت انجام نشد')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="pt-4">
      <header className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">اقساط</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">{toFa(items.length)} قسط ثبت شده</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => (selectMode ? exitSelect() : setSelectMode(true))}
            aria-label={selectMode ? 'پایان انتخاب' : 'انتخاب چند قسط'}
            className={`flex h-11 items-center gap-1.5 rounded-full border px-3 text-sm font-medium transition active:scale-95 ${
              selectMode ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-background text-muted-foreground'
            }`}
          >
            {selectMode ? <X className="h-4 w-4" /> : <CheckCheck className="h-4 w-4" />}
            {selectMode ? 'بستن' : 'انتخاب'}
          </button>
          <button
            type="button"
            onClick={() => setFormOpen(true)}
            aria-label="ثبت قسط جدید"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition active:scale-95"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </header>

      <div className="relative mb-3">
        <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="جستجو در عنوان یا نام شخص"
          className="min-h-12 w-full rounded-xl border border-input bg-background pr-10 pl-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => {
              setFilter(f.key)
              setSelected([])
            }}
            className={`min-h-11 shrink-0 rounded-full border px-4 text-sm transition ${
              filter === f.key
                ? 'border-primary bg-primary font-semibold text-primary-foreground'
                : 'border-border bg-background text-muted-foreground'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {selectMode && filtered.length > 0 && (
        <button
          type="button"
          onClick={() => setSelected(allSelected ? [] : filtered.map((x) => x.id))}
          className="mb-3 flex min-h-11 w-full items-center justify-between rounded-xl border border-border bg-background px-3 text-sm"
        >
          <span className="font-medium">{allSelected ? 'لغو انتخاب همه' : 'انتخاب همه'}</span>
          <span className="text-muted-foreground">{toFa(selected.length)} انتخاب شده</span>
        </button>
      )}

      {loading ? (
        <div className="space-y-2.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-14 text-center">
          <ReceiptText className="h-9 w-9 text-muted-foreground/60" />
          <p className="mt-3 font-semibold">قسطی پیدا نشد</p>
          <p className="mt-1 text-sm text-muted-foreground">با دکمه بالا اولین قسطت را ثبت کن</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((item) => (
            <InstallmentCard
              key={item.id}
              item={item}
              onTogglePaid={onToggle}
              selectable={selectMode}
              selected={selected.includes(item.id)}
              onSelect={toggleSelect}
            />
          ))}
        </div>
      )}

      {selectMode && <SelectionBar count={selected.length} amount={selectedAmount} busy={busy} onConfirm={confirmMany} onCancel={exitSelect} />}

      <InstallmentFormSheet open={formOpen} onOpenChange={setFormOpen} onSaved={reload} />
      <PaidConfirm data={paidConfirm} onClose={() => setPaidConfirm(null)} />
    </div>
  )
}
