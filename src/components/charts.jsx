import React, { useState } from 'react'
import { toFa, compactMoney, moneyWithUnit } from '../lib/format'

// رنگ‌های توکن به صورت hsl
const primaryColor = 'hsl(var(--primary))'
const accentColor = 'hsl(var(--accent))'
const borderColor = 'hsl(var(--border))'
const mutedColor = 'hsl(var(--muted-foreground))'
const mutedBg = 'hsl(var(--muted))'
const cardBg = 'hsl(var(--card))'
const foregroundColor = 'hsl(var(--foreground))'

// نمودار ستونی دوتایی (پرداخت‌شده / مانده) — مثل Recharts اپ اصلی
export function MonthlyBarChart({ rows }) {
  const [hover, setHover] = useState(null)
  const data = rows.map((r) => ({
    name: r.label,
    paid: Math.round((r.paid / 1e6) * 10) / 10,
    unpaid: Math.round((r.unpaid / 1e6) * 10) / 10,
    raw: r,
  }))

  const W = 560
  const H = 240
  const padL = 44
  const padR = 8
  const padT = 8
  const padB = 26
  const innerW = W - padL - padR
  const innerH = H - padT - padB
  const maxValue = Math.max(1, ...data.map((d) => Math.max(d.paid, d.unpaid)))
  const niceMax = niceCeil(maxValue)
  const ticks = 4
  const bandW = innerW / Math.max(1, data.length)
  const barW = Math.min(26, bandW / 2.8)
  const y = (v) => padT + innerH - (v / niceMax) * innerH

  return (
    <div dir="ltr" className="relative h-60 w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" preserveAspectRatio="none" onMouseLeave={() => setHover(null)}>
        {/* خطوط شبکه افقی */}
        {Array.from({ length: ticks + 1 }, (_, i) => {
          const v = (niceMax / ticks) * i
          return (
            <line key={i} x1={padL} x2={W - padR} y1={y(v)} y2={y(v)} stroke={borderColor} strokeWidth="1" strokeDasharray="3 3" />
          )
        })}
        {/* برچسب محور y */}
        {Array.from({ length: ticks + 1 }, (_, i) => {
          const v = (niceMax / ticks) * i
          return (
            <text key={i} x={padL - 6} y={y(v) + 4} textAnchor="end" fontSize="12" fill={mutedColor}>
              {toFa(v)}
            </text>
          )
        })}
        {/* ستون‌ها */}
        {data.map((d, i) => {
          const cx = padL + bandW * i + bandW / 2
          const x1 = cx - barW - 1
          const x2 = cx + 1
          const isHover = hover === i
          return (
            <g key={d.name} onMouseEnter={() => setHover(i)}>
              <rect x={padL + bandW * i} y={padT} width={bandW} height={innerH} fill={isHover ? mutedBg : 'transparent'} opacity={isHover ? 0.5 : 0} rx="6" />
              <rect x={x1} y={y(d.paid)} width={barW} height={Math.max(0, padT + innerH - y(d.paid))} fill={primaryColor} rx="6" ry="6" />
              <rect x={x2} y={y(d.unpaid)} width={barW} height={Math.max(0, padT + innerH - y(d.unpaid))} fill={accentColor} rx="6" ry="6" />
              <text x={cx} y={H - 8} textAnchor="middle" fontSize="12" fill={mutedColor}>
                {d.name}
              </text>
            </g>
          )
        })}
      </svg>
      {hover !== null && data[hover] && (
        <div
          dir="rtl"
          className="pointer-events-none absolute top-2 rounded-xl border border-border bg-card px-3 py-2 text-sm shadow-lg"
          style={{ left: 12 }}
        >
          <p className="font-semibold">{data[hover].name}</p>
          <p className="num mt-0.5 text-muted-foreground">{moneyWithUnit(data[hover].raw.paid + data[hover].raw.unpaid)}</p>
        </div>
      )}
    </div>
  )
}

function niceCeil(v) {
  if (v <= 5) return 5
  const mag = Math.pow(10, Math.floor(Math.log10(v)))
  return Math.ceil(v / mag) * mag
}

// نمودار دونات وضعیت کل بدهی
export function DebtDonut({ paid, remaining, progress }) {
  const parts = [
    { name: 'پرداخت‌شده', value: paid, color: primaryColor },
    { name: 'مانده', value: remaining, color: accentColor },
  ].filter((p) => p.value > 0)

  if (parts.length === 0) return <p className="py-10 text-center text-sm text-muted-foreground">هنوز داده‌ای برای نمایش نیست</p>

  const total = parts.reduce((s, p) => s + p.value, 0)
  const R = 61
  const r = 42.5
  const C = 50
  const cx = 80
  let startAngle = -Math.PI / 2

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div dir="ltr" className="relative h-40 w-40 shrink-0">
        <svg viewBox="0 0 160 160" className="h-full w-full">
          {parts.map((p) => {
            const angle = (p.value / total) * Math.PI * 2
            const endAngle = startAngle + angle - 0.035 /* paddingAngle ~2deg */
            const x1 = cx + R * Math.cos(startAngle)
            const y1 = C + R * Math.sin(startAngle)
            const x2 = cx + R * Math.cos(endAngle)
            const y2 = C + R * Math.sin(endAngle)
            const xi = cx + r * Math.cos(endAngle)
            const yi = C + r * Math.sin(endAngle)
            const xo = cx + r * Math.cos(startAngle)
            const yo = C + r * Math.sin(startAngle)
            const large = angle > Math.PI ? 1 : 0
            const d = `M ${x1} ${y1} A ${R} ${R} 0 ${large} 1 ${x2} ${y2} L ${xi} ${yi} A ${r} ${r} 0 ${large} 0 ${xo} ${yo} Z`
            startAngle += angle
            return <path key={p.name} d={d} fill={p.color} />
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="num font-heading text-2xl font-extrabold">{toFa(progress)}٪</span>
          <span className="text-xs text-muted-foreground">پرداخت شده</span>
        </div>
      </div>
      <div className="w-full space-y-2">
        {parts.map((p) => (
          <div key={p.name} className="flex items-center gap-2 rounded-xl bg-muted/60 px-3 py-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: p.color }} />
            <span className="flex-1 text-sm text-muted-foreground">{p.name}</span>
            <span className="num text-sm font-semibold">{compactMoney(p.value)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
