import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { Trash2, ArrowLeft, ShoppingBag } from 'lucide-react'

const Cart = () => {
  const { items, total, refreshCart, updateQuantity, removeItem, emptyCart, loading } = useCart()
  const { showToast } = useToast()
  const navigate = useNavigate()

  useEffect(() => {
    refreshCart()
  }, [])

  const handleQuantityChange = async (itemId, currentQty, amount, stockLimit = 100) => {
    const newQty = currentQty + amount
    if (newQty <= 0) {
      await handleRemove(itemId)
      return
    }
    try {
      await updateQuantity(itemId, newQty)
      showToast("Quantity updated", "success")
    } catch (err) {
      showToast(err.response?.data?.detail || "Not enough stock available", "error")
    }
  }

  const handleRemove = async (itemId) => {
    try {
      await removeItem(itemId)
      showToast("Item removed from cart", "success")
    } catch {
      showToast("Failed to remove item", "error")
    }
  }

  const handleClearCart = async () => {
    if (window.confirm("Are you sure you want to clear your cart?")) {
      try {
        await emptyCart()
        showToast("Cart cleared", "success")
      } catch {
        showToast("Failed to clear cart", "error")
      }
    }
  }

  // Calculate pricing segments
  const shipping = total > 15000 || total === 0 ? 0 : 499 // Free shipping for orders above 15,000
  const tax = Math.round(total * 0.18) // 18% GST estimate
  const grandTotal = total + shipping + tax

  if (loading && items.length === 0) {
    return (
      <div style={{ padding: '80px 0', display: 'flex', justifyContent: 'center' }}>
        <div 
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            border: '3px solid rgba(23, 23, 23, 0.1)',
            borderTopColor: '#b5945b',
            animation: 'spin 1s linear infinite'
          }}
        />
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      
      {/* Header */}
      <div style={{ borderBottom: '1px solid #ddd8d0', paddingBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '36px', fontWeight: 800, letterSpacing: '-1px' }}>Your Shopping Cart</h1>
          <p style={{ color: '#707070', fontSize: '15px', marginTop: '4px' }}>Review items added to your collection.</p>
        </div>
        {items.length > 0 && (
          <button 
            onClick={handleClearCart}
            style={{
              background: 'none',
              border: 'none',
              color: '#b91c1c',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Trash2 size={14} /> Clear Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div 
          style={{ 
            textAlign: 'center', 
            padding: '80px 20px',
            background: '#fff',
            border: '1px solid #ddd8d0',
            borderRadius: '24px'
          }}
        >
          <ShoppingBag size={48} style={{ margin: '0 auto 16px', color: '#777' }} />
          <h2 style={{ fontSize: '20px', fontWeight: 700 }}>Your cart is empty.</h2>
          <p style={{ color: '#707070', fontSize: '14px', marginTop: '6px', marginBottom: '24px' }}>
            It looks like you haven't added any luxury pieces to your cart yet.
          </p>
          <Link 
            to="/products"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 28px',
              borderRadius: '24px',
              background: '#171717',
              color: '#fff',
              fontWeight: 600,
              fontSize: '14px',
              textDecoration: 'none'
            }}
          >
            <ArrowLeft size={16} /> Continue Shopping
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '30px' }} className="lg:grid-cols-[1.2fr_0.8fr]">
          
          {/* Items Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {items.map((item) => (
              <div 
                key={item.cart_item_id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '20px',
                  background: '#fff',
                  border: '1px solid #ddd8d0',
                  borderRadius: '20px',
                  padding: '20px',
                  flexWrap: 'wrap'
                }}
              >
                {/* Thumbnail */}
                <div 
                  style={{
                    width: '90px',
                    height: '90px',
                    borderRadius: '12px',
                    background: '#e9e3d9',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ fontSize: '32px' }}>✨</span>
                  )}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: '150px' }}>
                  <h3 style={{ fontSize: '17px', fontWeight: 700 }}>
                    <Link to={`/products/${item.product_id}`} style={{ color: 'inherit' }}>{item.name}</Link>
                  </h3>
                  <p style={{ color: '#707070', fontSize: '13px', marginTop: '4px' }}>
                    Unit Price: ₹{item.price.toLocaleString('en-IN')}
                  </p>
                </div>

                {/* Quantity Controls */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div 
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      border: '1px solid #ddd8d0',
                      borderRadius: '20px',
                      background: '#faf9f6',
                      overflow: 'hidden'
                    }}
                  >
                    <button 
                      onClick={() => handleQuantityChange(item.cart_item_id, item.quantity, -1)}
                      style={{ width: '36px', height: '36px', background: 'none', border: 'none', fontSize: '16px', cursor: 'pointer' }}
                    >
                      -
                    </button>
                    <span style={{ width: '28px', textAlign: 'center', fontSize: '13px', fontWeight: 600 }}>{item.quantity}</span>
                    <button 
                      onClick={() => handleQuantityChange(item.cart_item_id, item.quantity, 1)}
                      style={{ width: '36px', height: '36px', background: 'none', border: 'none', fontSize: '16px', cursor: 'pointer' }}
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Total & Delete */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px', justifyContent: 'space-between', minWidth: '120px' }}>
                  <strong style={{ fontSize: '16px' }}>
                    ₹{item.item_total.toLocaleString('en-IN')}
                  </strong>
                  <button 
                    onClick={() => handleRemove(item.cart_item_id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#777',
                      cursor: 'pointer',
                      padding: '8px'
                    }}
                    title="Remove Item"
                    className="hover:text-red-600"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

              </div>
            ))}

            <div>
              <Link 
                to="/products"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#b5945b'
                }}
              >
                ← Continue Shopping
              </Link>
            </div>
          </div>

          {/* Checkout Column */}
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
                Order Summary
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#555' }}>
                  <span>Subtotal</span>
                  <span>₹{total.toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#555' }}>
                  <span>Shipping (Standard)</span>
                  <span>{shipping === 0 ? "FREE" : `₹${shipping}`}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#555' }}>
                  <span>GST (18% est.)</span>
                  <span>₹{tax.toLocaleString('en-IN')}</span>
                </div>
                
                <hr style={{ border: 'none', borderTop: '1px solid #ddd8d0', margin: '8px 0' }} />
                
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 800 }}>
                  <span>Grand Total</span>
                  <span style={{ color: '#b5945b' }}>₹{grandTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {total < 15000 && (
                <p style={{ fontSize: '11px', color: '#707070', fontStyle: 'italic', textAlign: 'center' }}>
                  Add <strong>₹{(15000 - total).toLocaleString('en-IN')}</strong> more to unlock <strong>FREE SHIPPING</strong>.
                </p>
              )}

              <button 
                onClick={() => navigate('/checkout')}
                style={{
                  width: '100%',
                  padding: '16px',
                  borderRadius: '30px',
                  background: '#171717',
                  color: '#fff',
                  border: 'none',
                  fontWeight: 600,
                  fontSize: '15px',
                  cursor: 'pointer',
                  textAlign: 'center',
                  transition: 'all 0.3s'
                }}
                className="hover:bg-[#333]"
              >
                Proceed to Checkout
              </button>
            </div>
          </div>

        </div>
      )}

    </div>
  )
}

export default Cart
