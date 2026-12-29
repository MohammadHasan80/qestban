import { useCallback, useEffect, useState } from 'react'
import { entities, onDataChanged } from '../lib/store'
import { todayStr } from '../lib/jalaali'

// لیست اقساط + تغییر وضعیت (واکنش‌گرا به تغییر داده‌ها)
export default function useInstallments() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  const reload = useCallback(() => {
    setItems(entities.Installment.list())
    setLoading(false)
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  useEffect(() => onDataChanged(reload), [reload])

  const togglePaid = useCallback(async (item) => {
    const paid = item.status !== 'paid'
    const patch = { status: paid ? 'paid' : 'unpaid', paid_date: paid ? todayStr() : '' }
    setItems((list) => list.map((x) => (x.id === item.id ? { ...x, ...patch } : x)))
    try {
      entities.Installment.update(item.id, patch)
    } catch {
      setItems((list) => list.map((x) => (x.id === item.id ? item : x)))
      throw new Error('failed')
    }
  }, [])

  const markPaidMany = useCallback(async (ids) => {
    if (!ids || ids.length === 0) return
    const today = todayStr()
    const set = new Set(ids)
    setItems((list) => list.map((x) => (set.has(x.id) ? { ...x, status: 'paid', paid_date: today } : x)))
    try {
      for (const id of ids) entities.Installment.update(id, { status: 'paid', paid_date: today })
    } catch {
      reload()
      throw new Error('failed')
    }
  }, [reload])

  return { items, loading, reload, togglePaid, markPaidMany }
}
