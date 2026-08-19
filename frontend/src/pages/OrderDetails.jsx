import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { getOrder, getProducts } from '../services/api'
import { useToast } from '../context/ToastContext'
import { ArrowLeft, Clock, MapPin, ClipboardList, AlertTriangle } from 'lucide-react'

const OrderDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()
  
  const [order, setOrder] = useState(null)
  const [productsMap, setProductsMap] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadOrderAndProducts = async () => {
      try {
        setLoading(true)
        const [orderRes, productsRes] = await Promise.all([
          getOrder(id),
          getProducts()
        ])
        
        setOrder(orderRes.data)
        
        // Map products by ID for quick O(1) lookup of names/images
        const pMap = {}
        productsRes.data.forEach((p) => {
          pMap[p.id] = p
        })
        setProductsMap(pMap)
      } catch (err) {
        console.error(err)
        showToast("Unable to load order details.", "error")
        navigate("/orders")
      } finally {
        setLoading(false)
      }
    }
    loadOrderAndProducts()
  }, [id, navigate, showToast])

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

  if (!order) return <div style={{ padding: '40px', textAlign: 'center' }}>Order not found.</div>

  // Visual tracking timeline setup
  const timelineSteps = ['Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered']
  
  // Find active step index based on order status
  // Note: If order is "Pending" or "Confirmed", treat it as "Confirmed"
  let currentStepIndex = timelineSteps.findIndex(
    (step) => step.toLowerCase() === order.status.toLowerCase()
  )
  if (currentStepIndex === -1 && order.status.toLowerCase() === 'pending') {
    currentStepIndex = 0
  }

  const isCancelled = order.status.toLowerCase() === 'cancelled'

  // Pricing segments
  const subtotal = order.total_amount
  const shipping = subtotal > 15000 ? 0 : 499
  const tax = Math.round(subtotal * 0.18)
  const totalCharge = subtotal + shipping + tax

  // Parse shipping details
  const addressParts = order.shipping_address?.split('. Contact:') || []
  const displayAddress = addressParts[0] || 'N/A'
  const contactInfo = addressParts[1] || 'N/A'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
      
      {/* Back button */}
      <div>
        <Link 
          to="/orders" 
          style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '8px', 
            fontSize: '13px', 
            fontWeight: 700, 
            textTransform: 'uppercase',
            letterSpacing: '1px',
            color: '#171717'
          }}
        >
          <ArrowLeft size={16} /> Back to My Orders
        </Link>
      </div>

      {/* Main Order Card */}
      <div 
        style={{
          background: '#fff',
          border: '1px solid #ddd8d0',
          borderRadius: '24px',
          padding: '30px',
          boxShadow: '0 4px 20px -2px rgba(0,0,0,0.01)'
        }}
      >
        
        {/* Order ID & Date Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', borderBottom: '1px solid #ddd8d0', paddingBottom: '20px', marginBottom: '30px' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 800, letterSpacing: '-1px' }}>Order #LUX-{10000 + order.id}</h1>
            <p style={{ color: '#707070', fontSize: '13px', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={14} /> Placed on {new Date(order.created_at).toLocaleString()}
            </p>
          </div>
          <div>
            <span 
              style={{
                fontSize: '12px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '1px',
                background: isCancelled ? 'rgba(220, 38, 38, 0.1)' : 
                            order.status === 'Delivered' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(181, 148, 91, 0.1)',
                color: isCancelled ? '#b91c1c' :
                       order.status === 'Delivered' ? '#15803d' : '#b5945b',
                padding: '8px 16px',
                borderRadius: '20px'
              }}
            >
              {order.status}
            </span>
          </div>
        </div>

        {/* Visual Timeline Tracking */}
        {!isCancelled ? (
          <div style={{ marginBottom: '50px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '24px', color: '#707070' }}>
              Delivery Timeline
            </h3>
            
            {/* Timeline Steps display */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', width: '100%' }} className="max-md:flex-col max-md:items-start max-md:gap-8">
              
              {/* Progress Line */}
              <div 
                className="hidden md:block"
                style={{
                  position: 'absolute',
                  top: '15px',
                  left: '4%',
                  right: '4%',
                  height: '2px',
                  background: '#ddd8d0',
                  zIndex: 1
                }}
              />
              <div 
                className="hidden md:block"
                style={{
                  position: 'absolute',
                  top: '15px',
                  left: '4%',
                  width: `${(currentStepIndex / (timelineSteps.length - 1)) * 92}%`,
                  height: '2px',
                  background: '#b5945b',
                  zIndex: 2,
                  transition: 'width 0.5s ease-in-out'
                }}
              />

              {timelineSteps.map((step, idx) => {
                const completed = idx <= currentStepIndex
                const active = idx === currentStepIndex
                return (
                  <div 
                    key={step} 
                    style={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      alignItems: 'center', 
                      zIndex: 3, 
                      position: 'relative'
                    }}
                    className="max-md:flex-row max-md:gap-4"
                  >
                    {/* Circle Node */}
                    <div 
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        background: active ? '#171717' : (completed ? '#b5945b' : '#fff'),
                        border: active ? '4px solid #b5945b' : '2px solid #ddd8d0',
                        color: completed ? '#fff' : '#707070',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '11px',
                        fontWeight: 700
                      }}
                    >
                      {completed ? "✓" : idx + 1}
                    </div>
                    {/* Step Name */}
                    <span 
                      style={{ 
                        marginTop: '8px', 
                        fontSize: '12px', 
                        fontWeight: active ? 700 : 500,
                        color: active ? '#171717' : (completed ? '#171717' : '#777'),
                        textAlign: 'center'
                      }}
                    >
                      {step}
                    </span>
                  </div>
                );
              })}

            </div>
          </div>
        ) : (
          <div 
            style={{ 
              marginBottom: '40px',
              background: 'rgba(220, 38, 38, 0.05)',
              border: '1px solid rgba(220, 38, 38, 0.2)',
              padding: '20px',
              borderRadius: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              color: '#b91c1c'
            }}
          >
            <AlertTriangle size={24} />
            <div>
              <strong style={{ fontSize: '15px' }}>This order has been Cancelled</strong>
              <p style={{ fontSize: '13px', opacity: 0.8, marginTop: '2px' }}>
                If you believe this is in error, please contact customer support.
              </p>
            </div>
          </div>
        )}

        {/* Details Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '40px' }} className="lg:grid-cols-2">
          
          {/* Left Column: Shipment details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Delivery address */}
            <div>
              <h3 style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '12px', color: '#707070', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <MapPin size={14} /> Delivery Address
              </h3>
              <div style={{ background: '#faf9f6', padding: '20px', borderRadius: '16px', border: '1px solid #ddd8d0' }}>
                <p style={{ fontSize: '14px', lineHeight: 1.6, color: '#333' }}>
                  {displayAddress}
                </p>
                {contactInfo !== 'N/A' && (
                  <p style={{ fontSize: '13px', color: '#666', marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #e5e0d8' }}>
                    <strong>Receiver:</strong> {contactInfo}
                  </p>
                )}
              </div>
            </div>

            {/* Payment & billing summary */}
            <div>
              <h3 style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '12px', color: '#707070', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ClipboardList size={14} /> Payment Overview
              </h3>
              <div style={{ background: '#faf9f6', padding: '20px', borderRadius: '16px', border: '1px solid #ddd8d0', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#666' }}>Subtotal</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#666' }}>Shipping Charge</span>
                  <span>{shipping === 0 ? "FREE" : `₹${shipping}`}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#666' }}>Estimated GST</span>
                  <span>₹{tax.toLocaleString('en-IN')}</span>
                </div>
                <hr style={{ border: 'none', borderTop: '1px solid #e5e0d8', margin: '4px 0' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '15px' }}>
                  <span>Total Amount Billed</span>
                  <span style={{ color: '#b5945b' }}>₹{totalCharge.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Ordered Items Receipt */}
          <div>
            <h3 style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '12px', color: '#707070' }}>
              Itemized Receipt
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {order.items?.map((item) => {
                const productDetails = productsMap[item.product_id] || {}
                return (
                  <div 
                    key={item.product_id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                      background: '#faf9f6',
                      border: '1px solid #ddd8d0',
                      borderRadius: '16px',
                      padding: '16px'
                    }}
                  >
                    {/* Small thumbnail */}
                    <div 
                      style={{
                        width: '60px',
                        height: '60px',
                        borderRadius: '8px',
                        background: '#e9e3d9',
                        overflow: 'hidden',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      {productDetails.image_url ? (
                        <img src={productDetails.image_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <span style={{ fontSize: '24px' }}>✨</span>
                      )}
                    </div>

                    <div style={{ flex: 1 }}>
                      <h4 style={{ fontSize: '14px', fontWeight: 700 }}>
                        {productDetails.name ? (
                          <Link to={`/products/${item.product_id}`} style={{ color: 'inherit' }}>
                            {productDetails.name}
                          </Link>
                        ) : `Product #${item.product_id}`}
                      </h4>
                      <p style={{ color: '#707070', fontSize: '12px', marginTop: '2px' }}>
                        Qty: {item.quantity} • Unit: ₹{item.price.toLocaleString('en-IN')}
                      </p>
                    </div>

                    <strong style={{ fontSize: '14px' }}>
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </strong>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

    </div>
  )
}

export default OrderDetails
