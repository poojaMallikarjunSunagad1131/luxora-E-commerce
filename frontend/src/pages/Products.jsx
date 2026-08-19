import { useEffect, useState, useMemo } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { getProducts, getCategories } from "../services/api";
import { Search, SlidersHorizontal, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";

function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const { addItem } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Filter & Sort States
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [priceRange, setPriceRange] = useState(50000); // Max range limit
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sortBy, setSortBy] = useState("recommended");
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  useEffect(() => {
    // Check if category is passed via query params (e.g. from Home page cards)
    const categoryParam = searchParams.get("category");
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
  }, [searchParams]);

  useEffect(() => {
    const loadCatalogData = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          getProducts(),
          getCategories()
        ]);
        setProducts(prodRes.data);
        setCategories(catRes.data);
      } catch (err) {
        showToast("Unable to load products. Please try again.", "error");
      } finally {
        setLoading(false);
      }
    };
    loadCatalogData();
  }, [showToast]);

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

  // Filtered and Sorted products
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // 1. Category Filter
    if (selectedCategory && selectedCategory !== "All") {
      result = result.filter(
        (p) => p.category?.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    // 2. Search Filter
    if (searchTerm.trim() !== "") {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.description?.toLowerCase().includes(term)
      );
    }

    // 3. Price Filter
    result = result.filter((p) => p.price <= priceRange);

    // 4. Stock Availability Filter
    if (onlyInStock) {
      result = result.filter((p) => p.stock > 0);
    }

    // 5. Sorting
    if (sortBy === "price-asc") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === "newest") {
      result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }

    return result;
  }, [products, selectedCategory, searchTerm, priceRange, onlyInStock, sortBy]);

  // Find max price to set dynamic slider range
  const maxPriceInDb = useMemo(() => {
    if (products.length === 0) return 50000;
    return Math.max(...products.map((p) => p.price), 50000);
  }, [products]);

  // Reset all filters
  const resetFilters = () => {
    setSearchTerm("");
    setSelectedCategory("All");
    setPriceRange(maxPriceInDb);
    setOnlyInStock(false);
    setSortBy("recommended");
    setSearchParams({});
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      
      {/* Title Header */}
      <div 
        style={{
          borderBottom: '1px solid #ddd8d0',
          paddingBottom: '20px'
        }}
      >
        <h1 style={{ fontSize: '36px', fontWeight: 800, letterSpacing: '-1px' }}>Our Collection</h1>
        <p style={{ color: '#707070', fontSize: '15px', marginTop: '4px' }}>
          Explore our signature items curated for comfort and absolute luxury.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '30px' }} className="lg:grid-cols-[280px_1fr]">
        
        {/* FILTERS PANEL (Desktop) */}
        <aside 
          className="hidden lg:flex" 
          style={{ 
            flexDirection: 'column', 
            gap: '24px',
            alignSelf: 'start',
            position: 'sticky',
            top: '110px'
          }}
        >
          {/* Search Box */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase' }}>Search</label>
            <div style={{ position: 'relative' }}>
              <input 
                type="text" 
                placeholder="Find a masterpiece..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 16px 12px 42px',
                  borderRadius: '24px',
                  border: '1px solid #ddd8d0',
                  background: '#fff',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
              <Search size={16} style={{ position: 'absolute', left: '16px', top: '15px', color: '#777' }} />
            </div>
          </div>

          {/* Categories Filter */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase' }}>Category</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button 
                onClick={() => { setSelectedCategory("All"); setSearchParams({}); }}
                style={{
                  textAlign: 'left',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  background: selectedCategory === "All" ? '#171717' : 'transparent',
                  color: selectedCategory === "All" ? '#f7f4ef' : '#171717',
                  border: 'none',
                  fontSize: '14px',
                  fontWeight: selectedCategory === "All" ? 600 : 500,
                  cursor: 'pointer'
                }}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => { setSelectedCategory(cat); setSearchParams({ category: cat }); }}
                  style={{
                    textAlign: 'left',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    background: selectedCategory === cat ? '#171717' : 'transparent',
                    color: selectedCategory === cat ? '#f7f4ef' : '#171717',
                    border: 'none',
                    fontSize: '14px',
                    fontWeight: selectedCategory === cat ? 600 : 500,
                    cursor: 'pointer'
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range Filter */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 700, letterSpacing: '2px' }}>
              <span>MAX PRICE</span>
              <span style={{ color: '#b5945b' }}>₹{priceRange.toLocaleString('en-IN')}</span>
            </div>
            <input 
              type="range" 
              min="1000" 
              max={maxPriceInDb} 
              step="500"
              value={priceRange}
              onChange={(e) => setPriceRange(Number(e.target.value))}
              style={{
                accentColor: '#b5945b',
                cursor: 'pointer'
              }}
            />
          </div>

          {/* Stock Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => setOnlyInStock(!onlyInStock)}>
            <input 
              type="checkbox" 
              checked={onlyInStock} 
              onChange={() => {}} // Controlled by div click
              style={{ accentColor: '#b5945b', cursor: 'pointer' }}
            />
            <span style={{ fontSize: '13px', fontWeight: 500 }}>Only In Stock Items</span>
          </div>

          {/* Reset button */}
          <button 
            onClick={resetFilters}
            style={{
              padding: '12px',
              borderRadius: '24px',
              border: '1px solid #171717',
              background: 'transparent',
              color: '#171717',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              marginTop: '10px',
              transition: 'all 0.3s'
            }}
            className="hover:bg-[#171717] hover:text-[#f7f4ef]"
          >
            Reset Filters
          </button>
        </aside>

        {/* CATALOG RESULTS AREA */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Controls Bar (Sorting & Mobile toggle) */}
          <div 
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px',
              background: '#fff',
              border: '1px solid #ddd8d0',
              borderRadius: '16px',
              padding: '12px 20px',
              flexWrap: 'wrap'
            }}
          >
            <div style={{ fontSize: '14px', color: '#707070' }}>
              Showing <strong>{filteredProducts.length}</strong> products
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              
              {/* Mobile filter button */}
              <button
                onClick={() => setShowFiltersMobile(true)}
                className="flex lg:hidden items-center gap-2"
                style={{
                  padding: '8px 16px',
                  borderRadius: '20px',
                  border: '1px solid #ddd8d0',
                  background: 'none',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                <SlidersHorizontal size={14} /> Filters
              </button>

              {/* Sort selector */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '13px', color: '#707070', whiteSpace: 'nowrap' }} className="hidden sm:inline">Sort By:</span>
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{
                    background: 'none',
                    border: '1px solid #ddd8d0',
                    borderRadius: '8px',
                    padding: '6px 12px',
                    fontSize: '13px',
                    fontWeight: 600,
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <option value="recommended">Recommended</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="newest">Newest Arrival</option>
                </select>
              </div>

            </div>
          </div>

          {/* Grid Display */}
          {loading ? (
            <div className="product-grid">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="animate-pulse" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ background: '#e9e3d9', height: '330px', borderRadius: '12px' }} />
                  <div style={{ background: '#e9e3d9', height: '20px', width: '70%', borderRadius: '4px' }} />
                  <div style={{ background: '#e9e3d9', height: '16px', width: '30%', borderRadius: '4px' }} />
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div 
              style={{ 
                textAlign: 'center', 
                padding: '80px 20px',
                background: '#fff',
                border: '1px solid #ddd8d0',
                borderRadius: '24px' 
              }}
            >
              <ShoppingBag size={48} style={{ margin: '0 auto 16px', color: '#777' }} />
              <h2 style={{ fontSize: '20px', fontWeight: 700 }}>No Products Found</h2>
              <p style={{ color: '#707070', fontSize: '14px', marginTop: '6px', marginBottom: '20px' }}>
                No items match your selected filters. Try broadening your criteria.
              </p>
              <button 
                onClick={resetFilters} 
                style={{
                  padding: '10px 24px',
                  background: '#171717',
                  color: '#fff',
                  borderRadius: '20px',
                  border: 'none',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="product-grid">
              {filteredProducts.map((product) => (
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
                      {product.category?.toLowerCase() === "watches" ? "⌚" : 
                       product.category?.toLowerCase() === "jewellery" ? "💎" :
                       product.category?.toLowerCase() === "accessories" ? "👜" : "🧥"}
                    </span>
                    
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
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <p className="product-category">{product.category?.toUpperCase()}</p>
                      {product.stock === 0 && (
                        <span style={{ fontSize: '10px', fontWeight: 700, color: 'red', letterSpacing: '1px' }}>OUT OF STOCK</span>
                      )}
                    </div>
                    <h3 style={{ fontSize: '17px', fontWeight: 600 }}>{product.name}</h3>
                    <div className="product-bottom">
                      <strong>₹{product.price.toLocaleString('en-IN')}</strong>
                      <span className="product-link">View →</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

        </div>

      </div>

      {/* MOBILE FILTERS SIDE PANEL (DRAWER overlay) */}
      {showFiltersMobile && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(0, 0, 0, 0.4)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            justifyContent: 'flex-end'
          }}
          onClick={() => setShowFiltersMobile(false)}
        >
          <div 
            style={{
              background: '#f7f4ef',
              width: '320px',
              height: '100%',
              padding: '30px 24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '24px',
              overflowY: 'auto'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700 }}>Filters</h2>
              <button 
                onClick={() => setShowFiltersMobile(false)}
                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>

            {/* Search Box Mobile */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase' }}>Search</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="text" 
                  placeholder="Find products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 16px 12px 42px',
                    borderRadius: '24px',
                    border: '1px solid #ddd8d0',
                    background: '#fff',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                />
                <Search size={16} style={{ position: 'absolute', left: '16px', top: '15px', color: '#777' }} />
              </div>
            </div>

            {/* Category selector Mobile */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase' }}>Category</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <button 
                  onClick={() => { setSelectedCategory("All"); setSearchParams({}); }}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '16px',
                    background: selectedCategory === "All" ? '#171717' : '#fff',
                    color: selectedCategory === "All" ? '#f7f4ef' : '#171717',
                    border: '1px solid #ddd8d0',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  All
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => { setSelectedCategory(cat); setSearchParams({ category: cat }); }}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '16px',
                      background: selectedCategory === cat ? '#171717' : '#fff',
                      color: selectedCategory === cat ? '#f7f4ef' : '#171717',
                      border: '1px solid #ddd8d0',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Price slider Mobile */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 700, letterSpacing: '2px' }}>
                <span>MAX PRICE</span>
                <span style={{ color: '#b5945b' }}>₹{priceRange.toLocaleString('en-IN')}</span>
              </div>
              <input 
                type="range" 
                min="1000" 
                max={maxPriceInDb} 
                step="500"
                value={priceRange}
                onChange={(e) => setPriceRange(Number(e.target.value))}
                style={{ accentColor: '#b5945b', cursor: 'pointer' }}
              />
            </div>

            {/* In stock Mobile */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => setOnlyInStock(!onlyInStock)}>
              <input 
                type="checkbox" 
                checked={onlyInStock} 
                onChange={() => {}}
                style={{ accentColor: '#b5945b', cursor: 'pointer' }}
              />
              <span style={{ fontSize: '13px', fontWeight: 500 }}>Only In Stock Items</span>
            </div>

            <button 
              onClick={() => { resetFilters(); setShowFiltersMobile(false); }}
              style={{
                padding: '12px',
                borderRadius: '24px',
                border: '1px solid #171717',
                background: 'transparent',
                color: '#171717',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                marginTop: '10px'
              }}
            >
              Reset Filters
            </button>

            <button 
              onClick={() => setShowFiltersMobile(false)}
              style={{
                padding: '12px',
                borderRadius: '24px',
                background: '#171717',
                color: '#fff',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                border: 'none',
                marginTop: 'auto'
              }}
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default Products;