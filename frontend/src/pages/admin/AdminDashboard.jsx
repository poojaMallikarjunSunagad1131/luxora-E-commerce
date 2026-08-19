import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getProducts, getAllOrders, getUsers } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import { ShoppingBag, CreditCard, Users, DollarSign, Package, ArrowRight, ShieldCheck } from 'lucide-react'

const AdminDashboard = () => {
  const [stats, setStats] = useState({ products: 0, orders: 0, users: 0, revenue: 0 })
  const [loading, setLoading] = useState(true)
  const { showToast } = useToast()
  const navigate = useNavigate()

  useEffect(() => {
    const loadDashboardStats = async () => {
      try {
        setLoading(true)
        const [productsRes, ordersRes, usersRes] = await Promise.all([
          getProducts(),
          getAllOrders(),
          getUsers()
        ])

        const orderList = ordersRes.data || []
        const totalRevenue = orderList
          .filter((order) => order.status.toLowerCase() !== 'cancelled')
          .reduce((sum, order) => sum + order.total_amount, 0)

        setStats({
          products: productsRes.data?.length || 0,
          orders: orderList.length,
          users: usersRes.data?.length || 0,
          revenue: Math.round(totalRevenue)
        })
      } catch (err) {
        console.error(err)
        showToast("Failed to load dashboard metrics.", "error")
      } finally {
        setLoading(false)
      }
    }
    loadDashboardStats()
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
      
      {/* Title */}
      <div style={{ borderBottom: '1px solid #ddd8d0', paddingBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '36px', fontWeight: 800, letterSpacing: '-1.5px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShieldCheck size={32} style={{ color: '#b5945b' }} /> Admin Console
          </h1>
          <p style={{ color: '#707070', fontSize: '15px', marginTop: '4px' }}>Overview of business parameters, stock states, and orders.</p>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
        
        {/* Card 1: Revenue */}
        <div style={{ background: '#fff', border: '1px solid #ddd8d0', borderRadius: '20px', padding: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ padding: '12px', background: 'rgba(181, 148, 91, 0.1)', borderRadius: '12px', color: '#b5945b' }}>
            <DollarSign size={24} />
          </div>
          <div>
            <span style={{ fontSize: '12px', color: '#707070', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>Gross Revenue</span>
            <h2 style={{ fontSize: '24px', fontWeight: 800, marginTop: '2px' }}>₹{stats.revenue.toLocaleString('en-IN')}</h2>
          </div>
        </div>

        {/* Card 2: Orders */}
        <div style={{ background: '#fff', border: '1px solid #ddd8d0', borderRadius: '20px', padding: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ padding: '12px', background: '#faf9f6', borderRadius: '12px', color: '#171717' }}>
            <CreditCard size={24} />
          </div>
          <div>
            <span style={{ fontSize: '12px', color: '#707070', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>Total Orders</span>
            <h2 style={{ fontSize: '24px', fontWeight: 800, marginTop: '2px' }}>{stats.orders}</h2>
          </div>
        </div>

        {/* Card 3: Products */}
        <div style={{ background: '#fff', border: '1px solid #ddd8d0', borderRadius: '20px', padding: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ padding: '12px', background: '#faf9f6', borderRadius: '12px', color: '#171717' }}>
            <Package size={24} />
          </div>
          <div>
            <span style={{ fontSize: '12px', color: '#707070', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>Products listed</span>
            <h2 style={{ fontSize: '24px', fontWeight: 800, marginTop: '2px' }}>{stats.products}</h2>
          </div>
        </div>

        {/* Card 4: Users */}
        <div style={{ background: '#fff', border: '1px solid #ddd8d0', borderRadius: '20px', padding: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ padding: '12px', background: '#faf9f6', borderRadius: '12px', color: '#171717' }}>
            <Users size={24} />
          </div>
          <div>
            <span style={{ fontSize: '12px', color: '#707070', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>Registered Users</span>
            <h2 style={{ fontSize: '24px', fontWeight: 800, marginTop: '2px' }}>{stats.users}</h2>
          </div>
        </div>

      </div>

      {/* Shortcuts grid */}
      <div>
        <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '20px' }}>Quick Management Tools</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
          
          {/* Products Manager */}
          <Link 
            to="/admin/products"
            style={{
              background: '#fff',
              border: '1px solid #ddd8d0',
              borderRadius: '20px',
              padding: '24px',
              textDecoration: 'none',
              color: 'inherit',
              transition: 'all 0.3s',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}
            className="hover:shadow-md hover:scale-[1.01]"
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: '16px', fontWeight: 700 }}>Manage Products</strong>
              <ArrowRight size={16} style={{ color: '#b5945b' }} />
            </div>
            <p style={{ color: '#707070', fontSize: '13px', lineHeight: 1.5 }}>
              Add new inventory luxury items, modify descriptions, update stock counts, and delete products.
            </p>
          </Link>

          {/* Orders Manager */}
          <Link 
            to="/admin/orders"
            style={{
              background: '#fff',
              border: '1px solid #ddd8d0',
              borderRadius: '20px',
              padding: '24px',
              textDecoration: 'none',
              color: 'inherit',
              transition: 'all 0.3s',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}
            className="hover:shadow-md hover:scale-[1.01]"
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: '16px', fontWeight: 700 }}>Manage Orders</strong>
              <ArrowRight size={16} style={{ color: '#b5945b' }} />
            </div>
            <p style={{ color: '#707070', fontSize: '13px', lineHeight: 1.5 }}>
              View all customer orders, check shipment details, and adjust order status tracking timeline.
            </p>
          </Link>

          {/* Users View */}
          <Link 
            to="/admin/users"
            style={{
              background: '#fff',
              border: '1px solid #ddd8d0',
              borderRadius: '20px',
              padding: '24px',
              textDecoration: 'none',
              color: 'inherit',
              transition: 'all 0.3s',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}
            className="hover:shadow-md hover:scale-[1.01]"
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: '16px', fontWeight: 700 }}>Manage Users</strong>
              <ArrowRight size={16} style={{ color: '#b5945b' }} />
            </div>
            <p style={{ color: '#707070', fontSize: '13px', lineHeight: 1.5 }}>
              Access full registered directory. Audit roles and check emails of customer accounts.
            </p>
          </Link>

        </div>
      </div>

    </div>
  )
}

export default AdminDashboard
