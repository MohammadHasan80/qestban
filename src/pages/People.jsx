import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Users, ChevronLeft } from '../lib/icons'
import useInstallments from '../hooks/useInstallments'
import PersonFormSheet from '../components/PersonFormSheet'
import { entities, onDataChanged } from '../lib/store'
import { toFa, moneyWithUnit } from '../lib/format'
import { daysFromToday } from '../lib/jalaali'

export default function People() {
  const { items: installments } = useInstallments()
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)

  const reload = useCallback(() => {
    setContacts(entities.Contact.list())
    setLoading(false)
  }, [])

  useEffect(() => {
    reload()
    return onDataChanged(reload)
  }, [reload])

  // جمع اقساط پرداخت‌نشده هر شخص
  const stats = useMemo(() => {
    const map = {}
    for (const it of installments) {
      if (it.status === 'paid' || !it.person_id) continue
      map[it.person_id] = map[it.person_id] || { total: 0, count: 0, overdue: 0 }
      map[it.person_id].total += it.amount || 0
      map[it.person_id].count += 1
      if (daysFromToday(it.due_date) < 0) map[it.person_id].overdue += 1
    }
    return map
  }, [installments])

  const othersTotal = contacts.reduce((s, c) => s + (stats[c.id]?.total || 0), 0)

  return (
    <div className="pt-4">
      <header className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">اشخاص</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">اقساط دیگران · {moneyWithUnit(othersTotal)}</p>
        </div>
        <button
          type="button"
          onClick={() => setFormOpen(true)}
          aria-label="افزودن شخص"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition active:scale-95"
        >
          <Plus className="h-5 w-5" />
        </button>
      </header>

      {loading ? (
        <div className="space-y-2.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : contacts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-14 text-center">
          <Users className="h-9 w-9 text-muted-foreground/60" />
          <p className="mt-3 font-semibold">هنوز شخصی اضافه نکردی</p>
          <p className="mt-1 text-sm text-muted-foreground">برای ثبت اقساط دیگران، اول شخص را اضافه کن</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {contacts.map((c) => {
            const st = stats[c.id]
            return (
              <Link
                key={c.id}
                to={`/people/${c.id}`}
                className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-3.5 shadow-sm"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary font-heading font-bold text-secondary-foreground">
                  {c.name?.trim()?.charAt(0) || '؟'}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{c.name}</p>
                  <p className="mt-0.5 truncate text-sm text-muted-foreground">
                    {st ? `${toFa(st.count)} قسط باقی‌مانده` : 'قسطی ندارد'}
                    {st?.overdue ? ` · ${toFa(st.overdue)} معوق` : ''}
                  </p>
                </div>
                <div className="shrink-0 text-left">
                  <p className="num text-sm font-bold">{st ? moneyWithUnit(st.total) : '—'}</p>
                </div>
                <ChevronLeft className="h-4 w-4 shrink-0 text-muted-foreground" />
              </Link>
            )
          })}
        </div>
      )}

      <PersonFormSheet open={formOpen} onOpenChange={setFormOpen} onSaved={reload} />
    </div>
  )
}
