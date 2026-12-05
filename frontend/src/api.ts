const BASE = '/api'

export interface Product {
  id: string
  name: string
  category: string
  grade: string
  battery: number | null
  price: number
  stock: number
  description: string
  image: string | null
}

export interface Quote {
  items: { product_id: string; name: string; unit_price: number; quantity: number; line_total: number }[]
  subtotal: number
  shipping_fee: number
  total: number
}

export interface OrderRecord {
  id: number
  code: string
  customer: { name: string; phone: string; email: string; address: string }
  lines: { name: string; quantity: number; unit_price: number }[]
  subtotal: number
  shipping_fee: number
  total: number
  status: string
  created_at: string
}

async function j<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.detail || res.statusText)
  }
  return res.json()
}

export function getProducts(params: { search?: string; category?: string; grade?: string } = {}) {
  const q = new URLSearchParams()
  if (params.search) q.set('search', params.search)
  if (params.category) q.set('category', params.category)
  if (params.grade) q.set('grade', params.grade)
  const s = q.toString()
  return fetch(`${BASE}/products${s ? '?' + s : ''}`).then(r => j<Product[]>(r))
}

export function getProduct(id: string) {
  return fetch(`${BASE}/products/${id}`).then(r => j<Product>(r))
}

export function createProduct(p: Omit<Product, 'id'>) {
  return fetch(`${BASE}/products`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(p),
  }).then(r => j<Product>(r))
}

export function updateProduct(id: string, p: Omit<Product, 'id'>) {
  return fetch(`${BASE}/products/${id}`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(p),
  }).then(r => j<Product>(r))
}

export function getQuote(items: { product_id: string; quantity: number }[]) {
  return fetch(`${BASE}/quote`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items }),
  }).then(r => j<Quote>(r))
}

export function createOrder(customer: { name: string; phone: string; email: string; address: string },
  items: { product_id: string; quantity: number }[]) {
  return fetch(`${BASE}/orders`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ customer, items }),
  }).then(r => j<{ code: string; total: number }>(r))
}

export function getOrders() {
  return fetch(`${BASE}/orders`).then(r => j<OrderRecord[]>(r))
}

export function imageUrl(p: Product) {
  return p.image ? `${BASE}/images/${p.image.split('/').pop()}` : ''
}

export const CATEGORIES = ['Laptop', 'Phone', 'Tablet', 'Accessory']
export const GRADES = ['A', 'B', 'C', 'Parts']
export const GRADE_LABELS: Record<string, string> = {
  A: 'Like new', B: 'Light wear', C: 'Visible wear', Parts: 'For parts',
}
