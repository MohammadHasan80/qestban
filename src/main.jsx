import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import { ThemeProvider } from './context/ThemeContext'
import { ToastProvider } from './ui/Toast'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <ThemeProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </ThemeProvider>
    </HashRouter>
  </React.StrictMode>
)

// ثبت سرویس‌ورکر برای کارکرد آفلاین (فقط روی https یا localhost)
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {})
  })
}

// غیرفعال‌سازی منوی نگه‌داشتن/راست‌کلیک (کپی و اشتراک‌گذاری)
document.addEventListener('contextmenu', (e) => e.preventDefault())

// در نسخه اندروید: گزارش وضعیت فعلی برای مدیریت دکمه برگشت
// overlay = یک شیت/دیالوگ باز است، page = صفحه‌ای غیر از خانه، home = صفحه خانه
if (window.QestbanNative) {
  let scheduled = false
  const report = () => {
    if (scheduled) return
    scheduled = true
    requestAnimationFrame(() => {
      scheduled = false
      try {
        const overlay = document.querySelector('[data-overlay]')
        const home = location.hash === '#/' || location.hash === '#' || location.hash === ''
        window.QestbanNative.setBackState(overlay ? 'overlay' : home ? 'home' : 'page')
      } catch {}
    })
  }
  window.addEventListener('hashchange', report)
  new MutationObserver(report).observe(document.body, { childList: true, subtree: true })
  report()
}
