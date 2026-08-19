import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getOrders } from '../services/api'
import { useToast } from '../context/ToastContext'
import { ArrowLeft, ShoppingBag } from 'lucide-react'

const Orders = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const { showToast } = useToast()
  const navigate = useNavigate()

  useEffect(() => {
    getOrders()
      .then((res) => {
        setOrders(res.data)
      })
      .catch((err) => {
        console.error(err)
        showToast("Unable to load order history.", "error")
      })
      .finally(() => {
        setLoading(false)
      })
  }, [showToast])

  if (loading) {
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
      <div style={{ borderBottom: '1px solid #ddd8d0', paddingBottom: '20px' }}>
        <h1 style={{ fontSize: '36px', fontWeight: 800, letterSpacing: '-1px' }}>Your Orders</h1>
        <p style={{ color: '#707070', fontSize: '15px', marginTop: '4px' }}>Track shipment updates and view purchase history.</p>
      </div>

      {orders.length === 0 ? (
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
          <h2 style={{ fontSize: '20px', fontWeight: 700 }}>You haven't placed any orders yet.</h2>
          <p style={{ color: '#707070', fontSize: '14px', marginTop: '6px', marginBottom: '24px' }}>
            Browse our curated collections and place your first order.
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
            <ArrowLeft size={16} /> Shop Products
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {orders.map((order) => (
            <div 
              key={order.id}
              style={{
                background: '#fff',
                border: '1px solid #ddd8d0',
                borderRadius: '20px',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                boxShadow: '0 4px 15px -3px rgba(0,0,0,0.02)'
              }}
            >
              {/* Top Row */}
              <div 
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}
              >
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Order #LUX-{10000 + order.id}</h3>
                  <p style={{ color: '#707070', fontSize: '13px', marginTop: '2px' }}>
                    Placed on: {new Date(order.created_at).toLocaleDateString('en-IN', {
                      year: 'numeric', month: 'long', day: 'numeric',
                      hour: '2-digit', minute: '2-digit'
                    })}
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span 
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '1px',
                      background: order.status === 'Delivered' ? 'rgba(34, 197, 94, 0.1)' : 
                                  order.status === 'Cancelled' ? 'rgba(220, 38, 38, 0.1)' : 'rgba(181, 148, 91, 0.1)',
                      color: order.status === 'Delivered' ? '#15803d' :
                             order.status === 'Cancelled' ? '#b91c1c' : '#b5945b',
                      padding: '6px 12px',
                      borderRadius: '12px'
                    }}
                  >
                    {order.status}
                  </span>
                  <strong style={{ fontSize: '16px', color: '#171717' }}>
                    ₹{order.total_amount.toLocaleString('en-IN')}
                  </strong>
                </div>
              </div>

              <hr style={{ border: 'none', borderTop: '1px solid #ddd8d0' }} />

              {/* Bottom Row */}
              <div 
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}
              >
                <div style={{ fontSize: '14px', color: '#555', maxWidth: '80%' }}>
                  <strong>Address: </strong> {order.shipping_address?.split('. Contact:')[0] || order.shipping_address}
                </div>
                <Link 
                  to={`/orders/${order.id}`}
                  style={{
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#b5945b',
                    textDecoration: 'underline'
                  }}
                >
                  View Details →
                </Link>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  )
}

export default Orders
