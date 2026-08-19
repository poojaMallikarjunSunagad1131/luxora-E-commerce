import { createContext, useContext, useMemo, useState } from 'react'
import { addToCart, clearCart, getCart, removeCartItem, updateCartItem } from '../services/api'

const CartContext = createContext(null)

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)

  const refreshCart = async () => {
    try {
      setLoading(true)
      const response = await getCart()
      setItems(response.data.items || [])
      setTotal(response.data.total || 0)
    } catch {
      setItems([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }

  const addItem = async (productId, quantity = 1) => {
    await addToCart(productId, quantity)
    await refreshCart()
  }

  const updateQuantity = async (cartItemId, quantity) => {
    await updateCartItem(cartItemId, quantity)
    await refreshCart()
  }

  const removeItem = async (cartItemId) => {
    await removeCartItem(cartItemId)
    await refreshCart()
  }

  const emptyCart = async () => {
    await clearCart()
    await refreshCart()
  }

  const value = useMemo(() => ({ items, total, loading, refreshCart, addItem, updateQuantity, removeItem, emptyCart }), [items, total, loading])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
