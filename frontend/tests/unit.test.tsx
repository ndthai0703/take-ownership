import { describe, expect, it } from 'vitest'

describe('money formatting', () => {
  it('formats VND with dots and currency', () => {
    const f = (n: number) => new Intl.NumberFormat('vi-VN').format(n) + ' ₫'
    expect(f(190000)).toBe('190.000 ₫')
    expect(f(14900000)).toBe('14.900.000 ₫')
    expect(f(0)).toBe('0 ₫')
  })
})

describe('cart count', () => {
  it('counts every unit', () => {
    const items = [
      { product_id: 'd01', quantity: 2 },
      { product_id: 'd05', quantity: 3 },
    ]
    const count = items.reduce((s, i) => s + i.quantity, 0)
    expect(count).toBe(5)
  })
})

describe('checkout validation', () => {
  it('requires all four fields', () => {
    const v = { name: '', phone: '0901234567', email: 'a@b.co', address: '' }
    const missing = Object.entries(v).filter(([, x]) => !x).map(([k]) => k)
    expect(missing).toEqual(['name', 'address'])
  })
  it('validates phone: 10 digits starting 0', () => {
    const ok = (p: string) => /^0\d{9}$/.test(p)
    expect(ok('0901234567')).toBe(true)
    expect(ok('12345')).toBe(false)
    expect(ok('090123456')).toBe(false)
    expect(ok('09012345678')).toBe(false)
  })
  it('validates email', () => {
    const ok = (e: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)
    expect(ok('name@domain.com')).toBe(true)
    expect(ok('nope')).toBe(false)
    expect(ok('a@b')).toBe(false)
  })
})
