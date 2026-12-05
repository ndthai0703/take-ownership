import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getProduct, imageUrl, GRADE_LABELS, type Product } from '../api'
import { GradeBadge, BatteryBar, Money } from '../components'
import { useCart } from '../cart'

export default function Product() {
  const { id } = useParams()
  const nav = useNavigate()
  const { add } = useCart()
  const [p, setP] = useState<Product | null>(null)
  const [qty, setQty] = useState(1)
  const [error, setError] = useState('')

  useEffect(() => {
    getProduct(id!).then(setP).catch(e => setError(e.message))
  }, [id])

  if (error) return <p className="error">{error}</p>
  if (!p) return <p className="empty">Đang tải…</p>

  const out = p.stock === 0

  return (
    <div className="product">
      <div className="product-img">
        {p.image
          ? <img src={imageUrl(p)} alt={p.name} />
          : <div className="noimg">Không có ảnh</div>}
      </div>
      <div className="product-info">
        <h1>{p.name}</h1>
        <div className="product-badges">
          <GradeBadge grade={p.grade} />
          <span className="badge cat">{p.category}</span>
        </div>
        {p.battery !== null && (
          <div className="product-battery">
            <span className="label">Pin</span>
            <BatteryBar value={p.battery} />
          </div>
        )}
        <p className="desc">{p.description}</p>
        <p className="label">Tồn kho: <span className="mono">{p.stock}</span></p>
        <p className="price big"><Money v={p.price} /></p>
        <div className="buyrow">
          <input type="number" min={1} max={p.stock} value={qty}
            onChange={e => setQty(Math.max(1, Math.min(p.stock, +e.target.value || 1)))}
            className="input qty" />
          <button className="btn primary" disabled={out}
            onClick={() => { add(p.id, qty); nav('/cart') }}>
            {out ? 'Sold out' : 'Thêm vào giỏ'}
          </button>
        </div>
      </div>
    </div>
  )
}
