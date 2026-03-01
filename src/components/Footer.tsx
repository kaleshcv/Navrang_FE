import React from 'react';
import './Footer.css';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="container">
          <div className="footer-grid">
            {/* Company Info */}
            <div className="footer-section">
              <img src="/images/navrang-logo.png" alt="NAVRANG Clothing Store" className="footer-logo" />
              <p>Your trusted online destination for ethnic wear and clothing with premium quality and affordable prices.</p>
              <div className="social-links">
                <a href="https://instagram.com/navrang_clothing_store" target="_blank" rel="noopener noreferrer">Instagram</a>
                <a href="https://youtube.com/@navrangclothingstore" target="_blank" rel="noopener noreferrer">YouTube</a>
                <a href="https://facebook.com/navrang" target="_blank" rel="noopener noreferrer">Facebook</a>
              </div>
            </div>

            {/* Quick Links */}
            <div className="footer-section">
              <h4>Quick Links</h4>
              <ul>
                <li><a href="/">Home</a></li>
                <li><a href="/shop">Shop All</a></li>
                <li><a href="/about">About Us</a></li>
                <li><a href="/contact">Contact Us</a></li>
                <li><a href="/track-order">Track Order</a></li>
              </ul>
            </div>

            {/* Policies */}
            <div className="footer-section">
              <h4>Policies</h4>
              <ul>
                <li><a href="/shipping-policy">Shipping Policy</a></li>
                <li><a href="/return-policy">Returns & Refunds</a></li>
                <li><a href="/privacy-policy">Privacy Policy</a></li>
                <li><a href="/terms">Terms & Conditions</a></li>
                <li><a href="/faq">FAQ</a></li>
              </ul>
            </div>

            {/* Contact */}
            <div className="footer-section">
              <h4>Contact Us</h4>
              <div className="contact-item">
                <span>📍</span>
                <p>Chennai, India</p>
              </div>
              <div className="contact-item">
                <span>☎️</span>
                <p><a href="tel:+919092068865">+91 9092068865</a></p>
              </div>
              <div className="contact-item">
                <span>📧</span>
                <p><a href="mailto:navrangenterprises2021@gmail.com">navrangenterprises2021@gmail.com</a></p>
              </div>
            </div>
          </div>

          {/* Newsletter */}
          <div className="newsletter-section">
            <h4>Subscribe to Our Newsletter</h4>
            <form className="newsletter-form">
              <input type="email" placeholder="Enter your email" required />
              <button type="submit" className="btn btn-primary">Subscribe</button>
            </form>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="footer-bottom">
        <div className="container">
          <div className="footer-bottom-content">
            <p>&copy; {currentYear} Navrang. All Rights Reserved.</p>
            <div className="payment-methods">
              <span>Payment Methods:</span>
              <span>💳 Cards | 🏦 UPI | 💰 Cash on Delivery</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
