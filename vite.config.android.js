import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// بیلد مخصوص پوسته اندروید (WebView با file://)
// - IIFE: اسکریپت کلاسیک بدون ES Module (ماژول‌ها روی file:// با CORS بلاک می‌شوند)
// - target es2015: اجرا روی وب‌ویوهای قدیمی (اندروید ۵ به بعد)
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist-android',
    emptyOutDir: true,
    target: 'es2015',
    modulePreload: { polyfill: false },
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        format: 'iife',
        inlineDynamicImports: true,
        entryFileNames: 'app.js',
        assetFileNames: 'assets/[name][extname]',
      },
    },
  },
})
