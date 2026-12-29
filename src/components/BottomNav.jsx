import React from 'react'
import { NavLink } from 'react-router-dom'
import { House, ReceiptText, Users, ChartColumn, Settings } from '../lib/icons'

const items = [
  { to: '/', label: 'خانه', icon: House, end: true },
  { to: '/installments', label: 'اقساط', icon: ReceiptText },
  { to: '/people', label: 'اشخاص', icon: Users },
  { to: '/reports', label: 'گزارش', icon: ChartColumn },
  { to: '/settings', label: 'تنظیمات', icon: Settings },
]

export default function BottomNav() {
  return (
    <nav
      className="fixed inset-x-3 z-40 mx-auto flex max-w-md items-stretch rounded-[22px] border border-border/60 bg-card/95 px-1 pt-1 shadow-[0_10px_36px_-8px_rgba(0,0,0,0.28)] backdrop-blur-xl"
      style={{ bottom: '8px', paddingBottom: 'max(10px, calc(env(safe-area-inset-bottom, 0px) - 8px))' }}
    >
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={(e) => {
            if (window.location.hash === `#${to}` || (end && window.location.hash === '#/')) {
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }
          }}
          className={({ isActive }) =>
            `flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 text-sm transition-colors ${
              isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Icon className={`h-[21px] w-[21px] ${isActive ? 'stroke-[2.5]' : ''}`} />
              <span className="font-medium">{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
