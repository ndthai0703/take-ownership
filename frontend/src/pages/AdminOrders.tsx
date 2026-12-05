import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getOrders, type OrderRecord } from '../api'
import { money } from '../components'

export default function AdminOrders() {
  const [orders, setOrders] = useState<OrderRecord[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    getOrders().then(setOrders).catch(e => setError(e.message))
  }, [])

  return (
    <div>
      <div className="admin-head">
        <h1>Đơn hàng</h1>
        <nav className="admin-nav">
          <Link to="/admin/products">Sản phẩm</Link>
          <Link to="/admin/orders">Đơn hàng</Link>
        </nav>
      </div>
      {error && <p className="error">{error}</p>}
      {orders.length === 0 && <p className="empty">Chưa có đơn nào.</p>}
      {orders.length > 0 && (
        <table className="table">
          <thead>
            <tr><th>Mã đơn</th><th>Khách</th><th>Sản phẩm</th><th>Phí ship</th><th>Tổng</th><th>Trạng thái</th><th>Ngày</th></tr>
          </thead>
          <tbody>
            {orders.map(o => (
              <tr key={o.id}>
                <td className="mono">{o.code}</td>
                <td>{o.customer.name}<br /><span className="hint">{o.customer.phone}</span></td>
                <td>{o.lines.map(l => `${l.name} ×${l.quantity}`).join(', ')}</td>
                <td className="mono">{money(o.shipping_fee)}</td>
                <td className="mono">{money(o.total)}</td>
                <td><span className={`badge st-${o.status.toLowerCase()}`}>{o.status}</span></td>
                <td className="hint">{new Date(o.created_at).toLocaleString('vi-VN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
