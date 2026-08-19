import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getProducts, getCategories } from "../services/api";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";

function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          getProducts(),
          getCategories()
        ]);
        setProducts(prodRes.data.slice(0, 4)); // Show first 4 products as featured
        setCategories(catRes.data);
      } catch (err) {
        console.error("Failed to load home page data", err);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const handleAddToCart = async (e, productId) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await addItem(productId, 1);
      showToast("Added to cart", "success");
    } catch {
      showToast("Please log in to add items", "error");
      navigate("/login");
    }
  };

  // Helper to get category icons/background class
  const getCategoryClassAndIcon = (category) => {
    switch (category.toLowerCase()) {
      case "fashion":
        return { bg: "fashion", icon: "🧥", desc: "Timeless luxury wear" };
      case "watches":
        return { bg: "watches", icon: "⌚", desc: "Precision and excellence" };
      case "jewellery":
        return { bg: "jewellery", icon: "💎", desc: "Brilliant gold and diamond" };
      case "accessories":
        return { bg: "accessories", icon: "👜", desc: "Handcrafted leather details" };
      default:
        return { bg: "fashion", icon: "✨", desc: "Premium selection" };
    }
  };

  return (
    <div className="home">
      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-content">
          <p className="hero-label">THE NEW ERA OF LUXURY</p>
          <h1 style={{ fontFamily: "'Playfair Display', serif" }}>
            Elevate Your
            <br />
            Everyday.
          </h1>
          <p className="hero-description">
            Discover premium products curated for modern living. Meticulously 
            designed, ethically sourced, and crafted to last a lifetime.
          </p>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <Link to="/products" className="hero-button" style={{ textDecoration: 'none' }}>
              <span>Shop Now</span> <ShoppingBag size={18} />
            </Link>
            <Link 
              to="/categories" 
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '17px 26px',
                borderRadius: '40px',
                border: '1px solid #171717',
                fontSize: '14px',
                fontWeight: 600,
                transition: 'all 0.3s'
              }}
              className="hover:bg-[#171717] hover:text-[#f7f4ef]"
            >
              Explore Collection
            </Link>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-circle"></div>
          <span className="hero-letter">L</span>
          <span className="hero-caption">LUXORA / EDIT 2026</span>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="categories">
        <div className="section-heading">
          <div>
            <p>CURATED SELECTION</p>
            <h2>Explore Categories</h2>
          </div>
          <span className="section-number">01</span>
        </div>

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '18px' }}>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="animate-pulse" style={{ background: '#e9e3d9', height: '280px', borderRadius: '16px' }} />
            ))}
          </div>
        ) : (
          <div className="category-grid">
            {categories.map((category, index) => {
              const details = getCategoryClassAndIcon(category);
              return (
                <Link 
                  to={`/products?category=${encodeURIComponent(category)}`} 
                  key={category} 
                  className={`category-card ${details.bg}`}
                >
                  <span className="category-number">0{index + 1}</span>
                  <div>
                    <h3 style={{ fontSize: '28px', fontWeight: 700 }}>{category}</h3>
                    <p>{details.desc}</p>
                  </div>
                  <span style={{ fontSize: '40px', alignSelf: 'flex-end', marginTop: '12px' }}>
                    {details.icon}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="featured">
        <div className="section-heading">
          <div>
            <p>OUR MASTERPIECES</p>
            <h2>Featured Pieces</h2>
          </div>
          <Link to="/products" className="view-all">
            View All Products →
          </Link>
        </div>

        {loading ? (
          <div className="product-grid">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="animate-pulse" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ background: '#e9e3d9', height: '330px', borderRadius: '12px' }} />
                <div style={{ background: '#e9e3d9', height: '20px', width: '60%', borderRadius: '4px' }} />
                <div style={{ background: '#e9e3d9', height: '16px', width: '40%', borderRadius: '4px' }} />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#777', padding: '40px' }}>No products found in the database.</p>
        ) : (
          <div className="product-grid">
            {products.map((product) => (
              <Link 
                to={`/products/${product.id}`} 
                className="product-card" 
                key={product.id}
                style={{ display: 'block', color: 'inherit' }}
              >
                <div className="product-image" style={{ position: 'relative' }}>
                  {product.image_url ? (
                    <img 
                      src={product.image_url} 
                      alt={product.name} 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'block';
                      }}
                    />
                  ) : null}
                  <span 
                    className="product-symbol" 
                    style={{ 
                      display: product.image_url ? 'none' : 'block',
                      fontSize: '64px' 
                    }}
                  >
                    {getCategoryClassAndIcon(product.category || '').icon}
                  </span>
                  
                  {/* Add to Cart quick button */}
                  <button 
                    onClick={(e) => handleAddToCart(e, product.id)}
                    className="wishlist"
                    title="Add to Cart"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '18px'
                    }}
                  >
                    +
                  </button>
                </div>

                <div className="product-info">
                  <p className="product-category">{product.category?.toUpperCase()}</p>
                  <h3 style={{ fontSize: '18px', fontWeight: 600 }}>{product.name}</h3>
                  <div className="product-bottom">
                    <strong>₹{product.price.toLocaleString('en-IN')}</strong>
                    <span className="product-link">View →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* PROMOTIONAL SECTION */}
      <section className="promo">
        <div className="promo-content">
          <p>THE LUXORA EDIT</p>
          <h2 style={{ fontFamily: "'Playfair Display', serif" }}>
            Premium Quality.
            <br />
            Exceptional Value.
          </h2>
        </div>
        <Link to="/products" className="promo-button" style={{ textDecoration: 'none' }}>
          Shop Collection →
        </Link>
      </section>
    </div>
  );
}

export default Home;