import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts, imageUrl, CATEGORIES, GRADES, type Product } from '../api'
import { GradeBadge, BatteryBar, Money } from '../components'

export default function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [grade, setGrade] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    getProducts({ search, category, grade })
      .then(setProducts)
      .catch(e => setError(e.message))
  }, [search, category, grade])

  return (
    <>
      <section className="hero">
        <h1>Thiết bị like-new, <em>điều kiện rõ ràng</em></h1>
        <p className="hero-sub">Máy đã kiểm định. Grade và pin ghi rõ từng máy.</p>
      </section>

      <div className="filters">
        <input
          placeholder="Tìm theo tên…" value={search}
          onChange={e => setSearch(e.target.value)} className="input search" />
        <select value={category} onChange={e => setCategory(e.target.value)} className="input">
          <option value="">Mọi danh mục</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={grade} onChange={e => setGrade(e.target.value)} className="input">
          <option value="">Mọi grade</option>
          {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
        </select>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="grid">
        {products.map(p => (
          <Link key={p.id} to={`/product/${p.id}`} className={`card ${p.stock === 0 ? 'soldout' : ''}`}>
            <div className="card-img">
              {p.image
                ? <img src={imageUrl(p)} alt={p.name} loading="lazy" />
                : <div className="noimg">Không có ảnh</div>}
              {p.stock === 0 && <span className="soldout-tag">Sold out</span>}
            </div>
            <div className="card-body">
              <h3>{p.name}</h3>
              <GradeBadge grade={p.grade} />
              {p.battery !== null && <BatteryBar value={p.battery} />}
              <p className="price"><Money v={p.price} /></p>
            </div>
          </Link>
        ))}
      </div>
      {products.length === 0 && !error && <p className="empty">Không có thiết bị nào.</p>}
    </>
  )
}
