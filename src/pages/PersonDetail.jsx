import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ScreenHeader from '../components/ScreenHeader'
import InstallmentCard from '../components/InstallmentCard'
import InstallmentFormSheet from '../components/InstallmentFormSheet'
import PersonFormSheet from '../components/PersonFormSheet'
import AlertDialog from '../ui/AlertDialog'
import { useToast } from '../ui/Toast'
import PaidConfirm from '../ui/PaidConfirm'
import { entities } from '../lib/store'
import useInstallments from '../hooks/useInstallments'
import { toFa, moneyWithUnit } from '../lib/format'
import { Pencil, Phone, Plus, Trash2 } from '../lib/icons'

export default function PersonDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { items: installments, reload: reloadInstallments, togglePaid } = useInstallments()
  const [person, setPerson] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editOpen, setEditOpen] = useState(false)
  const [newOpen, setNewOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [paidConfirm, setPaidConfirm] = useState(null)

  const load = useCallback(async () => {
    const p = entities.Contact.get(id)
    setPerson(p)
    setLoading(false)
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  const mine = installments.filter((x) => x.person_id === id)
  const unpaid = mine.filter((x) => x.status !== 'paid')
  const remaining = unpaid.reduce((s, x) => s + (x.amount || 0), 0)
  const paidTotal = mine.filter((x) => x.status === 'paid').reduce((s, x) => s + (x.amount || 0), 0)

  async function onToggle(item) {
    const wasUnpaid = item.status !== 'paid'
    try {
      await togglePaid(item)
      if (wasUnpaid) setPaidConfirm(item)
    } catch {
      toast.error('تغییر وضعیت ذخیره نشد')
    }
  }

  function remove() {
    try {
      entities.Contact.delete(id)
      toast.success('شخص حذف شد')
      navigate('/people')
    } catch {
      toast.error('حذف نشد، دوباره تلاش کن')
    }
  }

  if (loading)
    return (
      <div className="pt-4">
        <ScreenHeader title="جزئیات شخص" />
        <div className="h-32 animate-pulse rounded-3xl bg-muted" />
      </div>
    )

  if (!person)
    return (
      <div className="pt-4">
        <ScreenHeader title="جزئیات شخص" />
        <div className="rounded-2xl border border-dashed border-border py-14 text-center">
          <p className="font-semibold">این شخص پیدا نشد</p>
        </div>
      </div>
    )

  return (
    <div className="pt-4">
      <ScreenHeader
        title={person.name}
        subtitle={person.phone || 'بدون شماره تماس'}
        action={
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            aria-label="ویرایش شخص"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-secondary-foreground"
          >
            <Pencil className="h-4 w-4" />
          </button>
        }
      />

      <section className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
          <p className="text-sm text-muted-foreground">مانده بدهی</p>
          <p className="num mt-1 font-heading text-lg font-bold">{moneyWithUnit(remaining)}</p>
          <p className="mt-1 text-xs text-muted-foreground">{toFa(unpaid.length)} قسط باقی‌مانده</p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
          <p className="text-sm text-muted-foreground">پرداخت‌شده</p>
          <p className="num mt-1 font-heading text-lg font-bold text-primary">{moneyWithUnit(paidTotal)}</p>
          <p className="mt-1 text-xs text-muted-foreground">{toFa(mine.length - unpaid.length)} قسط تسویه شده</p>
        </div>
      </section>

      {person.phone ? (
        <a
          href={`tel:${person.phone}`}
          className="mt-3 flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-border bg-card text-sm font-medium"
        >
          <Phone className="h-4 w-4" />
          تماس با {person.name}
        </a>
      ) : null}

      {person.note ? <p className="mt-3 rounded-2xl bg-secondary p-3.5 text-sm leading-6">{person.note}</p> : null}

      <div className="mb-3 mt-5 flex items-center justify-between">
        <h2 className="font-heading text-lg font-bold">اقساط این شخص</h2>
        <button
          type="button"
          onClick={() => setNewOpen(true)}
          className="flex min-h-11 items-center gap-1 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground"
        >
          <Plus className="h-4 w-4" />
          قسط جدید
        </button>
      </div>

      {mine.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-12 text-center">
          <p className="font-semibold">قسطی ثبت نشده</p>
          <p className="mt-1 text-sm text-muted-foreground">برای این شخص قسط اضافه کن</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {mine.map((item) => (
            <InstallmentCard key={item.id} item={item} onTogglePaid={onToggle} />
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => setDeleteOpen(true)}
        className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-destructive/30 bg-destructive/5 font-medium text-destructive"
      >
        <Trash2 className="h-4 w-4" />
        حذف این شخص
      </button>

      <InstallmentFormSheet open={newOpen} onOpenChange={setNewOpen} presetPerson={person.name} onSaved={reloadInstallments} />
      <PersonFormSheet open={editOpen} onOpenChange={setEditOpen} contact={person} onSaved={load} />
      <PaidConfirm data={paidConfirm} onClose={() => setPaidConfirm(null)} />
      <AlertDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`حذف ${person.name}؟`}
        description="اقساط این شخص حذف نمی‌شود، فقط خود شخص از فهرست خارج می‌شود."
        confirmLabel="حذف کن"
        onConfirm={remove}
      />
    </div>
  )
}
