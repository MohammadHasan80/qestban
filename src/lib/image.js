// خواندن تصویر رسید و فشرده‌سازی آن برای ذخیره در localStorage
function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('not-image'))
    }
    img.src = url
  })
}

// تصویر را تا لبه ۱۲۸۰ پیکسل کوچک می‌کند و JPEG می‌سازد
export async function fileToReceiptDataUrl(file) {
  const img = await loadImage(file)
  const maxEdge = 1280
  let w = img.naturalWidth || img.width
  let h = img.naturalHeight || img.height
  if (!w || !h) throw new Error('not-image')
  const scale = Math.min(1, maxEdge / Math.max(w, h))
  w = Math.max(1, Math.round(w * scale))
  h = Math.max(1, Math.round(h * scale))

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff' // پس‌زمینه سفید برای تصاویر با شفافیت
  ctx.fillRect(0, 0, w, h)
  ctx.drawImage(img, 0, 0, w, h)

  let q = 0.72
  let url = canvas.toDataURL('image/jpeg', q)
  if (url.length > 900000) {
    q = 0.5
    url = canvas.toDataURL('image/jpeg', q)
  }
  if (url.length > 1600000) throw new Error('too-big')
  return url
}
