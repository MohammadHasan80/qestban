// لایه داده محلی — تک‌کاربره، بدون حساب؛ همه‌چیز در localStorage
const DATA_KEY = 'qestban:data'
const EVENT = 'qestban:data-changed'

const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value))

export const uid = () =>
  crypto.randomUUID ? crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

// ————— مهاجرت از نسخه‌های قبلی (با حساب کاربری) —————
(function migrateLegacy() {
  const legacyKeys = []
  for (let i = 0; i < localStorage.length; i += 1) {
    const k = localStorage.key(i)
    if (k && k.startsWith('qestban:data:')) legacyKeys.push(k)
  }
  if (!legacyKeys.length) return

  if (!localStorage.getItem(DATA_KEY)) {
    let best = null
    try {
      const sid = JSON.parse(localStorage.getItem('qestban:session') || 'null')
      if (sid) best = read(`qestban:data:${sid}`, null)
    } catch {}
    if (!best || !Array.isArray(best.installments)) {
      for (const k of legacyKeys) {
        const d = read(k, null)
        if (d && Array.isArray(d.installments) && (!best || d.installments.length > (best.installments?.length || 0))) best = d
      }
    }
    if (best) write(DATA_KEY, { installments: best.installments || [], contacts: best.contacts || [] })
  }

  legacyKeys.forEach((k) => localStorage.removeItem(k))
  localStorage.removeItem('qestban:session')
  localStorage.removeItem('qestban:users')
})()

// ————— هسته —————

function db() {
  return read(DATA_KEY, { installments: [], contacts: [] })
}

function saveDb(data) {
  write(DATA_KEY, data)
  window.dispatchEvent(new Event(EVENT))
}

// اطلاع‌رسانی تغییر داده به کامپوننت‌ها
export function onDataChanged(cb) {
  window.addEventListener(EVENT, cb)
  return () => window.removeEventListener(EVENT, cb)
}

// ————— موجودیت‌ها —————

export const entities = {
  Installment: {
    list() {
      return db().installments.slice().sort((a, b) => (a.due_date || '').localeCompare(b.due_date || ''))
    },
    get(id) {
      return db().installments.find((x) => x.id === id) || null
    },
    create(fields) {
      const data = db()
      const item = { id: uid(), created_at: new Date().toISOString(), ...fields }
      data.installments.push(item)
      saveDb(data)
      return item
    },
    bulkCreate(items) {
      const data = db()
      const created = items.map((f) => ({ id: uid(), created_at: new Date().toISOString(), ...f }))
      data.installments.push(...created)
      saveDb(data)
      return created
    },
    update(id, fields) {
      const data = db()
      const idx = data.installments.findIndex((x) => x.id === id)
      if (idx === -1) return null
      data.installments[idx] = { ...data.installments[idx], ...fields }
      saveDb(data)
      return data.installments[idx]
    },
    delete(id) {
      const data = db()
      data.installments = data.installments.filter((x) => x.id !== id)
      saveDb(data)
    },
  },
  Contact: {
    list() {
      return db().contacts.slice().sort((a, b) => (a.name || '').localeCompare(b.name || '', 'fa'))
    },
    get(id) {
      return db().contacts.find((x) => x.id === id) || null
    },
    create(fields) {
      const data = db()
      const item = { id: uid(), created_at: new Date().toISOString(), ...fields }
      data.contacts.push(item)
      saveDb(data)
      return item
    },
    update(id, fields) {
      const data = db()
      const idx = data.contacts.findIndex((x) => x.id === id)
      if (idx === -1) return null
      data.contacts[idx] = { ...data.contacts[idx], ...fields }
      saveDb(data)
      return data.contacts[idx]
    },
    delete(id) {
      const data = db()
      data.contacts = data.contacts.filter((x) => x.id !== id)
      saveDb(data)
    },
  },
}

// ————— پشتیبان‌گیری و بازگردانی —————

export function exportBackup() {
  const d = db()
  return JSON.stringify(
    {
      app: 'qestban',
      version: 1,
      exported_at: new Date().toISOString(),
      installments: d.installments,
      contacts: d.contacts,
    },
    null,
    2
  )
}

export function importBackup(text) {
  const data = JSON.parse(text)
  if (!data || typeof data !== 'object' || !Array.isArray(data.installments) || !Array.isArray(data.contacts)) {
    throw new Error('invalid backup')
  }
  saveDb({ installments: data.installments, contacts: data.contacts })
  return { installments: data.installments.length, contacts: data.contacts.length }
}
