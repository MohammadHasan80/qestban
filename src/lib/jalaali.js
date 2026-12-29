// تبدیل تاریخ میلادی/شمسی (الگوریتم استاندارد jalaali)

const div = (a, b) => Math.trunc(a / b)
const mod = (a, b) => a - Math.trunc(a / b) * b
const pad2 = (n) => String(n).padStart(2, '0')

const breaks = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178]

function jalCal(jy, withoutLeap) {
  let bl = breaks.length,
    gy = jy + 621,
    leapJ = -14,
    jp = breaks[0],
    jm,
    jump = 0,
    leap = 0,
    n,
    i
  for (i = 1; i < bl; i += 1) {
    jm = breaks[i]
    jump = jm - jp
    if (jy < jm) break
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4)
    jp = jm
  }
  n = jy - jp
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4)
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1
  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150
  const march = 20 + leapJ - leapG
  if (!withoutLeap) {
    if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33
    leap = mod(mod(n + 1, 33) - 1, 4)
    if (leap === -1) leap = 4
  }
  return { leap, gy, march }
}

function g2d(gy, gm, gd) {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752
  return d
}

function d2g(jdn) {
  let j = 4 * jdn + 139361631
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908
  const i = div(mod(j, 1461), 4) * 5 + 308
  const gd = div(mod(i, 153), 5) + 1
  const gm = mod(div(i, 153), 12) + 1
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6)
  return { gy, gm, gd }
}

function j2d(jy, jm, jd) {
  const r = jalCal(jy, true)
  return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1
}

function d2j(jdn) {
  const gy = d2g(jdn).gy
  let jy = gy - 621
  const r = jalCal(jy, false)
  const jdn1f = g2d(gy, 3, r.march)
  let k = jdn - jdn1f
  if (k >= 0) {
    if (k <= 185) return { jy, jm: 1 + div(k, 31), jd: mod(k, 31) + 1 }
    k -= 186
  } else {
    jy -= 1
    k += 179
    if (r.leap === 1) k += 1
  }
  return { jy, jm: 7 + div(k, 30), jd: mod(k, 30) + 1 }
}

export function isLeapJalaaliYear(jy) {
  return jalCal(jy).leap === 0
}

export function jalaaliMonthLength(jy, jm) {
  if (jm <= 6) return 31
  if (jm <= 11) return 30
  return isLeapJalaaliYear(jy) ? 30 : 29
}

// "YYYY-MM-DD" (میلادی) → {jy, jm, jd}
export function toJalaali(dateStr) {
  if (!dateStr) return null
  const [gy, gm, gd] = String(dateStr).slice(0, 10).split('-').map(Number)
  if (!gy || !gm || !gd) return null
  return d2j(g2d(gy, gm, gd))
}

// {jy, jm, jd} → "YYYY-MM-DD" (میلادی)
export function jalaaliToStr(jy, jm, jd) {
  const g = d2g(j2d(jy, jm, jd))
  return `${g.gy}-${pad2(g.gm)}-${pad2(g.gd)}`
}

// تاریخ امروز به صورت "YYYY-MM-DD" (میلادی، ساعت محلی)
export function todayStr() {
  const d = new Date()
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

// n ماه شمسی اضافه کن (با clamp روز آخر ماه)
export function addJalaaliMonths(dateStr, n) {
  const j = toJalaali(dateStr)
  if (!j) return dateStr
  const total = j.jy * 12 + (j.jm - 1) + n
  const jy = Math.floor(total / 12)
  const jm = mod(total, 12) + 1
  return jalaaliToStr(jy, jm, Math.min(j.jd, jalaaliMonthLength(jy, jm)))
}

// چند روز از امروز (منفی = گذشته)
export function daysFromToday(dateStr) {
  if (!dateStr) return null
  const [gy, gm, gd] = String(dateStr).slice(0, 10).split('-').map(Number)
  const d = new Date(gy, gm - 1, gd)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((d.getTime() - today.getTime()) / 86400000)
}

// اولین روز هفته‌ی ماه (۰ = شنبه)
export function firstWeekdayOfMonth(jy, jm) {
  const [gy, gm, gd] = jalaaliToStr(jy, jm, 1).split('-').map(Number)
  return (new Date(gy, gm - 1, gd).getDay() + 1) % 7
}
