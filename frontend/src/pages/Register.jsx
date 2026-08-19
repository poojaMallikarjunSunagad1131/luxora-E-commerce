import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register } from '../services/api'
import { useToast } from '../context/ToastContext'

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { showToast } = useToast()

  const validateForm = () => {
    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      showToast("All fields are required.", "error")
      return false
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(form.email)) {
      showToast("Please enter a valid email address.", "error")
      return false
    }
    if (form.password.length < 6) {
      showToast("Password must be at least 6 characters.", "error")
      return false
    }
    if (form.password !== form.confirmPassword) {
      showToast("Passwords do not match.", "error")
      return false
    }
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return

    try {
      setLoading(true)
      // Send parameters needed by register endpoint (name, email, password)
      await register({
        name: form.name,
        email: form.email,
        password: form.password
      })
      showToast('Account created successfully! Please sign in.', 'success')
      navigate('/login')
    } catch (err) {
      console.error(err)
      const errMsg = err.response?.data?.detail || 'Registration failed. The email may already be in use.'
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
        <h1 style={{ fontSize: '32px', fontWeight: 800, letterSpacing: '-1.5px' }}>Create Account</h1>
        <p style={{ color: '#707070', fontSize: '14px', marginTop: '6px' }}>Join LUXORA to explore premium curated items.</p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase' }}>Full Name</label>
          <input 
            type="text"
            value={form.name} 
            onChange={(e) => setForm({ ...form, name: e.target.value })} 
            placeholder="John Doe" 
            style={{
              padding: '12px 16px',
              borderRadius: '12px',
              border: '1px solid #ddd8d0',
              outline: 'none',
              fontSize: '14px',
              background: '#faf9f6'
            }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase' }}>Email Address</label>
          <input 
            type="email"
            value={form.email} 
            onChange={(e) => setForm({ ...form, email: e.target.value })} 
            placeholder="john@example.com" 
            style={{
              padding: '12px 16px',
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
            placeholder="Min. 6 characters" 
            style={{
              padding: '12px 16px',
              borderRadius: '12px',
              border: '1px solid #ddd8d0',
              outline: 'none',
              fontSize: '14px',
              background: '#faf9f6'
            }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase' }}>Confirm Password</label>
          <input 
            type="password" 
            value={form.confirmPassword} 
            onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} 
            placeholder="Re-enter password" 
            style={{
              padding: '12px 16px',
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
          {loading ? 'Creating Account...' : 'Register'}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: '#707070' }}>
        Already a member? <Link to="/login" style={{ color: '#b5945b', fontWeight: 600, textDecoration: 'underline' }}>Sign In</Link>
      </p>
    </div>
  )
}

export default Register
