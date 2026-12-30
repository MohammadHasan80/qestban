import { toJalaali, daysFromToday } from './jalaali'

export const JALALI_MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند']
export const WEEKDAYS = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']
const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹']
const FA_DECIMAL = '٫' // ممیز فارسی
const DEFAULT_SEP = '٬' // جداکننده هزارگان استاندارد فارسی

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

// ————— جداکننده ارقام (قابل انتخاب توسط کاربر از تنظیمات) —————

export function digitSeparator() {
  try {
    return localStorage.getItem('qestban:sep') || DEFAULT_SEP
  } catch {
    return DEFAULT_SEP
  }
}

export function setDigitSeparator(sep) {
  try {
    localStorage.setItem('qestban:sep', sep)
  } catch {}
}

export const SEPARATOR_OPTIONS = [
  { key: '٬', label: 'استاندارد' }, // ٬ U+066C
  { key: '،', label: 'ویرگول' }, // ، U+060C
  { key: '.', label: 'نقطه' }, // .
  { key: ' ', label: 'فاصله' }, // space
]

// رشته ارقام لاتین → گروه‌بندی ۳تایی با جداکننده انتخابی و ارقام فارسی
// "2500000" → "۲٬۵۰۰٬۰۰۰"
export function groupFa(digits) {
  return groupFaWith(digits, digitSeparator())
}

// مانند groupFa ولی با جداکننده مشخص (برای نمونه‌های نمایشی)
export function groupFaWith(digits, sep) {
  const s = String(digits ?? '').replace(/\D/g, '')
  if (!s) return ''
  const grouped = s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u0000')
  return toFa(grouped).replace(/\u0000/g, sep)
}

// تبدیل ارقام فارسی/عربی به لاتین
function normalizeDigits(s) {
  return String(s ?? '')
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
}

// استخراج عدد از ورودی (ارقام فارسی/عربی/لاتین؛ جداکننده‌ها نادیده گرفته می‌شوند)
export function parseDigits(s) {
  return Number(normalizeDigits(s).replace(/[^\d]/g, '')) || 0
}

// برای ورودی عددی: فقط ارقام (نرمال‌شده به لاتین) به عنوان رشته
export function rawDigits(s, maxLen = 15) {
  return normalizeDigits(s).replace(/[^\d]/g, '').slice(0, maxLen)
}

const faNumber = new Intl.NumberFormat('fa-IR')

// ۲۱۴٬۶۰۰٬۰۰۰ (با جداکننده انتخابی کاربر)
export function formatMoney(n) {
  const s = faNumber.format(Number(n) || 0)
  const sep = digitSeparator()
  return sep === DEFAULT_SEP ? s : s.replace(/٬/g, sep)
}

// ۲۱۴٬۶۰۰٬۰۰۰ تومان
export function moneyWithUnit(n) {
  return `${formatMoney(n)} تومان`
}

// ۲۱۴٫۶ میلیون / ۸۰۰ هزار / ۱٫۲ میلیارد (اعشار فارسی)
export function compactMoney(n) {
  const t = Number(n) || 0
  const fa = (v, digits) => toFa(Number(v).toFixed(digits)).replace('.', FA_DECIMAL)
  if (t >= 1e9) return `${fa(t / 1e9, t % 1e9 === 0 ? 0 : 1)} میلیارد`
  if (t >= 1e6) return `${fa(t / 1e6, t % 1e6 === 0 ? 0 : 1)} میلیون`
  if (t >= 1e3) return `${toFa(Math.round(t / 1e3))} هزار`
  return toFa(t)
}
