import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ShoppingBag, ArrowLeft } from 'lucide-react'
import { getProduct, getProducts } from '../services/api'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'

const ProductDetails = () => {
  const { id } = useParams()
  const { addItem } = useCart()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [product, setProduct] = useState(null)
  const [relatedProducts, setRelatedProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [activeImage, setActiveImage] = useState("")

  // Dynamic related images
  const sampleImages = [
    product?.image_url,
    "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80"
  ].filter(Boolean);

  useEffect(() => {
    const loadDetails = async () => {
      try {
        setLoading(true)
        const response = await getProduct(id)
        const prodData = response.data
        setProduct(prodData)
        setActiveImage(prodData.image_url)
        setQuantity(1)

        // Load related products
        const productsListRes = await getProducts()
        const related = productsListRes.data.filter(
          (p) => p.category === prodData.category && p.id !== prodData.id
        ).slice(0, 4)
        setRelatedProducts(related)
      } catch (err) {
        showToast("Unable to load product details.", "error")
        navigate("/products")
      } finally {
        setLoading(false)
      }
    }
    loadDetails()
  }, [id, navigate, showToast])

  const handleAddToCart = async () => {
    if (!product) return;
    if (product.stock < quantity) {
      showToast("Cannot add. Requested quantity exceeds available stock.", "error");
      return;
    }
    try {
      await addItem(product.id, quantity)
      showToast("Added to cart successfully", "success")
    } catch (err) {
      showToast("Please log in to add items to cart", "error")
      navigate("/login")
    }
  }

  const handleBuyNow = async () => {
    if (!product) return;
    if (product.stock < quantity) {
      showToast("Requested quantity exceeds available stock.", "error");
      return;
    }
    try {
      await addItem(product.id, quantity)
      navigate("/checkout")
    } catch (err) {
      showToast("Please log in to check out", "error")
      navigate("/login")
    }
  }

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

  if (!product) return <div style={{ padding: '40px', textAlign: 'center' }}>Product not found.</div>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '60px' }}>
      
      {/* Back link */}
      <div>
        <Link 
          to="/products" 
          style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '8px', 
            fontSize: '13px', 
            fontWeight: 700, 
            textTransform: 'uppercase',
            letterSpacing: '1px',
            color: '#171717'
          }}
        >
          <ArrowLeft size={16} /> Back to Catalog
        </Link>
      </div>

      {/* Main product columns */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '50px' }} className="lg:grid-cols-[1.1fr_0.9fr]">
        
        {/* Left: Images */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Active Image Casing */}
          <div 
            style={{
              height: '480px',
              background: '#e9e3d9',
              borderRadius: '24px',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 20px -2px rgba(0,0,0,0.03)'
            }}
          >
            {activeImage ? (
              <img 
                src={activeImage} 
                alt={product.name} 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <span style={{ fontSize: '100px' }}>✨</span>
            )}
          </div>

          {/* Mini Gallery Grid */}
          <div style={{ display: 'flex', gap: '12px' }}>
            {sampleImages.map((imgUrl, i) => (
              <button 
                key={i}
                onClick={() => setActiveImage(imgUrl)}
                style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: '12px',
                  background: '#e9e3d9',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  border: activeImage === imgUrl ? '2px solid #b5945b' : '2px solid transparent',
                  padding: 0
                }}
              >
                <img src={imgUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '3px', color: '#b5945b', textTransform: 'uppercase' }}>
              {product.category}
            </span>
            <h1 style={{ fontSize: '40px', fontWeight: 800, letterSpacing: '-1.5px', marginTop: '8px', lineHeight: 1.1 }}>
              {product.name}
            </h1>
            <div style={{ marginTop: '14px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '28px', fontWeight: 800 }}>
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.stock > 0 ? (
                <span 
                  style={{ 
                    fontSize: '11px', 
                    fontWeight: 700, 
                    background: 'rgba(34, 197, 94, 0.1)', 
                    color: '#15803d', 
                    padding: '4px 10px', 
                    borderRadius: '12px',
                    letterSpacing: '1px'
                  }}
                >
                  IN STOCK ({product.stock})
                </span>
              ) : (
                <span 
                  style={{ 
                    fontSize: '11px', 
                    fontWeight: 700, 
                    background: 'rgba(220, 38, 38, 0.1)', 
                    color: '#b91c1c', 
                    padding: '4px 10px', 
                    borderRadius: '12px',
                    letterSpacing: '1px'
                  }}
                >
                  OUT OF STOCK
                </span>
              )}
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #ddd8d0' }} />

          <p style={{ fontSize: '15px', color: '#555', lineHeight: 1.8 }}>
            {product.description || "Indulge in the luxury of Luxora. This product is designed to bring an elevated feel to your everyday look, blending state-of-the-art materials with fine artistry."}
          </p>

          <hr style={{ border: 'none', borderTop: '1px solid #ddd8d0' }} />

          {/* Quantity Selector */}
          {product.stock > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>Quantity</span>
              <div 
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  border: '1px solid #ddd8d0',
                  borderRadius: '24px',
                  background: '#fff',
                  overflow: 'hidden'
                }}
              >
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  style={{ width: '40px', height: '40px', background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer' }}
                >
                  -
                </button>
                <span style={{ width: '32px', textAlign: 'center', fontSize: '14px', fontWeight: 600 }}>{quantity}</span>
                <button 
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  style={{ width: '40px', height: '40px', background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer' }}
                >
                  +
                </button>
              </div>
            </div>
          )}

          {/* Purchase Actions */}
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginTop: '10px' }}>
            <button 
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              style={{
                flex: 1,
                padding: '16px 24px',
                borderRadius: '30px',
                background: '#171717',
                color: '#fff',
                fontWeight: 600,
                fontSize: '15px',
                border: 'none',
                cursor: product.stock === 0 ? 'not-allowed' : 'pointer',
                opacity: product.stock === 0 ? 0.4 : 1,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                minWidth: '200px',
                transition: 'all 0.3s'
              }}
              className="hover:scale-[1.02] hover:bg-[#333]"
            >
              Add to Cart
            </button>
            <button 
              onClick={handleBuyNow}
              disabled={product.stock === 0}
              style={{
                flex: 1,
                padding: '16px 24px',
                borderRadius: '30px',
                background: 'transparent',
                color: '#171717',
                fontWeight: 600,
                fontSize: '15px',
                border: '1px solid #171717',
                cursor: product.stock === 0 ? 'not-allowed' : 'pointer',
                opacity: product.stock === 0 ? 0.4 : 1,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                minWidth: '200px',
                transition: 'all 0.3s'
              }}
              className="hover:bg-[#171717] hover:text-[#fff]"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>

      {/* Related Products Section */}
      {relatedProducts.length > 0 && (
        <section 
          style={{ 
            borderTop: '1px solid #ddd8d0',
            paddingTop: '50px'
          }}
        >
          <h2 style={{ fontSize: '24px', fontWeight: 800, letterSpacing: '-0.5px', marginBottom: '30px' }}>
            Related Products
          </h2>
          <div className="product-grid">
            {relatedProducts.map((p) => (
              <Link 
                to={`/products/${p.id}`} 
                key={p.id} 
                className="product-card"
                style={{ display: 'block', color: 'inherit' }}
              >
                <div className="product-image">
                  {p.image_url ? (
                    <img src={p.image_url} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span className="product-symbol">✨</span>
                  )}
                </div>
                <div className="product-info">
                  <p className="product-category">{p.category?.toUpperCase()}</p>
                  <h3 style={{ fontSize: '16px', fontWeight: 600 }}>{p.name}</h3>
                  <div className="product-bottom">
                    <strong>₹{p.price.toLocaleString('en-IN')}</strong>
                    <span className="product-link">View →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

    </div>
  )
}

export default ProductDetails
