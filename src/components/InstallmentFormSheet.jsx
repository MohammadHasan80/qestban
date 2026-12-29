import React, { useEffect, useState } from 'react'
import Sheet, { SheetHeader, SheetTitle } from '../ui/Sheet'
import JalaliDatePicker from '../ui/JalaliDatePicker'
import { Minus, Plus } from '../lib/icons'
import { entities } from '../lib/store'
import { useToast } from '../ui/Toast'
import { toFa, compactMoney, formatMoney, parseDigits } from '../lib/format'
import { todayStr, addJalaaliMonths } from '../lib/jalaali'

const EMPTY = { title: '', personName: 'خودم', amount: '', count: 1, interval: 1, dueDate: '', note: '' }

function Field({ label, hint, children }) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <label className="text-sm font-medium">{label}</label>
        {hint ? <span className="num text-xs text-muted-foreground">{hint}</span> : null}
      </div>
      {children}
    </div>
  )
}

// فرم ثبت/ویرایش قسط — مثل اپ اصلی (چندقسطی با plan_id)
export default function InstallmentFormSheet({ open, onOpenChange, installment, presetPerson, onSaved }) {
  const toast = useToast()
  const [form, setForm] = useState(EMPTY)
  const [contacts, setContacts] = useState([])
  const [busy, setBusy] = useState(false)
  const isEdit = !!installment

  useEffect(() => {
    if (!open) return
    setForm(
      installment
        ? {
            title: installment.title || '',
            personName: installment.person_name || 'خودم',
            amount: String(installment.amount ?? ''),
            count: installment.total_count || 1,
            interval: 1,
            dueDate: installment.due_date || todayStr(),
            note: installment.note || '',
          }
        : { ...EMPTY, dueDate: todayStr(), personName: presetPerson || 'خودم' }
    )
    setContacts(entities.Contact.list())
  }, [open, installment, presetPerson])

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))
  const amount = parseDigits(form.amount)
  const count = Math.max(1, Number(form.count) || 1)
  const incCount = (delta) =>
    setForm((f) => ({ ...f, count: Math.min(60, Math.max(1, (Number(f.count) || 1) + delta)) }))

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
        })
      } else {
        const planId = count > 1 ? crypto.randomUUID() : ''
        entities.Installment.bulkCreate(
          Array.from({ length: count }, (_, i) => ({
            title: form.title.trim(),
            person_id: person.id,
            person_name: person.name,
            amount,
            due_date: addJalaaliMonths(form.dueDate, i * (Number(form.interval) || 1)),
            status: 'unpaid',
            note: form.note.trim(),
            plan_id: planId,
            installment_no: i + 1,
            total_count: count,
          }))
        )
      }
      onSaved?.()
      onOpenChange?.(false)
      toast.success(isEdit ? 'قسط ویرایش شد' : 'قسط ثبت شد')
    } catch {
      toast.error('ذخیره نشد، دوباره تلاش کن')
    } finally {
      setBusy(false)
    }
  }

  const personChips = ['خودم', ...contacts.map((c) => c.name).filter(Boolean)]

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <div className="overflow-y-auto px-4 pb-8">
        <SheetHeader className="px-0 pb-3">
          <SheetTitle className="text-right text-base">{isEdit ? 'ویرایش قسط' : 'ثبت قسط جدید'}</SheetTitle>
        </SheetHeader>

        <div className="space-y-4">
          <Field label="عنوان">
            <input
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              placeholder="مثلا وام مسکن"
              className="h-12 rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </Field>

          <Field label="به نام کی؟">
            <input
              value={form.personName}
              onChange={(e) => set('personName', e.target.value)}
              placeholder="خودم یا نام شخص"
              className="h-12 rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
              className="num h-12 rounded-xl border border-input bg-background px-3 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </Field>

          {!isEdit && (
            <Field label="تعداد اقساط">
              <div className="flex items-center justify-between rounded-xl border border-input bg-background px-2">
                <button
                  type="button"
                  onClick={() => incCount(-1)}
                  aria-label="کاهش تعداد"
                  className="flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground active:bg-muted"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="num font-heading text-lg font-bold">{toFa(count)}</span>
                <button
                  type="button"
                  onClick={() => incCount(1)}
                  aria-label="افزایش تعداد"
                  className="flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground active:bg-muted"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </Field>
          )}

          {!isEdit && count > 1 && (
            <Field label="فاصله اقساط">
              <div className="flex gap-2">
                {[1, 2, 3].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => set('interval', n)}
                    className={`min-h-11 flex-1 rounded-xl border text-sm transition ${
                      Number(form.interval) === n
                        ? 'border-primary bg-primary/10 font-semibold text-primary'
                        : 'border-border bg-background text-muted-foreground'
                    }`}
                  >
                    هر {toFa(n)} ماه
                  </button>
                ))}
              </div>
            </Field>
          )}

          <Field label={count > 1 && !isEdit ? 'تاریخ اولین سررسید' : 'تاریخ سررسید'}>
            <JalaliDatePicker value={form.dueDate} onChange={(v) => set('dueDate', v)} />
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
