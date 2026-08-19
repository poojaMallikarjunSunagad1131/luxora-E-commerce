import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAllOrders, getUsers, updateOrderStatus } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import { ArrowLeft, Search, Clock, MapPin, DollarSign, CheckCircle, RefreshCw, Filter } from 'lucide-react'

const Orders = () => {
  const [orders, setOrders] = useState([])
  const [usersMap, setUsersMap] = useState({})
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [updatingId, setUpdatingId] = useState(null)

  const { showToast } = useToast()

  const loadOrdersAndUsers = async () => {
    try {
      setLoading(true)
      const [ordersRes, usersRes] = await Promise.all([
        getAllOrders(),
        getUsers()
      ])

      setOrders(ordersRes.data || [])
      
      // Build a lookup map of user details by ID
      const uMap = {}
      usersRes.data?.forEach(u => {
        uMap[u.id] = u
      })
      setUsersMap(uMap)
    } catch (err) {
      console.error(err)
      showToast('Failed to load orders and customer records', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOrdersAndUsers()
  }, [])

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId)
      await updateOrderStatus(orderId, newStatus)
      showToast(`Order status updated to ${newStatus}`, 'success')
      // Update local state
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o))
    } catch (err) {
      console.error(err)
      showToast('Failed to update order status', 'error')
    } finally {
      setUpdatingId(null)
    }
  }

  // Filter orders
  const filteredOrders = orders.filter(o => {
    const user = usersMap[o.user_id] || {}
    const customerText = `${user.name || ''} ${user.email || ''}`.toLowerCase()
    const matchesSearch = customerText.includes(searchTerm.toLowerCase()) || 
                          o.id.toString().includes(searchTerm) ||
                          (o.shipping_address && o.shipping_address.toLowerCase().includes(searchTerm.toLowerCase()))
    
    const matchesStatus = statusFilter === 'All' || o.status.toLowerCase() === statusFilter.toLowerCase()
    
    return matchesSearch && matchesStatus
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <Link 
          to="/admin" 
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#b5945b', textDecoration: 'none', fontWeight: 600, fontSize: '14px' }}
        >
          <ArrowLeft size={16} /> Back to Admin Console
        </Link>
        
        <div>
          <h1 style={{ fontSize: '36px', fontWeight: 800, letterSpacing: '-1.5px' }}>Manage Orders</h1>
          <p style={{ color: '#707070', fontSize: '15px', marginTop: '4px' }}>Monitor shipments, review delivery addresses, and update order statuses.</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div 
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '16px',
          background: '#fff',
          border: '1px solid #ddd8d0',
          borderRadius: '16px',
          padding: '16px 20px',
        }}
        className="md:grid-cols-[1fr_240px]"
      >
        {/* Search */}
        <div style={{ position: 'relative' }}>
          <input 
            type="text" 
            placeholder="Search by Order ID, customer name, email or city..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '12px 16px 12px 42px',
              borderRadius: '24px',
              border: '1px solid #ddd8d0',
              fontSize: '14px',
              outline: 'none',
              background: '#fcfbf9'
            }}
          />
          <Search size={16} style={{ position: 'absolute', left: '16px', top: '15px', color: '#777' }} />
        </div>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{
            width: '100%',
            padding: '12px 16px',
            borderRadius: '24px',
            border: '1px solid #ddd8d0',
            fontSize: '14px',
            fontWeight: 600,
            outline: 'none',
            background: '#fff',
            cursor: 'pointer'
          }}
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Processing">Processing</option>
          <option value="Shipped">Shipped</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {/* Orders List Table */}
      {loading ? (
        <div style={{ padding: '80px 0', display: 'flex', justifyContent: 'center' }}>
          <RefreshCw size={36} className="animate-spin" style={{ color: '#b5945b' }} />
        </div>
      ) : filteredOrders.length === 0 ? (
        <div style={{ padding: '80px 20px', textAlign: 'center', background: '#fff', borderRadius: '20px', border: '1px solid #ddd8d0' }}>
          <CheckCircle size={48} style={{ color: '#777', margin: '0 auto 16px' }} />
          <h3 style={{ fontSize: '18px', fontWeight: 700 }}>No orders found</h3>
          <p style={{ color: '#707070', fontSize: '14px', marginTop: '6px' }}>There are no active orders matching your selection.</p>
        </div>
      ) : (
        <div style={{ background: '#fff', borderRadius: '20px', border: '1px solid #ddd8d0', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '900px' }}>
              <thead>
                <tr style={{ background: '#faf9f6', borderBottom: '1px solid #ddd8d0' }}>
                  <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#707070' }}>Order ID</th>
                  <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#707070' }}>Customer</th>
                  <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#707070' }}>Date Placed</th>
                  <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#707070' }}>Billed Amount</th>
                  <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#707070' }}>Shipping Address</th>
                  <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#707070', textAlign: 'right' }}>Status Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((o) => {
                  const user = usersMap[o.user_id] || {}
                  const formattedDate = new Date(o.created_at).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })
                  
                  // Status badge style
                  const getStatusColor = (status) => {
                    switch (status.toLowerCase()) {
                      case 'cancelled':
                        return { bg: 'rgba(239, 68, 68, 0.1)', fg: '#ef4444' }
                      case 'delivered':
                        return { bg: 'rgba(16, 185, 129, 0.1)', fg: '#10b981' }
                      case 'shipped':
                        return { bg: 'rgba(245, 158, 11, 0.1)', fg: '#f59e0b' }
                      case 'processing':
                        return { bg: 'rgba(59, 130, 246, 0.1)', fg: '#3b82f6' }
                      default:
                        return { bg: 'rgba(181, 148, 91, 0.1)', fg: '#b5945b' }
                    }
                  }

                  const badge = getStatusColor(o.status)
                  const isUpdating = updatingId === o.id

                  return (
                    <tr key={o.id} style={{ borderBottom: '1px solid #eee8dd', transition: 'all 0.2s' }} className="hover:bg-[#faf9f6]">
                      
                      {/* Order ID */}
                      <td style={{ padding: '16px 20px' }}>
                        <span style={{ fontSize: '14px', fontWeight: 800, color: '#171717' }}>
                          #LUX-{10000 + o.id}
                        </span>
                      </td>

                      {/* Customer Details */}
                      <td style={{ padding: '16px 20px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <strong style={{ fontSize: '14px', fontWeight: 700, color: '#171717' }}>{user.name || 'Unknown User'}</strong>
                          <span style={{ fontSize: '12px', color: '#707070' }}>{user.email || `User ID: ${o.user_id}`}</span>
                        </div>
                      </td>

                      {/* Date */}
                      <td style={{ padding: '16px 20px', fontSize: '13px', color: '#555' }}>
                        {formattedDate}
                      </td>

                      {/* Amount */}
                      <td style={{ padding: '16px 20px', fontSize: '14px', fontWeight: 700, color: '#171717' }}>
                        ₹{o.total_amount.toLocaleString('en-IN')}
                      </td>

                      {/* Shipping Address */}
                      <td style={{ padding: '16px 20px', fontSize: '12px', color: '#555', maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={o.shipping_address}>
                        {o.shipping_address || 'No address specified'}
                      </td>

                      {/* Status Action Dropdown */}
                      <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                          
                          {/* Current Status Badge */}
                          <span 
                            style={{
                              fontSize: '11px',
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              letterSpacing: '0.5px',
                              background: badge.bg,
                              color: badge.fg,
                              padding: '4px 10px',
                              borderRadius: '12px',
                              display: 'inline-block'
                            }}
                          >
                            {o.status}
                          </span>

                          {/* Quick Update Selector */}
                          <select
                            disabled={isUpdating}
                            value={o.status}
                            onChange={(e) => handleStatusChange(o.id, e.target.value)}
                            style={{
                              padding: '6px 12px',
                              borderRadius: '8px',
                              border: '1px solid #ddd8d0',
                              background: '#fff',
                              fontSize: '13px',
                              fontWeight: 600,
                              outline: 'none',
                              cursor: 'pointer',
                              opacity: isUpdating ? 0.6 : 1
                            }}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>

                        </div>
                      </td>

                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  )
}

export default Orders
