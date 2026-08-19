import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const AdminRoute = () => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div 
        style={{
          display: 'flex',
          height: '60vh',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'transparent'
        }}
      >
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
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    )
  }

  return user && user.role === 'admin' ? <Outlet /> : <Navigate to="/" replace />
}

export default AdminRoute
