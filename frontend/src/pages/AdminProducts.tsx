import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  getProducts, createProduct, updateProduct, imageUrl,
  CATEGORIES, GRADES, GRADE_LABELS, type Product,
} from '../api'
import { money } from '../components'

const empty = {
  name: '', category: 'Laptop', grade: 'A', battery: 90,
  price: 1000000, stock: 1, description: '', image: '',
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [form, setForm] = useState({ ...empty, battery: 90 as number | null })
  const [editId, setEditId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)

  const load = () => getProducts().then(setProducts).catch(e => setError(e.message))
  useEffect(() => { load() }, [])

  const startEdit = (p: Product) => {
    setEditId(p.id)
    setForm({
      name: p.name, category: p.category, grade: p.grade, battery: p.battery,
      price: p.price, stock: p.stock, description: p.description,
      image: p.image ? p.image.split('/').pop() || '' : '',
    })
    setShowForm(true)
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const payload = { ...form, battery: form.category === 'Accessory' ? null : Number(form.battery), stock: Number(form.stock), price: Number(form.price) }
    try {
      if (editId) await updateProduct(editId, payload)
      else await createProduct(payload)
      setForm({ ...empty, battery: 90 })
      setEditId(null)
      setShowForm(false)
      load()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <div>
      <div className="admin-head">
        <h1>Sản phẩm</h1>
        <nav className="admin-nav">
          <Link to="/admin/products">Sản phẩm</Link>
          <Link to="/admin/orders">Đơn hàng</Link>
        </nav>
        <button className="btn" onClick={() => { setShowForm(!showForm); setEditId(null) }}>
          {showForm ? 'Đóng' : 'Thêm sản phẩm'}
        </button>
      </div>
      {error && <p className="error">{error}</p>}

      {showForm && (
        <form onSubmit={submit} className="panel form" noValidate>
          <h2>{editId ? 'Sửa' : 'Thêm'} sản phẩm</h2>
          <label className="field"><span>Tên</span>
            <input className="input" value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })} /></label>
          <label className="field"><span>Danh mục</span>
            <select className="input" value={form.category}
              onChange={e => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select></label>
          <label className="field"><span>Grade</span>
            <select className="input" value={form.grade}
              onChange={e => setForm({ ...form, grade: e.target.value })}>
              {GRADES.map(g => <option key={g}>{g} · {GRADE_LABELS[g]}</option>)}
            </select></label>
          <label className="field"><span>Pin %</span>
            <input type="number" min={0} max={100} className="input" value={form.battery ?? ''}
              disabled={form.category === 'Accessory'}
              onChange={e => setForm({ ...form, battery: +e.target.value })} /></label>
          <label className="field"><span>Giá (VND)</span>
            <input type="number" min={0} className="input" value={form.price}
              onChange={e => setForm({ ...form, price: +e.target.value })} /></label>
          <label className="field"><span>Tồn kho</span>
            <input type="number" min={0} className="input" value={form.stock}
              onChange={e => setForm({ ...form, stock: +e.target.value })} /></label>
          <label className="field"><span>Mô tả</span>
            <textarea className="input" value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })} /></label>
          <label className="field"><span>Ảnh (tên file trong seed/images/)</span>
            <input className="input" value={form.image}
              onChange={e => setForm({ ...form, image: e.target.value })} /></label>
          <button className="btn primary">{editId ? 'Lưu' : 'Tạo'}</button>
        </form>
      )}

      <table className="table">
        <thead><tr><th>Ảnh</th><th>Tên</th><th>Danh mục</th><th>Grade</th><th>Pin</th><th>Giá</th><th>Tồn</th><th /></tr></thead>
        <tbody>
          {products.map(p => (
            <tr key={p.id}>
              <td>{p.image
                ? <img className="thumb" src={imageUrl(p)} alt="" />
                : '—'}</td>
              <td>{p.name}</td>
              <td>{p.category}</td>
              <td>{p.grade}</td>
              <td className="mono">{p.battery ?? '—'}</td>
              <td className="mono">{money(p.price)}</td>
              <td className="mono">{p.stock}</td>
              <td><button className="linklike" onClick={() => startEdit(p)}>Sửa</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
