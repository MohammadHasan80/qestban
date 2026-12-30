import React, { useEffect, useRef, useState } from 'react'
import Sheet, { SheetHeader, SheetTitle } from '../ui/Sheet'
import JalaliDatePicker from '../ui/JalaliDatePicker'
import { Minus, Plus, Paperclip, X } from '../lib/icons'
import { entities } from '../lib/store'
import { useToast } from '../ui/Toast'
import { toFa, compactMoney, formatMoney, parseDigits } from '../lib/format'
import { todayStr, addJalaaliMonths } from '../lib/jalaali'
import { fileToReceiptDataUrl } from '../lib/image'

const EMPTY = { title: '', personName: 'خودم', amount: '', count: '1', interval: '1', dueDate: '', note: '', receipt: '' }

const inputCls =
  'h-12 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'

function Field({ label, hint, children }) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label className="text-sm font-medium">{label}</label>
        {hint ? <span className="num text-xs text-muted-foreground">{hint}</span> : null}
      </div>
      {children}
    </div>
  )
}

const onlyDigits = (s, max = 2) => s.replace(/[^\d]/g, '').slice(0, max)
const clamp = (s, min, max) => {
  const n = parseInt(s, 10)
  if (!Number.isFinite(n)) return String(min)
  return String(Math.min(max, Math.max(min, n)))
}

