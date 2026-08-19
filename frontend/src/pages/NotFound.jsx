import { Link } from 'react-router-dom'
import { AlertCircle } from 'lucide-react'

const NotFound = () => {
  return (
    <div 
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '60vh',
        textAlign: 'center',
        gap: '20px'
      }}
    >
      <div 
        style={{
          padding: '24px',
          background: 'rgba(181, 148, 91, 0.1)',
          borderRadius: '50%',
          color: '#b5945b',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <AlertCircle size={48} />
      </div>

      <div>
        <h1 style={{ fontSize: '72px', fontWeight: 800, color: '#171717', letterSpacing: '-3px', lineHeight: 1 }}>404</h1>
        <h2 style={{ fontSize: '22px', fontWeight: 700, marginTop: '10px' }}>Oops! Page Not Found</h2>
        <p style={{ color: '#707070', fontSize: '15px', marginTop: '6px', maxWidth: '380px', margin: '6px auto 0', lineHeight: 1.6 }}>
          The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
        </p>
      </div>

      <Link 
        to="/"
        style={{
          padding: '12px 30px',
          borderRadius: '24px',
          background: '#171717',
          color: '#fff',
          fontWeight: 600,
          fontSize: '14px',
          textDecoration: 'none',
          marginTop: '10px',
          transition: 'all 0.3s'
        }}
        className="hover:bg-[#333]"
      >
        Back to Home
      </Link>
    </div>
  )
}

export default NotFound
