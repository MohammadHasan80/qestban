import React from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import BottomNav from './components/BottomNav'
import Home from './pages/Home'
import Installments from './pages/Installments'
import InstallmentDetail from './pages/InstallmentDetail'
import People from './pages/People'
import PersonDetail from './pages/PersonDetail'
import Reports from './pages/Reports'
import Settings from './pages/Settings'

function AppShell({ children }) {
  const location = useLocation()
  return (
    <div className="min-h-[100dvh] bg-background">
      <div className="safe-top mx-auto w-full max-w-2xl px-4 pb-36">
        <div key={location.pathname} className="page-anim">
          {children}
        </div>
      </div>
      <BottomNav />
    </div>
  )
}

const withShell = (Page) => (
  <AppShell>
    <Page />
  </AppShell>
)

export default function App() {
  return (
    <Routes>
      <Route path="/" element={withShell(Home)} />
      <Route path="/installments" element={withShell(Installments)} />
      <Route path="/installments/:id" element={withShell(InstallmentDetail)} />
      <Route path="/people" element={withShell(People)} />
      <Route path="/people/:id" element={withShell(PersonDetail)} />
      <Route path="/reports" element={withShell(Reports)} />
      <Route path="/settings" element={withShell(Settings)} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
