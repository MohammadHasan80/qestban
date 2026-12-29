import { toJalaali, daysFromToday } from './jalaali'

export const JALALI_MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند']
export const WEEKDAYS = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']
const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹']

// اعداد فارسی
export function toFa(n) {
  return String(n ?? '').replace(/\d/g, (d) => FA_DIGITS[Number(d)])
}

// تاریخ شمسی خوانا: «۱۵ دی ۱۴۰۴» یا «۱۵ دی»
export function formatDate(dateStr, { withYear = true } = {}) {
  const j = toJalaali(dateStr)
  if (!j) return ''
  const m = JALALI_MONTHS[j.jm - 1]
  return withYear ? `${toFa(j.jd)} ${m} ${toFa(j.jy)}` : `${toFa(j.jd)} ${m}`
}

// برچسب وضعیت قسط
export function statusFor(dueDate, paid) {
  if (paid) return { text: 'پرداخت شده', tone: 'paid' }
  const days = daysFromToday(dueDate)
  if (days === null) return { text: 'بدون تاریخ', tone: 'muted' }
  if (days < 0) return { text: `${toFa(Math.abs(days))} روز گذشته`, tone: 'danger' }
  if (days === 0) return { text: 'امروز', tone: 'warn' }
  if (days === 1) return { text: 'فردا', tone: 'warn' }
  return { text: `${toFa(days)} روز مانده`, tone: days <= 7 ? 'warn' : 'muted' }
}

const faNumber = new Intl.NumberFormat('fa-IR')

// ۱٬۲۵۰٬۰۰۰
export function formatMoney(n) {
  return faNumber.format(Number(n) || 0)
}

// ۱٬۲۵۰٬۰۰۰ تومان
export function moneyWithUnit(n) {
  return `${formatMoney(n)} تومان`
}

// ۲٫۵ میلیون / ۸۰۰ هزار / ۱٫۲ میلیارد
export function compactMoney(n) {
  const t = Number(n) || 0
  if (t >= 1e9) return `${toFa((t / 1e9).toFixed(t % 1e9 === 0 ? 0 : 1))} میلیارد`
  if (t >= 1e6) return `${toFa((t / 1e6).toFixed(t % 1e6 === 0 ? 0 : 1))} میلیون`
  if (t >= 1e3) return `${toFa(Math.round(t / 1e3))} هزار`
  return toFa(t)
}

// فقط رقم‌ها
export function parseDigits(s) {
  return Number(String(s).replace(/[^\d]/g, '')) || 0
}
