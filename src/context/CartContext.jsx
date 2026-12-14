import { createContext, useContext, useEffect, useState } from 'react'
import { productById } from '../data/products'
import { read, save } from '../utils/storage'

const CartContext = createContext(null)
export const useCart = () => useContext(CartContext)
export const MAX_QTY = 99

function loadCart() {
  const cart = read('cart', [])
  if (!Array.isArray(cart)) return []
  return cart.filter(row => {
    const product = productById[row?.id]
    return product?.flavors && (product.flavors[0] ? product.flavors.includes(row.flavor) : row.flavor === '') &&
      Number.isInteger(row.qty) && row.qty > 0 && row.qty <= MAX_QTY
  }).map(({ id, flavor, qty }) => ({ id, flavor, qty }))
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(loadCart)

  useEffect(() => save('cart', cart), [cart])

  function add(product, flavor = product.flavors[0] || '', qty = 1) {
    const matches = row => row.id === product.id && row.flavor === flavor
    setCart(current => current.some(matches)
      ? current.map(row => matches(row) ? { ...row, qty: Math.min(MAX_QTY, row.qty + qty) } : row)
      : [...current, { id: product.id, flavor, qty }])
  }

  function update(index, qty) {
    setCart(current => current.map((row, i) => i === index
      ? { ...row, qty: Math.min(MAX_QTY, qty) } : row).filter(row => row.qty > 0))
  }

  const items = cart.map(row => ({ ...row, product: productById[row.id] }))
  const count = items.reduce((total, row) => total + row.qty, 0)
  const subtotal = items.reduce((total, row) => total + row.qty * row.product.price, 0)
  const delivery = subtotal > 0 && subtotal < 2000 ? 49 : 0

  return <CartContext.Provider value={{
    items, count, subtotal, delivery, total: subtotal + delivery, add, update, clear: () => setCart([]),
  }}>
    {children}
  </CartContext.Provider>
}
