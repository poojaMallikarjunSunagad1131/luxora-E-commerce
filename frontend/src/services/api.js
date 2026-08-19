import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000',
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const login = (payload) => api.post('/auth/login', null, { params: payload })
export const register = (payload) => api.post('/auth/register', null, { params: payload })
export const getProducts = () => api.get('/products/')
export const getProduct = (id) => api.get(`/products/${id}`)
export const createProduct = (payload) => api.post('/products/', payload)
export const updateProduct = (id, payload) => api.put(`/products/${id}`, payload)
export const deleteProduct = (id) => api.delete(`/products/${id}`)
export const getMe = () => api.get('/users/me')
export const getUsers = () => api.get('/users/')
export const addToCart = (productId, quantity = 1) => api.post('/cart/add', null, { params: { product_id: productId, quantity } })
export const getCart = () => api.get('/cart/')
export const updateCartItem = (cartItemId, quantity) => api.put(`/cart/${cartItemId}`, null, { params: { quantity } })
export const removeCartItem = (cartItemId) => api.delete(`/cart/${cartItemId}`)
export const clearCart = () => api.delete('/cart/')
export const checkout = (shippingAddress) => api.post('/cart/checkout', null, { params: { shipping_address: shippingAddress } })
export const getOrders = () => api.get('/orders/')
export const getOrder = (id) => api.get(`/orders/${id}`)
export const getAllOrders = () => api.get('/orders/admin/all')
export const updateOrderStatus = (id, status) => api.put(`/orders/${id}/status`, null, { params: { status } })
export const getCategories = async () => {
  const res = await getProducts()
  const uniqueCategories = [...new Set(res.data.map(p => p.category).filter(Boolean))]
  return { data: uniqueCategories }
}

export default api