// فرم ثبت/ویرایش قسط — مثل اپ اصلی (چندقسطی با plan_id + رسید)
export default function InstallmentFormSheet({ open, onOpenChange, installment, presetPerson, onSaved }) {
  const toast = useToast()
  const [form, setForm] = useState(EMPTY)
  const [contacts, setContacts] = useState([])
  const [busy, setBusy] = useState(false)
  const receiptRef = useRef(null)
  const isEdit = !!installment

  useEffect(() => {
    if (!open) return
    setForm(
      installment
        ? {
            title: installment.title || '',
            personName: installment.person_name || 'خودم',
            amount: String(installment.amount ?? ''),
            count: String(installment.total_count || 1),
            interval: '1',
            dueDate: installment.due_date || todayStr(),
            note: installment.note || '',
            receipt: installment.receipt || '',
          }
        : { ...EMPTY, dueDate: todayStr(), personName: presetPerson || 'خودم' }
    )
    setContacts(entities.Contact.list())
  }, [open, installment, presetPerson])

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))
  const amount = parseDigits(form.amount)
  const count = Math.min(60, Math.max(1, parseInt(form.count, 10) || 1))
  const interval = Math.min(36, Math.max(1, parseInt(form.interval, 10) || 1))

  async function onReceiptFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const url = await fileToReceiptDataUrl(file)
      set('receipt', url)
    } catch (err) {
      if (String(err?.message) === 'too-big') toast.error('حجم تصویر رسید زیاد است')
      else toast.error('تصویر رسید خوانده نشد')
    }
  }

  async function resolvePerson(name) {
    const trimmed = (name || '').trim()
    if (!trimmed || trimmed === 'خودم') return { id: '', name: 'خودم' }
    const existing = contacts.find((c) => (c.name || '').trim() === trimmed)
    if (existing) return { id: existing.id, name: existing.name }
    const created = entities.Contact.create({ name: trimmed, phone: '', note: '' })
    return { id: created.id, name: created.name }
  }

  async function save() {
    if (!form.title.trim()) return toast.error('عنوان قسط را وارد کن')
    if (amount <= 0) return toast.error('مبلغ قسط را وارد کن')
    setBusy(true)
    try {
      const person = await resolvePerson(form.personName)
      if (isEdit) {
        entities.Installment.update(installment.id, {
          title: form.title.trim(),
          person_id: person.id,
          person_name: person.name,
          amount,
          due_date: form.dueDate,
          note: form.note.trim(),
          receipt: form.receipt,
        })
      } else {
        const planId = count > 1 ? crypto.randomUUID() : ''
        entities.Installment.bulkCreate(
          Array.from({ length: count }, (_, i) => ({
            title: form.title.trim(),
            person_id: person.id,
            person_name: person.name,
            amount,
            due_date: addJalaaliMonths(form.dueDate, i * interval),
            status: 'unpaid',
            note: form.note.trim(),
            plan_id: planId,
            installment_no: i + 1,
            total_count: count,
            receipt: i === 0 ? form.receipt : '',
          }))
        )
      }
      onSaved?.()
      onOpenChange?.(false)
      toast.success(isEdit ? 'قسط ویرایش شد' : 'قسط ثبت شد')
    } catch (err) {
      const quota = err && (err.name === 'QuotaExceededError' || /quota/i.test(String(err?.message || '')))
      toast.error(quota ? 'حجم داده‌ها پر شده؛ رسیدهای کمتری نگه دار' : 'ذخیره نشد، دوباره تلاش کن')
    } finally {
      setBusy(false)
    }
  }

  const personChips = ['خودم', ...contacts.map((c) => c.name).filter(Boolean)]

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8">
        <SheetHeader className="px-0 pb-3">
          <SheetTitle className="text-right text-base">{isEdit ? 'ویرایش قسط' : 'ثبت قسط جدید'}</SheetTitle>
        </SheetHeader>

        <div className="space-y-4">
          <Field label="عنوان">
            <input
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              placeholder="مثلا وام مسکن"
              className={inputCls}
            />
          </Field>

          <Field label="به نام کی؟">
            <input
              value={form.personName}
              onChange={(e) => set('personName', e.target.value)}
              placeholder="خودم یا نام شخص"
              className={inputCls}
            />
            <div className="mt-2 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {personChips.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => set('personName', name)}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-sm transition ${
                    form.personName === name
                      ? 'border-primary bg-primary/10 font-semibold text-primary'
                      : 'border-border bg-background text-muted-foreground'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </Field>

          <Field label="مبلغ هر قسط (تومان)" hint={amount > 0 ? compactMoney(amount) : ''}>
            <input
              value={form.amount}
              onChange={(e) => set('amount', e.target.value.replace(/[^\d]/g, ''))}
              inputMode="numeric"
              placeholder="۰"
              dir="ltr"
              className={`${inputCls} num text-left`}
            />
          </Field>

          {!isEdit && (
            <Field label="تعداد اقساط" hint={`حداکثر ${toFa(60)}`}>
              <div className="flex items-center justify-between rounded-xl border border-input bg-background px-2">
                <button
                  type="button"
                  onClick={() => set('count', String(Math.max(1, count - 1)))}
                  aria-label="کاهش تعداد"
                  className="flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground active:bg-muted"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  value={form.count}
                  onChange={(e) => set('count', onlyDigits(e.target.value, 2))}
                  onBlur={() => set('count', clamp(form.count, 1, 60))}
                  inputMode="numeric"
                  aria-label="تعداد اقساط"
                  placeholder="۱"
                  className="num h-11 w-20 bg-transparent text-center font-heading text-lg font-bold outline-none"
                />
                <button
                  type="button"
                  onClick={() => set('count', String(Math.min(60, count + 1)))}
                  aria-label="افزایش تعداد"
                  className="flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground active:bg-muted"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </Field>
          )}

          {!isEdit && count > 1 && (
            <Field label="فاصله بین اقساط (ماه)" hint={`هر ${toFa(interval)} ماه یک قسط`}>
              <div className="flex items-center justify-between rounded-xl border border-input bg-background px-2">
                <button
                  type="button"
                  onClick={() => set('interval', String(Math.max(1, interval - 1)))}
                  aria-label="کاهش فاصله"
                  className="flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground active:bg-muted"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  value={form.interval}
                  onChange={(e) => set('interval', onlyDigits(e.target.value, 2))}
                  onBlur={() => set('interval', clamp(form.interval, 1, 36))}
                  inputMode="numeric"
                  aria-label="فاصله بین اقساط به ماه"
                  placeholder="۱"
                  className="num h-11 w-20 bg-transparent text-center font-heading text-lg font-bold outline-none"
                />
                <button
                  type="button"
                  onClick={() => set('interval', String(Math.min(36, interval + 1)))}
                  aria-label="افزایش فاصله"
                  className="flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground active:bg-muted"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </Field>
          )}

          <Field label={count > 1 && !isEdit ? 'تاریخ اولین سررسید' : 'تاریخ سررسید'}>
            <JalaliDatePicker value={form.dueDate} onChange={(v) => set('dueDate', v)} />
          </Field>

          <Field label="رسید (اختیاری)">
            {form.receipt ? (
              <div className="relative">
                <img src={form.receipt} alt="رسید" className="h-40 w-full rounded-xl border border-border bg-muted object-cover" />
                <button
                  type="button"
                  onClick={() => set('receipt', '')}
                  aria-label="حذف رسید"
                  className="absolute left-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white active:scale-95"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => receiptRef.current?.click()}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-background text-sm font-medium text-muted-foreground active:scale-[0.99]"
              >
                <Paperclip className="h-4 w-4" />
                افزودن عکس رسید
              </button>
            )}
            <input ref={receiptRef} type="file" accept="image/*" className="hidden" onChange={onReceiptFile} />
          </Field>

          <Field label="یادداشت (اختیاری)">
            <textarea
              value={form.note}
              onChange={(e) => set('note', e.target.value)}
              placeholder="مثلا شماره قرارداد"
              className="min-h-20 w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </Field>

          {!isEdit && count > 1 && (
            <div className="rounded-xl bg-secondary p-3 text-sm">
              <span className="text-muted-foreground">جمع کل: </span>
              <span className="num font-bold">{formatMoney(amount * count)}</span>
            </div>
          )}

          <button
            type="button"
            onClick={save}
            disabled={busy}
            className="min-h-12 w-full rounded-2xl bg-primary font-semibold text-primary-foreground shadow-lg transition active:scale-[0.99] disabled:opacity-60"
          >
            {busy ? 'در حال ذخیره…' : isEdit ? 'ذخیره تغییرات' : 'ثبت قسط'}
          </button>
        </div>
      </div>
    </Sheet>
  )
}
