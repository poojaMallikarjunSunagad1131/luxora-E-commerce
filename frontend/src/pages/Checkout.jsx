import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { checkout } from '../services/api'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { CreditCard, Truck, User, MapPin } from 'lucide-react'

const Checkout = () => {
  const navigate = useNavigate()
  const { emptyCart, total, items } = useCart()
  const { showToast } = useToast()

  // Form Fields
  const [customer, setCustomer] = useState({ name: '', email: '', phone: '' })
  const [address, setAddress] = useState({ street: '', city: '', state: '', pincode: '', country: 'India' })
  const [shippingMethod, setShippingMethod] = useState('standard') // standard, express
  const [paymentMethod, setPaymentMethod] = useState('cod') // cod, card, upi
  const [loading, setLoading] = useState(false)

  // Redirect if cart is empty
  useEffect(() => {
    if (items.length === 0 && !loading) {
      showToast("Your cart is empty. Please add products first.", "error")
      navigate('/products')
    }
  }, [items, navigate, showToast])

  const validateForm = () => {
    if (!customer.name.trim() || !customer.email.trim() || !customer.phone.trim()) {
      showToast("Please fill in all customer information.", "error")
      return false
    }
    if (!address.street.trim() || !address.city.trim() || !address.state.trim() || !address.pincode.trim()) {
      showToast("Please complete your shipping address.", "error")
      return false
    }
    const phoneRegex = /^[0-9]{10}$/
    if (!phoneRegex.test(customer.phone.replace(/[\s-+]/g, '').slice(-10))) {
      showToast("Please enter a valid 10-digit phone number.", "error")
      return false
    }
    const pinRegex = /^[0-9]{6}$/
    if (!pinRegex.test(address.pincode.trim())) {
      showToast("Please enter a valid 6-digit pincode.", "error")
      return false
    }
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return

    // Compile address object into a single string for backend
    const fullAddressString = `${address.street}, ${address.city}, ${address.state} - ${address.pincode}, ${address.country}. Contact: ${customer.name} (${customer.phone})`

    try {
      setLoading(true)
      showToast("Placing your order...", "success")
      
      const response = await checkout(fullAddressString)
      const newOrder = response.data.order

      // Clear the local state cart
      await emptyCart()
      
      showToast('Order placed successfully!', 'success')
      
      // Redirect to Order Detail page
      navigate(`/orders/${newOrder.id}`)
    } catch (err) {
      console.error(err)
      const errMsg = err.response?.data?.detail || 'Unable to place your order. Please try again.'
      showToast(errMsg, 'error')
    } finally {
      setLoading(false)
    }
  }

  // Cost calculations
  const shippingCost = shippingMethod === 'express' ? 999 : (total > 15000 ? 0 : 499)
  const tax = Math.round(total * 0.18)
  const grandTotal = total + shippingCost + tax

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      
      {/* Title */}
      <div style={{ borderBottom: '1px solid #ddd8d0', paddingBottom: '20px' }}>
        <h1 style={{ fontSize: '36px', fontWeight: 800, letterSpacing: '-1px' }}>Checkout</h1>
        <p style={{ color: '#707070', fontSize: '15px', marginTop: '4px' }}>Provide delivery details and secure payment.</p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '40px' }} className="lg:grid-cols-[1.2fr_0.8fr]">
        
        {/* Left Columns - Form Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          {/* Section 1: Customer Info */}
          <div style={{ background: '#fff', border: '1px solid #ddd8d0', borderRadius: '24px', padding: '30px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <User size={18} style={{ color: '#b5945b' }} /> Customer Information
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }} className="max-sm:grid-cols-1">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>Full Name</label>
                <input 
                  type="text" 
                  value={customer.name}
                  onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                  placeholder="John Doe"
                  style={{ padding: '12px 14px', borderRadius: '10px', border: '1px solid #ddd8d0', fontSize: '14px', outline: 'none' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>Email Address</label>
                <input 
                  type="email" 
                  value={customer.email}
                  onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                  placeholder="john@example.com"
                  style={{ padding: '12px 14px', borderRadius: '10px', border: '1px solid #ddd8d0', fontSize: '14px', outline: 'none' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', gridColumn: 'span 2' }} className="max-sm:col-span-1">
                <label style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>Phone Number</label>
                <input 
                  type="tel" 
                  value={customer.phone}
                  onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                  placeholder="9876543210"
                  style={{ padding: '12px 14px', borderRadius: '10px', border: '1px solid #ddd8d0', fontSize: '14px', outline: 'none' }}
                />
              </div>
            </div>
          </div>

          {/* Section 2: Shipping Address */}
          <div style={{ background: '#fff', border: '1px solid #ddd8d0', borderRadius: '24px', padding: '30px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <MapPin size={18} style={{ color: '#b5945b' }} /> Delivery Address
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>Street Address</label>
                <input 
                  type="text" 
                  value={address.street}
                  onChange={(e) => setAddress({ ...address, street: e.target.value })}
                  placeholder="123 Luxury Avenue, Suite 40"
                  style={{ padding: '12px 14px', borderRadius: '10px', border: '1px solid #ddd8d0', fontSize: '14px', outline: 'none' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }} className="max-sm:grid-cols-1">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>City</label>
                  <input 
                    type="text" 
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    placeholder="Mumbai"
                    style={{ padding: '12px 14px', borderRadius: '10px', border: '1px solid #ddd8d0', fontSize: '14px', outline: 'none' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>State / Region</label>
                  <input 
                    type="text" 
                    value={address.state}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                    placeholder="Maharashtra"
                    style={{ padding: '12px 14px', borderRadius: '10px', border: '1px solid #ddd8d0', fontSize: '14px', outline: 'none' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>Pincode</label>
                  <input 
                    type="text" 
                    value={address.pincode}
                    onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                    placeholder="400001"
                    style={{ padding: '12px 14px', borderRadius: '10px', border: '1px solid #ddd8d0', fontSize: '14px', outline: 'none' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>Country</label>
                  <input 
                    type="text" 
                    value={address.country}
                    onChange={(e) => setAddress({ ...address, country: e.target.value })}
                    placeholder="India"
                    style={{ padding: '12px 14px', borderRadius: '10px', border: '1px solid #ddd8d0', fontSize: '14px', outline: 'none' }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Delivery Options */}
          <div style={{ background: '#fff', border: '1px solid #ddd8d0', borderRadius: '24px', padding: '30px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Truck size={18} style={{ color: '#b5945b' }} /> Delivery Speed
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <label 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '16px',
                  borderRadius: '12px',
                  border: shippingMethod === 'standard' ? '2px solid #b5945b' : '1px solid #ddd8d0',
                  background: shippingMethod === 'standard' ? '#faf9f6' : 'transparent',
                  cursor: 'pointer'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <input 
                    type="radio" 
                    name="shipping" 
                    checked={shippingMethod === 'standard'}
                    onChange={() => setShippingMethod('standard')}
                    style={{ accentColor: '#b5945b' }}
                  />
                  <div>
                    <strong style={{ fontSize: '14px' }}>Standard Delivery</strong>
                    <p style={{ fontSize: '12px', color: '#707070', marginTop: '2px' }}>Delivered in 4–7 business days</p>
                  </div>
                </div>
                <span style={{ fontSize: '14px', fontWeight: 600 }}>
                  {total > 15000 ? "FREE" : "₹499"}
                </span>
              </label>
              <label 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '16px',
                  borderRadius: '12px',
                  border: shippingMethod === 'express' ? '2px solid #b5945b' : '1px solid #ddd8d0',
                  background: shippingMethod === 'express' ? '#faf9f6' : 'transparent',
                  cursor: 'pointer'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <input 
                    type="radio" 
                    name="shipping" 
                    checked={shippingMethod === 'express'}
                    onChange={() => setShippingMethod('express')}
                    style={{ accentColor: '#b5945b' }}
                  />
                  <div>
                    <strong style={{ fontSize: '14px' }}>Express Delivery</strong>
                    <p style={{ fontSize: '12px', color: '#707070', marginTop: '2px' }}>Delivered in 1–2 business days</p>
                  </div>
                </div>
                <span style={{ fontSize: '14px', fontWeight: 600 }}>₹999</span>
              </label>
            </div>
          </div>

          {/* Section 4: Payment UI Mockup */}
          <div style={{ background: '#fff', border: '1px solid #ddd8d0', borderRadius: '24px', padding: '30px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <CreditCard size={18} style={{ color: '#b5945b' }} /> Payment Options
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }} className="max-sm:grid-columns-1">
              <label 
                style={{
                  padding: '16px',
                  borderRadius: '12px',
                  border: paymentMethod === 'cod' ? '2px solid #b5945b' : '1px solid #ddd8d0',
                  background: paymentMethod === 'cod' ? '#faf9f6' : '#fff',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  alignItems: 'center'
                }}
              >
                <input 
                  type="radio" 
                  name="payment" 
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                  style={{ accentColor: '#b5945b' }}
                />
                <span style={{ fontSize: '13px', fontWeight: 600 }}>Cash on Delivery</span>
              </label>
              
              <label 
                style={{
                  padding: '16px',
                  borderRadius: '12px',
                  border: paymentMethod === 'card' ? '2px solid #b5945b' : '1px solid #ddd8d0',
                  background: paymentMethod === 'card' ? '#faf9f6' : '#fff',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  alignItems: 'center'
                }}
              >
                <input 
                  type="radio" 
                  name="payment" 
                  checked={paymentMethod === 'card'}
                  onChange={() => setPaymentMethod('card')}
                  style={{ accentColor: '#b5945b' }}
                />
                <span style={{ fontSize: '13px', fontWeight: 600 }}>Credit/Debit Card</span>
              </label>

              <label 
                style={{
                  padding: '16px',
                  borderRadius: '12px',
                  border: paymentMethod === 'upi' ? '2px solid #b5945b' : '1px solid #ddd8d0',
                  background: paymentMethod === 'upi' ? '#faf9f6' : '#fff',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  alignItems: 'center'
                }}
              >
                <input 
                  type="radio" 
                  name="payment" 
                  checked={paymentMethod === 'upi'}
                  onChange={() => setPaymentMethod('upi')}
                  style={{ accentColor: '#b5945b' }}
                />
                <span style={{ fontSize: '13px', fontWeight: 600 }}>UPI Payments</span>
              </label>
            </div>

            {paymentMethod === 'card' && (
              <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '12px', background: '#faf9f6', padding: '20px', borderRadius: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '10px', fontWeight: 700 }}>CARD NUMBER</label>
                  <input type="text" placeholder="4111 2222 3333 4444" style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ddd8d0', outline: 'none', background: '#fff' }} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '10px', fontWeight: 700 }}>EXPIRATION DATE</label>
                    <input type="text" placeholder="MM/YY" style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ddd8d0', outline: 'none', background: '#fff' }} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '10px', fontWeight: 700 }}>CVV CODE</label>
                    <input type="password" placeholder="123" style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ddd8d0', outline: 'none', background: '#fff' }} />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'upi' && (
              <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '4px', background: '#faf9f6', padding: '20px', borderRadius: '16px' }}>
                <label style={{ fontSize: '10px', fontWeight: 700 }}>UPI ID (VPA)</label>
                <input type="text" placeholder="username@upi" style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ddd8d0', outline: 'none', background: '#fff' }} />
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Summary & Submission */}
        <div>
          <div 
            style={{
              background: '#fff',
              border: '1px solid #ddd8d0',
              borderRadius: '24px',
              padding: '30px',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              position: 'sticky',
              top: '110px'
            }}
          >
            <h2 style={{ fontSize: '20px', fontWeight: 800, borderBottom: '1px solid #ddd8d0', paddingBottom: '14px' }}>
              Summary
            </h2>

            {/* Micro items list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '160px', overflowY: 'auto' }}>
              {items.map((item) => (
                <div key={item.cart_item_id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                  <span style={{ color: '#555' }}>{item.name} <strong style={{ color: '#171717' }}>× {item.quantity}</strong></span>
                  <strong>₹{item.item_total.toLocaleString('en-IN')}</strong>
                </div>
              ))}
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid #ddd8d0' }} />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#555' }}>
                <span>Subtotal</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#555' }}>
                <span>Shipping</span>
                <span>{shippingCost === 0 ? 'FREE' : `₹${shippingCost}`}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#555' }}>
                <span>GST (18% est.)</span>
                <span>₹{tax.toLocaleString('en-IN')}</span>
              </div>
              
              <hr style={{ border: 'none', borderTop: '1px solid #ddd8d0', margin: '6px 0' }} />
              
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 800 }}>
                <span>Grand Total</span>
                <span style={{ color: '#b5945b' }}>₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              style={{
                width: '100%',
                padding: '16px',
                borderRadius: '30px',
                background: '#171717',
                color: '#fff',
                border: 'none',
                fontWeight: 600,
                fontSize: '15px',
                cursor: loading ? 'not-allowed' : 'pointer',
                textAlign: 'center',
                opacity: loading ? 0.7 : 1,
                transition: 'all 0.3s'
              }}
            >
              {loading ? 'Placing your order...' : 'Place Order'}
            </button>

            <Link 
              to="/cart" 
              style={{ textAlign: 'center', fontSize: '13px', fontWeight: 600, color: '#707070', textDecoration: 'none' }}
            >
              Back to Shopping Cart
            </Link>
          </div>
        </div>

      </form>

    </div>
  )
}

export default Checkout
