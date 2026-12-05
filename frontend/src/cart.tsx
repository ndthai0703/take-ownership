import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export interface CartItem { product_id: string; quantity: number }

interface CartCtx {
  items: CartItem[]
  add: (id: string, qty: number) => void
  setQty: (id: string, qty: number) => void
  remove: (id: string) => void
  clear: () => void
  count: number
}

const Ctx = createContext<CartCtx>(null as unknown as CartCtx)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('to-cart') || '[]')
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem('to-cart', JSON.stringify(items))
  }, [items])

  const add = (id: string, qty: number) =>
    setItems(prev => {
      const found = prev.find(i => i.product_id === id)
      if (found)
        return prev.map(i => i.product_id === id ? { ...i, quantity: i.quantity + qty } : i)
      return [...prev, { product_id: id, quantity: qty }]
    })

  const setQty = (id: string, qty: number) =>
    setItems(prev => qty <= 0
      ? prev.filter(i => i.product_id !== id)
      : prev.map(i => i.product_id === id ? { ...i, quantity: qty } : i))

  const remove = (id: string) => setItems(prev => prev.filter(i => i.product_id !== id))
  const clear = () => setItems([])

  const count = items.reduce((s, i) => s + i.quantity, 0)

  return <Ctx.Provider value={{ items, add, setQty, remove, clear, count }}>{children}</Ctx.Provider>
}

export function useCart() {
  return useContext(Ctx)
}
