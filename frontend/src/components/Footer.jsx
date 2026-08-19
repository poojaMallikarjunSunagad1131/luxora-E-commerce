import { Link } from 'react-router-dom'

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-brand">
          <h2>LUXORA</h2>
          <p>
            Elevating your everyday through meticulously curated fashion, 
            accessories, and timeless lifestyle essentials.
          </p>
        </div>
        
        <div className="footer-column">
          <h4>SHOP</h4>
          <Link to="/products">All Products</Link>
          <Link to="/categories">Categories</Link>
          <Link to="/cart">My Cart</Link>
        </div>
        
        <div className="footer-column">
          <h4>COMPANY</h4>
          <Link to="/">About Us</Link>
          <Link to="/">Careers</Link>
          <Link to="/">Contact</Link>
        </div>
        
        <div className="footer-column">
          <h4>LEGAL</h4>
          <Link to="/">Privacy Policy</Link>
          <Link to="/">Terms & Conditions</Link>
          <Link to="/">Shipping Policy</Link>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p>© 2026 LUXORA. All rights reserved.</p>
        <p>Premium Living • Designed for Elegance</p>
      </div>
    </footer>
  )
}

export default Footer