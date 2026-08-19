import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { User, ClipboardList, Shield, ShoppingCart, LogOut } from 'lucide-react'

const Profile = () => {
  const { user, logoutUser } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const handleLogout = () => {
    logoutUser()
    showToast('Logged out successfully', 'success')
    navigate('/')
  }

  if (!user) {
    return (
      <div style={{ padding: '80px 0', textAlign: 'center' }}>
        <h2>Loading profile...</h2>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px', maxWidth: '800px', margin: '0 auto' }}>
      
      {/* Header Banner */}
      <div style={{ borderBottom: '1px solid #ddd8d0', paddingBottom: '20px' }}>
        <h1 style={{ fontSize: '36px', fontWeight: 800, letterSpacing: '-1.5px' }}>My Account</h1>
        <p style={{ color: '#707070', fontSize: '15px', marginTop: '4px' }}>Manage your account settings, orders, and privileges.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '30px' }} className="md:grid-cols-[0.9fr_1.1fr]">
        
        {/* Left Card: Info Summary */}
        <div 
          style={{
            background: '#fff',
            border: '1px solid #ddd8d0',
            borderRadius: '24px',
            padding: '30px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: '16px',
            boxShadow: '0 4px 15px -3px rgba(0,0,0,0.02)'
          }}
        >
          {/* Circular avatar icon */}
          <div 
            style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: '#b5945b',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '32px',
              fontWeight: 800
            }}
          >
            {user.name.charAt(0).toUpperCase()}
          </div>

          <div>
            <h2 style={{ fontSize: '22px', fontWeight: 800 }}>{user.name}</h2>
            <span 
              style={{
                display: 'inline-block',
                marginTop: '6px',
                fontSize: '11px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '1px',
                background: user.role === 'admin' ? 'rgba(181, 148, 91, 0.1)' : 'rgba(23, 23, 23, 0.05)',
                color: user.role === 'admin' ? '#b5945b' : '#171717',
                padding: '4px 12px',
                borderRadius: '12px'
              }}
            >
              {user.role} PRIVILEGE
            </span>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #ddd8d0', width: '100%', margin: '10px 0' }} />

          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '12px', textAlign: 'left', fontSize: '14px' }}>
            <div>
              <label style={{ fontSize: '10px', color: '#707070', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>Email Address</label>
              <p style={{ marginTop: '2px', fontWeight: 500 }}>{user.email}</p>
            </div>
            <div>
              <label style={{ fontSize: '10px', color: '#707070', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>Default Currency</label>
              <p style={{ marginTop: '2px', fontWeight: 500 }}>INR (₹) Rupees</p>
            </div>
          </div>

          <button 
            onClick={handleLogout}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '24px',
              background: 'none',
              border: '1px solid #b91c1c',
              color: '#b91c1c',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              marginTop: '10px'
            }}
          >
            <LogOut size={14} /> Log Out
          </button>
        </div>

        {/* Right Columns: Quick Links */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Card 1: View Orders */}
          <Link 
            to="/orders"
            style={{
              background: '#fff',
              border: '1px solid #ddd8d0',
              borderRadius: '20px',
              padding: '24px',
              display: 'flex',
              alignItems: 'center',
              gap: '20px',
              textDecoration: 'none',
              color: 'inherit',
              transition: 'all 0.3s'
            }}
            className="hover:shadow-md hover:scale-[1.01]"
          >
            <div style={{ padding: '12px', background: '#faf9f6', borderRadius: '12px', color: '#b5945b' }}>
              <ClipboardList size={24} />
            </div>
            <div>
              <h3 style={{ fontSize: '17px', fontWeight: 700 }}>Order History</h3>
              <p style={{ color: '#707070', fontSize: '13px', marginTop: '2px' }}>Track shipment states and check past receipts.</p>
            </div>
          </Link>

          {/* Card 2: View Cart */}
          <Link 
            to="/cart"
            style={{
              background: '#fff',
              border: '1px solid #ddd8d0',
              borderRadius: '20px',
              padding: '24px',
              display: 'flex',
              alignItems: 'center',
              gap: '20px',
              textDecoration: 'none',
              color: 'inherit',
              transition: 'all 0.3s'
            }}
            className="hover:shadow-md hover:scale-[1.01]"
          >
            <div style={{ padding: '12px', background: '#faf9f6', borderRadius: '12px', color: '#b5945b' }}>
              <ShoppingCart size={24} />
            </div>
            <div>
              <h3 style={{ fontSize: '17px', fontWeight: 700 }}>Shopping Bag</h3>
              <p style={{ color: '#707070', fontSize: '13px', marginTop: '2px' }}>Verify items in your bag and proceed to checkout.</p>
            </div>
          </Link>

          {/* Card 3: Admin Console (Admin Only) */}
          {user.role === 'admin' && (
            <Link 
              to="/admin"
              style={{
                background: '#fff',
                border: '1px solid #ddd8d0',
                borderRadius: '20px',
                padding: '24px',
                display: 'flex',
                alignItems: 'center',
                gap: '20px',
                textDecoration: 'none',
                color: 'inherit',
                transition: 'all 0.3s'
              }}
              className="hover:shadow-md hover:scale-[1.01]"
            >
              <div style={{ padding: '12px', background: 'rgba(181, 148, 91, 0.1)', borderRadius: '12px', color: '#b5945b' }}>
                <Shield size={24} />
              </div>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#b5945b' }}>Admin Console</h3>
                <p style={{ color: '#707070', fontSize: '13px', marginTop: '2px' }}>Manage product listings, alter orders status, and check users.</p>
              </div>
            </Link>
          )}

        </div>

      </div>

    </div>
  )
}

export default Profile
