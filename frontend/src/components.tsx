import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useCart } from './cart'
import { GRADE_LABELS } from './api'

export function money(n: number): string {
  return new Intl.NumberFormat('vi-VN').format(n) + ' ₫'
}

export function Money({ v }: { v: number }) {
  return <span className="money">{money(v)}</span>
}

export const GRADE_CLASS: Record<string, string> = {
  A: 'grade-a', B: 'grade-b', C: 'grade-c', Parts: 'grade-parts',
}

export function GradeBadge({ grade }: { grade: string }) {
  return <span className={`badge ${GRADE_CLASS[grade] ?? ''}`} title={GRADE_LABELS[grade]}>
    {grade} · {GRADE_LABELS[grade]}
  </span>
}

export function BatteryBar({ value }: { value: number | null }) {
  if (value === null) return null
  const cls = value >= 80 ? 'bat-high' : value >= 50 ? 'bat-mid' : 'bat-low'
  return (
    <div className="battery">
      <div className="battery-track"><div className={`battery-fill ${cls}`} style={{ width: `${value}%` }} /></div>
      <span className="battery-num mono">{value}%</span>
    </div>
  )
}

export function Header() {
  const { count } = useCart()
  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="logo">Take<span>Ownership</span></Link>
        <nav className="nav">
          <Link to="/admin/products">Admin</Link>
          <Link to="/cart" className="cart-link">Cart
            {count > 0 && <span className="cart-count mono">{count}</span>}
          </Link>
        </nav>
      </div>
    </header>
  )
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="page">
      <Header />
      <main className="main">{children}</main>
      <footer className="footer">Take Ownership — thiết bị like-new, giá rõ ràng.</footer>
    </div>
  )
}
