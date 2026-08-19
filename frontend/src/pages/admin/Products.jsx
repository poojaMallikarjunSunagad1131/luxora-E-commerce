import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts, createProduct, updateProduct, deleteProduct } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import { Plus, Edit2, Trash2, Search, ArrowLeft, X, Package, RefreshCw } from 'lucide-react'

const Products = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  
  // Modal states
  const [showModal, setShowModal] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editingId, setEditingId] = useState(null)
  
  // Form fields
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [stock, setStock] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  
  // Delete confirm state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteTargetId, setDeleteTargetId] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const { showToast } = useToast()

  const loadProductsList = async () => {
    try {
      setLoading(true)
      const res = await getProducts()
      setProducts(res.data || [])
    } catch (err) {
      console.error(err)
      showToast('Failed to load products list', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProductsList()
  }, [])

  // Derive unique categories from products for filter
  const uniqueCategories = [...new Set(products.map(p => p.category).filter(Boolean))]

  // Filter products
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (p.description && p.description.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  // Open modal for Create
  const handleOpenCreate = () => {
    setIsEditing(false)
    setEditingId(null)
    setName('')
    setPrice('')
    setStock('')
    setCategory('')
    setDescription('')
    setImageUrl('')
    setShowModal(true)
  }

  // Open modal for Edit
  const handleOpenEdit = (product) => {
    setIsEditing(true)
    setEditingId(product.id)
    setName(product.name || '')
    setPrice(product.price.toString() || '')
    setStock(product.stock.toString() || '0')
    setCategory(product.category || '')
    setDescription(product.description || '')
    setImageUrl(product.image_url || '')
    setShowModal(true)
  }

  // Handle submit (Create or Edit)
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validations
    if (!name.trim()) return showToast('Product name is required', 'error')
    if (!price || parseFloat(price) <= 0) return showToast('Please enter a valid price', 'error')
    if (!stock || parseInt(stock) < 0) return showToast('Stock cannot be negative', 'error')
    if (!category.trim()) return showToast('Category is required', 'error')

    const payload = {
      name: name.trim(),
      price: parseFloat(price),
      stock: parseInt(stock),
      category: category.trim(),
      description: description.trim(),
      image_url: imageUrl.trim() || null
    }

    try {
      setSubmitting(true)
      if (isEditing) {
        await updateProduct(editingId, payload)
        showToast('Product updated successfully', 'success')
      } else {
        await createProduct(payload)
        showToast('Product created successfully', 'success')
      }
      setShowModal(false)
      loadProductsList()
    } catch (err) {
      console.error(err)
      showToast(err.response?.data?.detail || 'Operation failed', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  // Open delete confirm
  const handleOpenDelete = (id) => {
    setDeleteTargetId(id)
    setShowDeleteConfirm(true)
  }

  // Handle delete confirm
  const handleDeleteConfirm = async () => {
    try {
      setSubmitting(true)
      await deleteProduct(deleteTargetId)
      showToast('Product deleted successfully', 'success')
      setShowDeleteConfirm(false)
      setDeleteTargetId(null)
      loadProductsList()
    } catch (err) {
      console.error(err)
      showToast('Failed to delete product', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      
      {/* Back button & Header */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <Link 
          to="/admin" 
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#b5945b', textDecoration: 'none', fontWeight: 600, fontSize: '14px' }}
        >
          <ArrowLeft size={16} /> Back to Admin Console
        </Link>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '36px', fontWeight: 800, letterSpacing: '-1.5px' }}>Product Catalog</h1>
            <p style={{ color: '#707070', fontSize: '15px', marginTop: '4px' }}>Add, update, or remove luxury items from Luxora.</p>
          </div>
          <button 
            onClick={handleOpenCreate}
            style={{
              background: '#171717',
              color: '#fff',
              border: 'none',
              padding: '12px 24px',
              borderRadius: '24px',
              fontWeight: 600,
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
            className="hover:bg-[#333]"
          >
            <Plus size={16} /> Add Product
          </button>
        </div>
      </div>

      {/* Filter and search bar */}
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
            placeholder="Search items by name or details..."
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

        {/* Category Filter */}
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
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
          <option value="All">All Categories</option>
          {uniqueCategories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* Product Table */}
      {loading ? (
        <div style={{ padding: '80px 0', display: 'flex', justifyContent: 'center' }}>
          <RefreshCw size={36} className="animate-spin" style={{ color: '#b5945b' }} />
        </div>
      ) : filteredProducts.length === 0 ? (
        <div style={{ padding: '80px 20px', textAlign: 'center', background: '#fff', borderRadius: '20px', border: '1px solid #ddd8d0' }}>
          <Package size={48} style={{ color: '#777', margin: '0 auto 16px' }} />
          <h3 style={{ fontSize: '18px', fontWeight: 700 }}>No products found</h3>
          <p style={{ color: '#707070', fontSize: '14px', marginTop: '6px' }}>Try modifying your filters or add a new luxury item.</p>
        </div>
      ) : (
        <div style={{ background: '#fff', borderRadius: '20px', border: '1px solid #ddd8d0', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
              <thead>
                <tr style={{ background: '#faf9f6', borderBottom: '1px solid #ddd8d0' }}>
                  <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#707070' }}>Item</th>
                  <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#707070' }}>Category</th>
                  <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#707070' }}>Price</th>
                  <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#707070' }}>Stock Status</th>
                  <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#707070', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => {
                  const isOutOfStock = p.stock === 0
                  const isLowStock = p.stock > 0 && p.stock < 5
                  
                  return (
                    <tr key={p.id} style={{ borderBottom: '1px solid #eee8dd', transition: 'all 0.2s' }} className="hover:bg-[#faf9f6]">
                      
                      {/* Name & Cover */}
                      <td style={{ padding: '16px 20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                          <div style={{ width: '50px', height: '50px', borderRadius: '10px', background: '#faf9f6', overflow: 'hidden', border: '1px solid #eee8dd', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {p.image_url ? (
                              <img src={p.image_url} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                              <Package size={20} style={{ color: '#b5945b' }} />
                            )}
                          </div>
                          <div>
                            <strong style={{ fontSize: '15px', fontWeight: 700, color: '#171717', display: 'block' }}>{p.name}</strong>
                            <span style={{ fontSize: '12px', color: '#707070', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden', maxWidth: '300px' }}>
                              {p.description || 'No description added.'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td style={{ padding: '16px 20px', fontSize: '14px', fontWeight: 500, color: '#444' }}>
                        {p.category}
                      </td>

                      {/* Price */}
                      <td style={{ padding: '16px 20px', fontSize: '14px', fontWeight: 700, color: '#171717' }}>
                        ₹{p.price.toLocaleString('en-IN')}
                      </td>

                      {/* Stock Indicator */}
                      <td style={{ padding: '16px 20px' }}>
                        {isOutOfStock ? (
                          <span style={{ display: 'inline-flex', padding: '4px 10px', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', fontSize: '11px', fontWeight: 700, letterSpacing: '0.5px' }}>
                            OUT OF STOCK
                          </span>
                        ) : isLowStock ? (
                          <span style={{ display: 'inline-flex', padding: '4px 10px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', fontSize: '11px', fontWeight: 700, letterSpacing: '0.5px' }}>
                            LOW STOCK ({p.stock})
                          </span>
                        ) : (
                          <span style={{ display: 'inline-flex', padding: '4px 10px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', fontSize: '11px', fontWeight: 700, letterSpacing: '0.5px' }}>
                            IN STOCK ({p.stock})
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                          <button 
                            onClick={() => handleOpenEdit(p)}
                            style={{ padding: '8px', borderRadius: '50%', border: '1px solid #ddd8d0', background: '#fff', color: '#171717', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            title="Edit Product"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button 
                            onClick={() => handleOpenDelete(p.id)}
                            style={{ padding: '8px', borderRadius: '50%', border: '1px solid #ef4444', background: '#fff', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            title="Delete Product"
                          >
                            <Trash2 size={14} />
                          </button>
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

      {/* CREATE & EDIT DIALOG MODAL */}
      {showModal && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(0, 0, 0, 0.4)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
          onClick={() => setShowModal(false)}
        >
          <div 
            style={{
              background: '#f7f4ef',
              border: '1px solid #ddd8d0',
              borderRadius: '24px',
              width: '100%',
              maxWidth: '540px',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '30px',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              position: 'relative'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setShowModal(false)}
              style={{ position: 'absolute', right: '20px', top: '20px', background: 'none', border: 'none', cursor: 'pointer', color: '#777' }}
            >
              <X size={20} />
            </button>
            
            <div>
              <h2 style={{ fontSize: '24px', fontWeight: 800 }}>{isEditing ? 'Edit Luxury Item' : 'New Luxury Item'}</h2>
              <p style={{ color: '#707070', fontSize: '13px', marginTop: '4px' }}>Fill in fields to update database registry.</p>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              {/* Product Name */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>Item Name *</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  required
                  placeholder="e.g. Royal Gold Chronometer"
                  style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd8d0', background: '#fff', outline: 'none', fontSize: '14px' }}
                />
              </div>

              {/* Price & Stock Row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>Price (INR) *</label>
                  <input 
                    type="number" 
                    value={price} 
                    onChange={(e) => setPrice(e.target.value)} 
                    required
                    min="1"
                    placeholder="95000"
                    style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd8d0', background: '#fff', outline: 'none', fontSize: '14px' }}
                  />
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>Stock Units *</label>
                  <input 
                    type="number" 
                    value={stock} 
                    onChange={(e) => setStock(e.target.value)} 
                    required
                    min="0"
                    placeholder="10"
                    style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd8d0', background: '#fff', outline: 'none', fontSize: '14px' }}
                  />
                </div>
              </div>

              {/* Category */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>Category *</label>
                <input 
                  type="text" 
                  value={category} 
                  onChange={(e) => setCategory(e.target.value)} 
                  required
                  placeholder="Watches, Jewellery, Accessories, or Fashion"
                  style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd8d0', background: '#fff', outline: 'none', fontSize: '14px' }}
                />
              </div>

              {/* Image URL */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>Image URL</label>
                <input 
                  type="url" 
                  value={imageUrl} 
                  onChange={(e) => setImageUrl(e.target.value)} 
                  placeholder="https://images.unsplash.com/..."
                  style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd8d0', background: '#fff', outline: 'none', fontSize: '14px' }}
                />
              </div>

              {/* Description */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>Description</label>
                <textarea 
                  rows="3"
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  placeholder="Product craftsmanship details..."
                  style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd8d0', background: '#fff', outline: 'none', fontSize: '14px', resize: 'vertical' }}
                />
              </div>

              {/* Submit Button */}
              <button 
                type="submit" 
                disabled={submitting}
                style={{
                  background: '#171717',
                  color: '#fff',
                  border: 'none',
                  padding: '14px',
                  borderRadius: '24px',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: 'pointer',
                  marginTop: '10px',
                  opacity: submitting ? 0.7 : 1,
                  transition: 'all 0.3s'
                }}
              >
                {submitting ? 'Saving changes...' : isEditing ? 'Save Changes' : 'Create Product'}
              </button>

            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteConfirm && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(0, 0, 0, 0.4)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
          onClick={() => setShowDeleteConfirm(false)}
        >
          <div 
            style={{
              background: '#f7f4ef',
              border: '1px solid #ddd8d0',
              borderRadius: '24px',
              width: '100%',
              maxWidth: '400px',
              padding: '30px',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              textAlign: 'center'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: 850 }}>Delete Product?</h2>
              <p style={{ color: '#707070', fontSize: '14px', marginTop: '6px', lineHeight: 1.5 }}>
                Are you sure you want to delete this item? This action is permanent and cannot be undone.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button 
                onClick={() => setShowDeleteConfirm(false)}
                style={{ flex: 1, padding: '12px', borderRadius: '24px', border: '1px solid #ddd8d0', background: '#fff', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button 
                onClick={handleDeleteConfirm}
                disabled={submitting}
                style={{ flex: 1, padding: '12px', borderRadius: '24px', border: 'none', background: '#ef4444', color: '#fff', fontSize: '14px', fontWeight: 600, cursor: 'pointer', opacity: submitting ? 0.7 : 1 }}
              >
                {submitting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default Products
