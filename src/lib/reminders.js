import { compactMoney } from './format'

// یادآوری‌ها: پل اندروید (APK) + اعلان مرورگر (وب)

export function getNativeBridge() {
  return typeof window !== 'undefined' ? window.QestbanNative || null : null
}

export function isNativeApp() {
  return !!getNativeBridge()
}

// ————— اندروید (APK) —————

export function nativeNotificationsEnabled() {
  const b = getNativeBridge()
  return b ? !!b.notificationsEnabled() : false
}

export function nativeRequestNotifications() {
  const b = getNativeBridge()
  if (b) b.requestNotifications()
}

export function onNativeNotifResult(cb) {
  const h = (e) => cb(!!e?.detail?.granted)
  window.addEventListener('qestban-notif-result', h)
  return () => window.removeEventListener('qestban-notif-result', h)
}

export function nativeScheduledCount() {
  const b = getNativeBridge()
  if (!b) return 0
  try {
    return JSON.parse(b.scheduledReminders() || '[]').length
  } catch {
    return 0
  }
}

// زمان‌بندی یادآوری همه اقساط پرداخت‌نشده آینده (ساعت ۹ صبح سررسید، حداکثر ۴۰ مورد)
// همزمان یادآوری‌هایی که دیگر لازم نیستند (پرداخت‌شده یا حذف‌شده) لغو می‌شوند.
export function syncNativeReminders(items) {
  const b = getNativeBridge()
  if (!b) return 0
  const now = Date.now()
  const list = items
    .filter((x) => x.status !== 'paid' && x.due_date)
    .map((x) => ({
      id: `inst-${x.id}`,
      title: 'سررسید قسط',
      body: `${x.title} — ${compactMoney(x.amount)} تومان`,
      at: new Date(`${x.due_date}T09:00:00`).getTime(),
      path: `/installments/${x.id}`,
    }))
    .filter((x) => Number.isFinite(x.at) && x.at > now)
    .sort((a, b2) => a.at - b2.at)
    .slice(0, 40)
  b.syncReminders(JSON.stringify(list))
  return list.length
}

// ————— وب (مرورگر) —————

export function webNotifSupported() {
  return typeof window !== 'undefined' && 'Notification' in window
}

export function webNotifState() {
  if (!webNotifSupported()) return 'unsupported'
  return Notification.permission
}

export async function webRequestPermission() {
  if (!webNotifSupported()) return 'unsupported'
  try {
    return await Notification.requestPermission()
  } catch {
    return 'denied'
  }
}

export function webNotify(title, body) {
  if (!webNotifSupported() || Notification.permission !== 'granted') return false
  try {
    new Notification(title, { body, tag: 'qestban-due' })
    return true
  } catch {
    return false
  }
}
