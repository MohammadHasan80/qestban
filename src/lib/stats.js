import { toJalaali, todayStr, daysFromToday } from './jalaali'
import { JALALI_MONTHS } from './format'

// جمع کل: paid / remaining / overdue / total / paidCount / progress
export function computeTotals(items) {
  let paid = 0, remaining = 0, overdue = 0, paidCount = 0
  for (const it of items) {
    const amt = it.amount || 0
    if (it.status === 'paid') {
      paid += amt
      paidCount += 1
    } else {
      remaining += amt
      if (daysFromToday(it.due_date) < 0) overdue += amt
    }
  }
  const total = paid + remaining
  return { paid, remaining, overdue, total, paidCount, progress: total ? Math.round((paid / total) * 100) : 0 }
}

// خلاصه‌ی ماه جاری شمسی
export function thisMonthSummary(items) {
  const j = toJalaali(todayStr())
  const out = { label: j ? JALALI_MONTHS[j.jm - 1] : '', paid: 0, unpaid: 0, count: 0 }
  if (!j) return out
  for (const it of items) {
    const d = toJalaali(it.due_date)
    if (d && d.jy === j.jy && d.jm === j.jm) {
      if (it.status === 'paid') out.paid += it.amount || 0
      else out.unpaid += it.amount || 0
      out.count += 1
    }
  }
  return out
}

// سبد ماهانه با پنجره‌ی حداکثر ۶ ماه (مثل اپ اصلی)
export function monthlyBuckets(items, window = 6) {
  const map = new Map()
  for (const it of items) {
    const j = toJalaali(it.due_date)
    if (!j) continue
    const key = `${j.jy}-${j.jm}`
    const bucket = map.get(key) ?? { key, jy: j.jy, jm: j.jm, label: JALALI_MONTHS[j.jm - 1], paid: 0, unpaid: 0, count: 0 }
    if (it.status === 'paid') bucket.paid += it.amount || 0
    else bucket.unpaid += it.amount || 0
    bucket.count += 1
    map.set(key, bucket)
  }
  const all = [...map.values()].sort((a, b) => a.jy - b.jy || a.jm - b.jm)
  if (all.length <= window) return all
  const now = toJalaali(todayStr())
  const curIdx = all.findIndex((b) => b.jy === now.jy && b.jm === now.jm)
  const end = curIdx === -1 ? all.length : curIdx + 1
  const start = Math.min(Math.max(0, end - window), all.length - window)
  return all.slice(start, start + window)
}
