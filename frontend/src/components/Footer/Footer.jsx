import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-brand">
            <h3>🏍️ Rent Kadai</h3>
            <p>Your trusted partner for hassle-free bike rentals. Ride with confidence!</p>
          </div>
          
          <div className="footer-links">
            <h4>Quick Links</h4>
            <ul>
              <li><a href="/">Home</a></li>
              <li><a href="/login">Login</a></li>
              <li><a href="/register">Register</a></li>
            </ul>
          </div>
          
          <div className="footer-contact">
            <h4>Contact Us</h4>
            <p>📧 support@rentkadai.com</p>
            <p>📞 +91 98765 43210</p>
            <p>📍 123, Anna Salai, T. Nagar</p>
            <p style={{ marginLeft: '1.2rem' }}>Chennai - 600017, Tamil Nadu</p>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} Rent Kadai. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
