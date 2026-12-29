import React, { useEffect, useRef, useState } from 'react'
import { Monitor, Moon, Sun, Bell, Smartphone, Download, Upload } from '../lib/icons'
import { useTheme } from '../context/ThemeContext'
import useInstallments from '../hooks/useInstallments'
import AlertDialog from '../ui/AlertDialog'
import { useToast } from '../ui/Toast'
import { toFa } from '../lib/format'
import { entities, exportBackup, importBackup, onDataChanged } from '../lib/store'
import { toJalaali, todayStr } from '../lib/jalaali'

const THEMES = [
  { key: 'system', label: 'سیستم', icon: Monitor },
  { key: 'light', label: 'روشن', icon: Sun },
  { key: 'dark', label: 'تیره', icon: Moon },
]

export default function Settings() {
  const { theme, setTheme } = useTheme()
  const { items } = useInstallments()
  const toast = useToast()
  const [mounted, setMounted] = useState(false)
  const [notifState, setNotifState] = useState('default')
  const [contactCount, setContactCount] = useState(0)
  const [pending, setPending] = useState(null) // { text, installments, contacts }
  const fileRef = useRef(null)

  useEffect(() => {
    setMounted(true)
    setNotifState('Notification' in window ? Notification.permission : 'unsupported')
  }, [])

  useEffect(() => {
    const refresh = () => setContactCount(entities.Contact.list().length)
    refresh()
    return onDataChanged(refresh)
  }, [])

  const unpaidCount = items.filter((x) => x.status !== 'paid').length

  async function enableNotifications() {
    if (!('Notification' in window)) return
    const result = await Notification.requestPermission()
    setNotifState(result)
    if (result === 'granted') toast.success('اعلان مرورگر فعال شد')
    else if (result === 'denied') toast.error('اجازه اعلان داده نشد')
  }

  function backupFilename() {
    const j = toJalaali(todayStr())
    const p = (n) => String(n).padStart(2, '0')
    return `qestban-backup-${j.jy}-${p(j.jm)}-${p(j.jd)}.json`
  }

  function doExport() {
    try {
      const json = exportBackup()
      // data URL تا در همه مرورگرها و وب‌ویو اندروید دانلود شود
      const a = document.createElement('a')
      a.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(json)
      a.download = backupFilename()
      document.body.appendChild(a)
      a.click()
      a.remove()
      toast.success('نسخه پشتیبان آماده شد')
    } catch {
      toast.error('ساخت نسخه پشتیبان انجام نشد')
    }
  }

  async function onFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      if (!data || typeof data !== 'object' || !Array.isArray(data.installments) || !Array.isArray(data.contacts)) {
        throw new Error('invalid')
      }
      setPending({ text, installments: data.installments.length, contacts: data.contacts.length })
    } catch {
      toast.error('فایل پشتیبان معتبر نیست')
    }
  }

  function doImport() {
    if (!pending) return
    try {
      importBackup(pending.text)
      toast.success(`بازگردانی شد: ${toFa(pending.installments)} قسط و ${toFa(pending.contacts)} شخص`)
    } catch {
      toast.error('بازگردانی انجام نشد')
    } finally {
      setPending(null)
    }
  }

  return (
    <div className="space-y-5 pt-4">
      <header>
        <h1 className="font-heading text-2xl font-bold tracking-tight">تنظیمات</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">ظاهر، یادآوری‌ها و پشتیبان‌گیری</p>
      </header>

      <section className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
        <h2 className="mb-3 font-heading text-base font-bold">ظاهر برنامه</h2>
        <div className="flex gap-2">
          {THEMES.map(({ key, label, icon: Icon }) => {
            const active = mounted && theme === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTheme(key)}
                className={`flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border text-sm transition ${
                  active ? 'border-primary bg-primary/10 font-semibold text-primary' : 'border-border bg-background text-muted-foreground'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            )
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
        <h2 className="mb-1 font-heading text-base font-bold">یادآوری سر موعد</h2>
        <p className="text-sm leading-6 text-muted-foreground">{toFa(unpaidCount)} قسط پرداخت‌نشده داری.</p>
        <div className="mt-3 space-y-2.5">
          <p className="rounded-xl bg-secondary p-3 text-sm leading-6 text-muted-foreground">
            <Smartphone className="ml-1 inline h-4 w-4 align-[-3px]" />
            یادآوری روی گوشی که برنامه بسته است هم زنگ بزند، فقط در نسخه نصب‌شده‌ی اندروید کار می‌کند.
          </p>
          <button
            type="button"
            onClick={enableNotifications}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background font-medium"
          >
            <Bell className="h-4 w-4" />
            {notifState === 'granted' ? 'اعلان مرورگر فعال است' : 'فعال‌سازی اعلان مرورگر'}
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
        <h2 className="mb-1 font-heading text-base font-bold">پشتیبان‌گیری و بازگردانی</h2>
        <p className="text-sm leading-6 text-muted-foreground">
          داده‌ها فقط روی همین دستگاه است ({toFa(items.length)} قسط و {toFa(contactCount)} شخص). برای انتقال به دستگاه دیگر یا نگه‌داشتن نسخه‌ای
          امن، پشتیبان بگیر.
        </p>
        <div className="mt-3 space-y-2.5">
          <button
            type="button"
            onClick={doExport}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-primary-foreground"
          >
            <Download className="h-4 w-4" />
            دانلود نسخه پشتیبان
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background font-medium"
          >
            <Upload className="h-4 w-4" />
            بازگردانی از فایل
          </button>
          <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={onFile} />
        </div>
      </section>

      <p className="pb-2 text-center text-xs text-muted-foreground">قسط‌بان · نسخه ۱.۱.۱</p>

      <AlertDialog
        open={!!pending}
        onOpenChange={(o) => !o && setPending(null)}
        title="بازگردانی داده‌ها؟"
        description={
          pending
            ? `فایل شامل ${toFa(pending.installments)} قسط و ${toFa(pending.contacts)} شخص است و جایگزین داده‌های فعلی می‌شود.`
            : ''
        }
        confirmLabel="بازگردانی"
        onConfirm={doImport}
      />
    </div>
  )
}
