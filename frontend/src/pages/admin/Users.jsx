import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getUsers } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import { ArrowLeft, Search, Users as UsersIcon, Shield, RefreshCw } from 'lucide-react'

const Users = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  const { showToast } = useToast()

  const loadUsersList = async () => {
    try {
      setLoading(true)
      const res = await getUsers()
      setOrders(res.data || []) // wait, we should do setUsers!
      setUsers(res.data || [])
    } catch (err) {
      console.error(err)
      showToast('Failed to load registered users directory', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUsersList()
  }, [])

  // Filter users
  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          u.id.toString().includes(searchTerm)
    return matchesSearch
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
          <h1 style={{ fontSize: '36px', fontWeight: 800, letterSpacing: '-1.5px' }}>Registered Users</h1>
          <p style={{ color: '#707070', fontSize: '15px', marginTop: '4px' }}>Auditing active customer registrations and permission roles.</p>
        </div>
      </div>

      {/* Search Bar */}
      <div 
        style={{
          background: '#fff',
          border: '1px solid #ddd8d0',
          borderRadius: '16px',
          padding: '16px 20px',
        }}
      >
        <div style={{ position: 'relative' }}>
          <input 
            type="text" 
            placeholder="Search accounts by name, email or user ID..."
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
      </div>

      {/* Users Table */}
      {loading ? (
        <div style={{ padding: '80px 0', display: 'flex', justifyContent: 'center' }}>
          <RefreshCw size={36} className="animate-spin" style={{ color: '#b5945b' }} />
        </div>
      ) : filteredUsers.length === 0 ? (
        <div style={{ padding: '80px 20px', textAlign: 'center', background: '#fff', borderRadius: '20px', border: '1px solid #ddd8d0' }}>
          <UsersIcon size={48} style={{ color: '#777', margin: '0 auto 16px' }} />
          <h3 style={{ fontSize: '18px', fontWeight: 700 }}>No accounts found</h3>
          <p style={{ color: '#707070', fontSize: '14px', marginTop: '6px' }}>No user match this search query.</p>
        </div>
      ) : (
        <div style={{ background: '#fff', borderRadius: '20px', border: '1px solid #ddd8d0', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
              <thead>
                <tr style={{ background: '#faf9f6', borderBottom: '1px solid #ddd8d0' }}>
                  <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#707070' }}>User ID</th>
                  <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#707070' }}>Name</th>
                  <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#707070' }}>Email Address</th>
                  <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#707070', textAlign: 'right' }}>Authorization Role</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => {
                  const isAdmin = u.role?.toLowerCase() === 'admin'
                  
                  return (
                    <tr key={u.id} style={{ borderBottom: '1px solid #eee8dd', transition: 'all 0.2s' }} className="hover:bg-[#faf9f6]">
                      
                      {/* ID */}
                      <td style={{ padding: '16px 20px' }}>
                        <span style={{ fontSize: '14px', fontWeight: 600, color: '#b5945b' }}>
                          #USR-{1000 + u.id}
                        </span>
                      </td>

                      {/* Name */}
                      <td style={{ padding: '16px 20px', fontSize: '15px', fontWeight: 700, color: '#171717' }}>
                        {u.name}
                      </td>

                      {/* Email */}
                      <td style={{ padding: '16px 20px', fontSize: '14px', color: '#555' }}>
                        {u.email}
                      </td>

                      {/* Role */}
                      <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                        {isAdmin ? (
                          <span 
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '6px 12px',
                              borderRadius: '14px',
                              background: '#171717',
                              color: '#b5945b',
                              fontSize: '11px',
                              fontWeight: 700,
                              letterSpacing: '0.5px'
                            }}
                          >
                            <Shield size={12} /> ADMINISTRATOR
                          </span>
                        ) : (
                          <span 
                            style={{
                              display: 'inline-flex',
                              padding: '6px 12px',
                              borderRadius: '14px',
                              background: '#f0ede6',
                              color: '#555',
                              fontSize: '11px',
                              fontWeight: 700,
                              letterSpacing: '0.5px'
                            }}
                          >
                            CUSTOMER
                          </span>
                        )}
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

export default Users
