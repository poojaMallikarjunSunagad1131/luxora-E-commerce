import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCategories } from "../services/api";

function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCategories()
      .then((res) => {
        setCategories(res.data);
      })
      .catch((err) => {
        console.error("Failed to load categories", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Helper to map category specifics
  const getCategoryDetails = (category) => {
    switch (category.toLowerCase()) {
      case "fashion":
        return {
          icon: "🧥",
          desc: "Explore timeless garments, signature outerwear, and custom cashmere designed for comfort and refined elegance.",
          bg: "#ded4c7",
          image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80"
        };
      case "watches":
        return {
          icon: "⌚",
          desc: "Discover chronometers, precision movements, automatic calibers, and timepieces reflecting master engineering.",
          bg: "#d6d2cc",
          image: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=1200&q=80"
        };
      case "jewellery":
        return {
          icon: "💎",
          desc: "Adorn yourself with fine necklaces, diamond solitaire studs, South Sea pearls, and pieces handcrafted in 18k gold.",
          bg: "#e4d9c6",
          image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=80"
        };
      case "accessories":
        return {
          icon: "👜",
          desc: "Complete your statement with full-grain leather bags, polarized aviators, wallets, and premium everyday utility.",
          bg: "#d2cec8",
          image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=80"
        };
      default:
        return {
          icon: "✨",
          desc: "Explore our curated collection of luxury items handpicked to elevate your everyday experiences.",
          bg: "#ded4c5",
          image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80"
        };
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
      
      {/* Page Header */}
      <div style={{ borderBottom: '1px solid #ddd8d0', paddingBottom: '20px' }}>
        <h1 style={{ fontSize: '36px', fontWeight: 800, letterSpacing: '-1px' }}>Categories</h1>
        <p style={{ color: '#707070', fontSize: '15px', marginTop: '4px' }}>
          Browse our collections meticulously classified to help you discover elegance.
        </p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse" style={{ background: '#e9e3d9', height: '350px', borderRadius: '24px' }} />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#777', padding: '40px' }}>No categories available in the database.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          {categories.map((category) => {
            const details = getCategoryDetails(category);
            return (
              <Link 
                to={`/products?category=${encodeURIComponent(category)}`}
                key={category}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr',
                  borderRadius: '24px',
                  overflow: 'hidden',
                  background: details.bg,
                  color: '#171717',
                  minHeight: '320px',
                  boxShadow: '0 4px 20px -2px rgba(0,0,0,0.05)',
                  transition: 'all 0.4s ease',
                  textDecoration: 'none'
                }}
                className="hover:scale-[1.01] hover:shadow-xl md:grid-cols-2"
              >
                {/* Text Content */}
                <div 
                  style={{
                    padding: '40px 8%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    gap: '16px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '32px' }}>{details.icon}</span>
                    <h2 style={{ fontSize: '36px', fontWeight: 800, letterSpacing: '-1px' }}>{category}</h2>
                  </div>
                  <p style={{ fontSize: '15px', color: '#444', lineHeight: 1.7 }}>
                    {details.desc}
                  </p>
                  <span 
                    style={{ 
                      fontSize: '13px', 
                      fontWeight: 700, 
                      letterSpacing: '1px', 
                      textTransform: 'uppercase',
                      marginTop: '8px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    Shop Collection →
                  </span>
                </div>

                {/* Cover Image */}
                <div style={{ height: '100%', minHeight: '240px', position: 'relative' }}>
                  <img 
                    src={details.image} 
                    alt={category} 
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />
                  <div 
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(to right, rgba(0,0,0,0.05), transparent)'
                    }}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      )}

    </div>
  );
}

export default Categories;
