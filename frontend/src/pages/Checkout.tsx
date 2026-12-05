import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createOrder } from '../api'
import { useCart } from '../cart'

const F = [
  { k: 'name', label: 'Họ tên' },
  { k: 'phone', label: 'Số điện thoại' },
  { k: 'email', label: 'Email' },
  { k: 'address', label: 'Địa chỉ' },
] as const

export default function Checkout() {
  const { items, clear } = useCart()
  const nav = useNavigate()
  const [v, setV] = useState({ name: '', phone: '', email: '', address: '' })
  const [errs, setErrs] = useState<Record<string, string>>({})
  const [serverErr, setServerErr] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    for (const f of F) if (!v[f.k].trim()) next[f.k] = 'Bắt buộc'
    if (v.phone && !/^0\d{9}$/.test(v.phone)) next.phone = '10 số, bắt đầu 0'
    if (v.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) next.email = 'Email không hợp lệ'
    setErrs(next)
    if (Object.keys(next).length) return
    setBusy(true)
    try {
      const res = await createOrder(v, items)
      clear()
      nav(`/confirmation/${res.code}`)
    } catch (err) {
      setServerErr((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (items.length === 0)
    return <div className="panel"><p className="empty">Giỏ trống, không đặt được.</p></div>

  return (
    <div className="checkout">
      <h1>Thanh toán</h1>
      <form onSubmit={submit} className="panel form" noValidate>
        {F.map(f => (
          <label key={f.k} className="field">
            <span>{f.label}</span>
            <input className="input" value={v[f.k]}
              onChange={e => setV({ ...v, [f.k]: e.target.value })} />
            {errs[f.k] && <span className="error">{errs[f.k]}</span>}
          </label>
        ))}
        {serverErr && <p className="error">{serverErr}</p>}
        <button className="btn primary" disabled={busy}>
          {busy ? 'Đang đặt…' : 'Đặt hàng (COD)'}
        </button>
      </form>
    </div>
  )
}
