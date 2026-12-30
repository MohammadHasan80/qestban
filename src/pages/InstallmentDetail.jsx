import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ScreenHeader from '../components/ScreenHeader'
import InstallmentFormSheet from '../components/InstallmentFormSheet'
import AlertDialog from '../ui/AlertDialog'
import { useToast } from '../ui/Toast'
import { entities } from '../lib/store'
import { toFa, formatDate, statusFor, moneyWithUnit } from '../lib/format'
import { todayStr } from '../lib/jalaali'
import { User, CalendarDays, Pencil, Trash2, Paperclip, X } from '../lib/icons'
import { fileToReceiptDataUrl } from '../lib/image'

const toneClass = {
  danger: 'bg-destructive/10 text-destructive',
  warn: 'bg-accent/20 text-accent-foreground dark:text-accent',
  paid: 'bg-primary/10 text-primary',
  muted: 'bg-muted text-muted-foreground',
}

function Row({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-0.5 font-medium">{value}</p>
      </div>
    </div>
  )
}

export default function InstallmentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [viewerOpen, setViewerOpen] = useState(false)
  const receiptRef = useRef(null)

  // بستن نمایشگر رسید با کلید Esc
  useEffect(() => {
    if (!viewerOpen) return
    const onKey = (e) => e.key === 'Escape' && setViewerOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [viewerOpen])

  const load = useCallback(async () => {
    try {
      const it = entities.Installment.get(id)
      setItem(it)
      setNotFound(!it)
    } catch {
      setNotFound(true)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  async function togglePaid() {
    const paid = item.status !== 'paid'
    const patch = { status: paid ? 'paid' : 'unpaid', paid_date: paid ? todayStr() : '' }
    const prev = item
    setItem({ ...item, ...patch })
    try {
      entities.Installment.update(item.id, patch)
    } catch {
      setItem(prev)
      toast.error('تغییر وضعیت ذخیره نشد')
    }
  }

  function remove() {
    try {
      entities.Installment.delete(id)
      toast.success('قسط حذف شد')
      navigate('/installments')
    } catch {
      toast.error('حذف نشد، دوباره تلاش کن')
    }
  }

  async function onReceiptFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const url = await fileToReceiptDataUrl(file)
      entities.Installment.update(id, { receipt: url })
      load()
      toast.success('رسید افزوده شد')
    } catch (err) {
      if (String(err?.message) === 'too-big') toast.error('حجم تصویر رسید زیاد است')
      else toast.error('تصویر رسید خوانده نشد')
    }
  }

  function removeReceipt() {
    try {
      entities.Installment.update(id, { receipt: '' })
      setViewerOpen(false)
      load()
      toast.success('رسید حذف شد')
    } catch {
      toast.error('حذف رسید انجام نشد')
    }
  }

  if (loading)
    return (
      <div className="pt-4">
        <ScreenHeader title="جزئیات قسط" />
        <div className="h-40 animate-pulse rounded-3xl bg-muted" />
      </div>
    )

  if (notFound || !item)
    return (
      <div className="pt-4">
        <ScreenHeader title="جزئیات قسط" />
        <div className="rounded-2xl border border-dashed border-border py-14 text-center">
          <p className="font-semibold">این قسط پیدا نشد</p>
          <p className="mt-1 text-sm text-muted-foreground">ممکن است حذف شده باشد</p>
        </div>
      </div>
    )

  const paid = item.status === 'paid'
  const status = statusFor(item.due_date, paid)

  return (
    <div className="pt-4">
      <ScreenHeader title="جزئیات قسط" subtitle={item.person_name || 'خودم'} />

      <section className="rounded-3xl border border-border/70 bg-card p-5 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate font-heading text-xl font-bold">{item.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {item.total_count > 1 ? `قسط ${toFa(item.installment_no)} از ${toFa(item.total_count)}` : 'قسط تک'}
            </p>
          </div>
          <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${toneClass[status.tone]}`}>{status.text}</span>
        </div>

        <p className="num mt-4 font-heading text-3xl font-extrabold">{moneyWithUnit(item.amount)}</p>

        <div className="mt-5 space-y-3 border-t border-border/70 pt-4 text-sm">
          <Row icon={User} label="به نام" value={item.person_name || 'خودم'} />
          <Row icon={CalendarDays} label="سررسید" value={formatDate(item.due_date)} />
          {paid && item.paid_date ? <Row icon={CalendarDays} label="تاریخ پرداخت" value={formatDate(item.paid_date)} /> : null}
          {item.note ? <Row icon={Pencil} label="یادداشت" value={item.note} /> : null}
        </div>
      </section>

      <section className="mt-4 rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
        <h2 className="mb-3 flex items-center gap-1.5 font-heading text-base font-bold">
          <Paperclip className="h-4 w-4 text-muted-foreground" />
          رسید
        </h2>
        {item.receipt ? (
          <>
            <button type="button" onClick={() => setViewerOpen(true)} className="w-full active:scale-[0.99]" aria-label="مشاهده رسید">
              <img src={item.receipt} alt="رسید" className="max-h-72 w-full rounded-xl border border-border bg-muted object-contain" />
            </button>
            <button
              type="button"
              onClick={removeReceipt}
              className="mt-2.5 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 text-sm font-medium text-destructive"
            >
              <Trash2 className="h-4 w-4" />
              حذف رسید
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => receiptRef.current?.click()}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-background text-sm font-medium text-muted-foreground active:scale-[0.99]"
            >
              <Paperclip className="h-4 w-4" />
              افزودن عکس رسید
            </button>
            <input ref={receiptRef} type="file" accept="image/*" className="hidden" onChange={onReceiptFile} />
          </>
        )}
      </section>

      <div className="mt-4 space-y-2.5">
        <button
          type="button"
          onClick={togglePaid}
          className={`min-h-12 w-full rounded-2xl font-semibold shadow-lg transition active:scale-[0.99] ${
            paid ? 'border border-border bg-card text-foreground' : 'bg-primary text-primary-foreground'
          }`}
        >
          {paid ? 'برگرداندن به پرداخت‌نشده' : 'پرداخت شد'}
        </button>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl border border-border bg-card font-medium"
          >
            <Pencil className="h-4 w-4" />
            ویرایش
          </button>
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl border border-destructive/30 bg-destructive/5 font-medium text-destructive"
          >
            <Trash2 className="h-4 w-4" />
            حذف
          </button>
        </div>
      </div>

      <InstallmentFormSheet open={editOpen} onOpenChange={setEditOpen} installment={item} onSaved={load} />

      {viewerOpen && item.receipt && (
        <div
          className="fade-anim fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          data-overlay
          onClick={() => setViewerOpen(false)}
        >
          <img
            src={item.receipt}
            alt="رسید"
            className="max-h-full max-w-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            type="button"
            aria-label="بستن"
            onClick={() => setViewerOpen(false)}
            className="absolute left-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white active:scale-95"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      <AlertDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="حذف این قسط؟"
        description="این قسط برای همیشه حذف می‌شود و قابل بازگشت نیست."
        confirmLabel="حذف کن"
        onConfirm={remove}
      />
    </div>
  )
}
