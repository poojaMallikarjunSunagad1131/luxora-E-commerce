import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, User, Menu, X, Shield } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'

const Navbar = () => {
  const { user, logoutUser } = useAuth()
  const { items } = useCart()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Calculate total item count in cart
  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0)

  const handleLogout = () => {
    logoutUser()
    showToast('Logged out successfully', 'success')
    navigate('/')
    setMobileMenuOpen(false)
  }

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen)
  }

  return (
    <header 
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        background: 'rgba(247, 244, 239, 0.95)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid #ddd8d0',
        padding: '0 7%',
        height: '80px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}
    >
      {/* Logo */}
      <Link 
        to="/" 
        style={{
          fontSize: '24px',
          fontWeight: 800,
          letterSpacing: '5px',
          color: '#171717',
          textTransform: 'uppercase'
        }}
      >
        LUXORA
      </Link>

      {/* Desktop Navigation Links */}
      <nav 
        className="hidden md:flex" 
        style={{ 
          alignItems: 'center', 
          gap: '35px'
        }}
      >
        <Link to="/" style={{ fontSize: '13px', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase' }}>Home</Link>
        <Link to="/products" style={{ fontSize: '13px', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase' }}>Products</Link>
        <Link to="/categories" style={{ fontSize: '13px', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase' }}>Categories</Link>
        {user && (
          <Link to="/orders" style={{ fontSize: '13px', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase' }}>Orders</Link>
        )}
        {user?.role === 'admin' && (
          <Link 
            to="/admin" 
            style={{ 
              fontSize: '13px', 
              fontWeight: 700, 
              letterSpacing: '1px', 
              textTransform: 'uppercase',
              color: '#b5945b',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Shield size={14} /> Dashboard
          </Link>
        )}
      </nav>

      {/* Desktop Actions */}
      <div 
        className="hidden md:flex" 
        style={{
          alignItems: 'center',
          gap: '24px'
        }}
      >
        {/* Cart */}
        <Link 
          to="/cart" 
          style={{ 
            position: 'relative',
            color: '#171717',
            display: 'flex',
            alignItems: 'center'
          }}
        >
          <ShoppingCart size={20} />
          {cartCount > 0 && (
            <span 
              style={{
                position: 'absolute',
                top: '-8px',
                right: '-10px',
                background: '#b5945b',
                color: '#fff',
                borderRadius: '50%',
                width: '18px',
                height: '18px',
                fontSize: '10px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {cartCount}
            </span>
          )}
        </Link>

        {/* Account / Auth Links */}
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <Link 
              to="/profile" 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '6px',
                fontSize: '13px',
                fontWeight: 600
              }}
            >
              <User size={18} />
              <span>{user.name.split(' ')[0]}</span>
            </Link>
            <button 
              onClick={handleLogout}
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: '#b5945b',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                textTransform: 'uppercase',
                letterSpacing: '1px'
              }}
            >
              Logout
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <Link to="/login" style={{ fontSize: '13px', fontWeight: 600 }}>Login</Link>
            <Link 
              to="/register" 
              style={{
                fontSize: '12px',
                fontWeight: 600,
                padding: '8px 18px',
                borderRadius: '20px',
                background: '#171717',
                color: '#fff',
                letterSpacing: '1px',
                textTransform: 'uppercase'
              }}
            >
              Register
            </Link>
          </div>
        )}
      </div>

      {/* Mobile Menu Buttons */}
      <div className="flex md:hidden items-center gap-4">
        {/* Cart Icon on Mobile */}
        <Link 
          to="/cart" 
          style={{ 
            position: 'relative',
            color: '#171717'
          }}
        >
          <ShoppingCart size={22} />
          {cartCount > 0 && (
            <span 
              style={{
                position: 'absolute',
                top: '-8px',
                right: '-10px',
                background: '#b5945b',
                color: '#fff',
                borderRadius: '50%',
                width: '18px',
                height: '18px',
                fontSize: '10px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {cartCount}
            </span>
          )}
        </Link>
        <button 
          onClick={toggleMobileMenu}
          style={{
            background: 'none',
            border: 'none',
            color: '#171717',
            cursor: 'pointer'
          }}
        >
          {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div 
          className="md:hidden" 
          style={{
            position: 'absolute',
            top: '80px',
            left: 0,
            width: '100%',
            background: '#f7f4ef',
            borderBottom: '1px solid #ddd8d0',
            padding: '24px 7%',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05)'
          }}
        >
          <Link to="/" onClick={() => setMobileMenuOpen(false)} style={{ fontSize: '15px', fontWeight: 600 }}>Home</Link>
          <Link to="/products" onClick={() => setMobileMenuOpen(false)} style={{ fontSize: '15px', fontWeight: 600 }}>Products</Link>
          <Link to="/categories" onClick={() => setMobileMenuOpen(false)} style={{ fontSize: '15px', fontWeight: 600 }}>Categories</Link>
          {user && (
            <Link to="/orders" onClick={() => setMobileMenuOpen(false)} style={{ fontSize: '15px', fontWeight: 600 }}>Orders</Link>
          )}
          {user?.role === 'admin' && (
            <Link 
              to="/admin" 
              onClick={() => setMobileMenuOpen(false)} 
              style={{ fontSize: '15px', fontWeight: 700, color: '#b5945b' }}
            >
              Admin Dashboard
            </Link>
          )}
          
          <hr style={{ border: 'none', borderTop: '1px solid #ddd8d0' }} />

          {user ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <Link 
                to="/profile" 
                onClick={() => setMobileMenuOpen(false)}
                style={{ fontSize: '15px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <User size={18} />
                <span>My Profile ({user.name})</span>
              </Link>
              <button 
                onClick={handleLogout}
                style={{
                  fontSize: '15px',
                  fontWeight: 600,
                  color: '#b5945b',
                  background: 'none',
                  border: 'none',
                  textAlign: 'left',
                  cursor: 'pointer'
                }}
              >
                Logout
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '16px' }}>
              <Link 
                to="/login" 
                onClick={() => setMobileMenuOpen(false)} 
                style={{
                  flex: 1,
                  textAlign: 'center',
                  padding: '12px',
                  borderRadius: '24px',
                  border: '1px solid #171717',
                  fontSize: '14px',
                  fontWeight: 600
                }}
              >
                Login
              </Link>
              <Link 
                to="/register" 
                onClick={() => setMobileMenuOpen(false)} 
                style={{
                  flex: 1,
                  textAlign: 'center',
                  padding: '12px',
                  borderRadius: '24px',
                  background: '#171717',
                  color: '#fff',
                  fontSize: '14px',
                  fontWeight: 600
                }}
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  )
}

export default Navbar