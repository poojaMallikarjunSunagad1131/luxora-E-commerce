import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const Login = () => {
  const [form, setForm] = useState({ email: 'pooja@example.com', password: 'pooja123' })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { loginUser } = useAuth()
  const { showToast } = useToast()

  const validateForm = () => {
    if (!form.email.trim() || !form.password.trim()) {
      showToast("Email and password are required.", "error")
      return false
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(form.email)) {
      showToast("Please enter a valid email address.", "error")
      return false
    }
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return

    try {
      setLoading(true)
      const response = await login({ email: form.email, password: form.password })
      loginUser(response.data.access_token, response.data.user)
      showToast('Welcome to LUXORA!', 'success')
      
      // Redirect based on role
      if (response.data.user.role === 'admin') {
        navigate('/admin')
      } else {
        navigate('/')
      }
    } catch (err) {
      console.error(err)
      const errMsg = err.response?.data?.detail || 'Invalid email or password. Please try again.'
      showToast(errMsg, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div 
      style={{
        maxWidth: '450px',
        margin: '60px auto',
        padding: '40px',
        background: '#fff',
        borderRadius: '24px',
        border: '1px solid #ddd8d0',
        boxShadow: '0 10px 30px -5px rgba(0, 0, 0, 0.03)'
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: 800, letterSpacing: '-1.5px' }}>Welcome Back</h1>
        <p style={{ color: '#707070', fontSize: '14px', marginTop: '6px' }}>Sign in to continue your LUXORA experience.</p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase' }}>Email Address</label>
          <input 
            type="email"
            value={form.email} 
            onChange={(e) => setForm({ ...form, email: e.target.value })} 
            placeholder="name@example.com" 
            style={{
              padding: '14px 16px',
              borderRadius: '12px',
              border: '1px solid #ddd8d0',
              outline: 'none',
              fontSize: '14px',
              background: '#faf9f6'
            }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase' }}>Password</label>
          <input 
            type="password" 
            value={form.password} 
            onChange={(e) => setForm({ ...form, password: e.target.value })} 
            placeholder="••••••••" 
            style={{
              padding: '14px 16px',
              borderRadius: '12px',
              border: '1px solid #ddd8d0',
              outline: 'none',
              fontSize: '14px',
              background: '#faf9f6'
            }}
          />
        </div>

        <button 
          type="submit" 
          disabled={loading}
          style={{
            padding: '15px',
            borderRadius: '30px',
            background: '#171717',
            color: '#fff',
            fontWeight: 600,
            border: 'none',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: '15px',
            marginTop: '10px',
            opacity: loading ? 0.7 : 1,
            transition: 'all 0.3s'
          }}
          className="hover:bg-[#333]"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: '#707070' }}>
        New here? <Link to="/register" style={{ color: '#b5945b', fontWeight: 600, textDecoration: 'underline' }}>Create an account</Link>
      </p>
    </div>
  )
}

export default Login
