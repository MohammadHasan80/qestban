// سرویس‌ورکر قسط‌بان — کارکرد آفلاین کامل
const VERSION = 'qestban-v1.5.0'
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './logo.png',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
]

// پیش‌کش: فایل‌های اصلی + همه دارایی‌هایی که index.html و CSS ارجاع می‌دهند
// (باندل JS/CSS در اولین بازدید قبل از فعال شدن SW لود می‌شود؛
//  پس خودمان بعد از نصب دوباره fetch می‌کنیم تا در کش SW باشد)
async function precacheAll() {
  const cache = await caches.open(VERSION)
  await Promise.allSettled(CORE.map((u) => cache.add(new Request(u, { cache: 'reload' }))))
  try {
    // index.html + دارایی‌های ارجاع‌شده در آن
    const res = await fetch('./index.html', { cache: 'reload' })
    const copy = res.clone()
    const html = await res.text()
    await cache.put('./index.html', copy)
    const assets = [...html.matchAll(/(?:src|href)="\.\/(assets\/[^"]+)"/g)].map((m) => './' + m[1])

    // فونت‌های داخل CSS (url(./X.woff2) نسبت به خود CSS در assets/ است)
    const cssUrl = assets.find((u) => u.endsWith('.css'))
    if (cssUrl) {
      try {
        const cssRes = await fetch(cssUrl, { cache: 'reload' })
        const cssCopy = cssRes.clone()
        const css = await cssRes.text()
        await cache.put(cssUrl, cssCopy)
        const fonts = [...css.matchAll(/url\(\.\/([^)]+?\.woff2)\)/g)].map((m) => './assets/' + m[1])
        assets.push(...fonts)
      } catch (e) {
        /* بدون فونت‌ها هم ادامه بده */
      }
    }

    const uniq = [...new Set(assets)]
    await Promise.allSettled(uniq.map((u) => cache.add(new Request(u, { cache: 'reload' }))))
  } catch (e) {
    /* اگر شبکه نبود، همان‌هایی که شد کافی است */
  }
}

self.addEventListener('install', (e) => {
  e.waitUntil(precacheAll().then(() => self.skipWaiting()))
})

// فعال‌سازی: کش‌های قدیمی را پاک کن
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

// fetch: اول کش، بعد شبکه (و هر پاسخ سالم را در کش ذخیره کن)
self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  // ناوبری: همیشه index.html (تک‌صفحه‌ای با hash router)
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone()
          caches.open(VERSION).then((c) => c.put('./index.html', copy))
          return res
        })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    )
    return
  }

  e.respondWith(
    caches.match(req).then((cached) => {
      const fetched = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone()
            caches.open(VERSION).then((c) => c.put(req, copy))
          }
          return res
        })
        .catch(() => cached)
      return cached || fetched
    })
  )
})
