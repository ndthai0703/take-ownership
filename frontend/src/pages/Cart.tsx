import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getProducts, getQuote, type Product, type Quote } from '../api'
import { money } from '../components'
import { useCart } from '../cart'

export default function Cart() {
  const { items, setQty, remove } = useCart()
  const nav = useNavigate()
  const [products, setProducts] = useState<Product[]>([])
  const [quote, setQuote] = useState<Quote | null>(null)
  const [error, setError] = useState('')

  useEffect(() => { getProducts().then(setProducts).catch(() => {}) }, [])

  useEffect(() => {
    if (items.length === 0) { setQuote(null); return }
    getQuote(items).then(setQuote).catch(e => setError(e.message))
  }, [items])

  const nameOf = (id: string) => products.find(p => p.id === id)?.name ?? id

  if (items.length === 0)
    return <div className="panel"><p className="empty">Giỏ trống.</p>
      <Link className="btn primary" to="/">Mua sắm</Link></div>

  return (
    <div className="cart">
      <h1>Giỏ hàng</h1>
      {error && <p className="error">{error}</p>}
      <table className="table">
        <thead><tr><th>Sản phẩm</th><th>Giá</th><th>Số lượng</th><th>Thành tiền</th><th /></tr></thead>
        <tbody>
          {items.map(i => (
            <tr key={i.product_id}>
              <td>{nameOf(i.product_id)}</td>
              <td className="mono">{quote ? money(quote.items.find(x => x.product_id === i.product_id)?.unit_price ?? 0) : '…'}</td>
              <td>
                <input type="number" min={1} value={i.quantity}
                  onChange={e => setQty(i.product_id, +e.target.value)} className="input qty" />
              </td>
              <td className="mono">{quote ? money(quote.items.find(x => x.product_id === i.product_id)?.line_total ?? 0) : '…'}</td>
              <td><button className="linklike" onClick={() => remove(i.product_id)}>Xóa</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      {quote && (
        <div className="panel totals">
          <div>Tạm tính: <span className="mono">{money(quote.subtotal)}</span></div>
          <div>Phí vận chuyển: <span className="mono">{money(quote.shipping_fee)}</span></div>
          <div className="grand">Tổng: <span className="mono">{money(quote.total)}</span></div>
          <button className="btn primary" onClick={() => nav('/checkout')}>Thanh toán</button>
        </div>
      )}
    </div>
  )
}
