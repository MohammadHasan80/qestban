import React, { useEffect, useState } from 'react'
import Sheet, { SheetHeader, SheetTitle } from '../ui/Sheet'
import { entities } from '../lib/store'
import { useToast } from '../ui/Toast'

// فرم افزودن/ویرایش شخص
export default function PersonFormSheet({ open, onOpenChange, contact, onSaved }) {
  const toast = useToast()
  const [form, setForm] = useState({ name: '', phone: '', note: '' })
  const [busy, setBusy] = useState(false)
  const isEdit = !!contact

  useEffect(() => {
    if (open) setForm({ name: contact?.name || '', phone: contact?.phone || '', note: contact?.note || '' })
  }, [open, contact])

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  async function save() {
    if (!form.name.trim()) return toast.error('نام شخص را وارد کن')
    setBusy(true)
    try {
      const fields = { name: form.name.trim(), phone: form.phone.trim(), note: form.note.trim() }
      if (isEdit) entities.Contact.update(contact.id, fields)
      else entities.Contact.create(fields)
      onSaved?.()
      onOpenChange?.(false)
      toast.success(isEdit ? 'شخص ویرایش شد' : 'شخص اضافه شد')
    } catch {
      toast.error('ذخیره نشد، دوباره تلاش کن')
    } finally {
      setBusy(false)
    }
  }

  const inputCls = 'h-12 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8">
        <SheetHeader className="px-0 pb-3">
          <SheetTitle className="text-right text-base">{isEdit ? 'ویرایش شخص' : 'افزودن شخص'}</SheetTitle>
        </SheetHeader>

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium">نام</label>
            <input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="مثلا علی رضایی" className={inputCls} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">شماره تماس (اختیاری)</label>
            <input
              value={form.phone}
              onChange={(e) => set('phone', e.target.value)}
              inputMode="tel"
              dir="ltr"
              placeholder="0912…"
              className={`${inputCls} num text-left`}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">یادداشت (اختیاری)</label>
            <textarea
              value={form.note}
              onChange={(e) => set('note', e.target.value)}
              placeholder="مثلا همکار"
              className="min-h-20 w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <button
            type="button"
            onClick={save}
            disabled={busy}
            className="min-h-12 w-full rounded-2xl bg-primary font-semibold text-primary-foreground shadow-lg transition active:scale-[0.99] disabled:opacity-60"
          >
            {busy ? 'در حال ذخیره…' : isEdit ? 'ذخیره تغییرات' : 'افزودن شخص'}
          </button>
        </div>
      </div>
    </Sheet>
  )
}
