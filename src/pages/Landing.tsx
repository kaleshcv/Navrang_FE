import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { categories } from '../data/products';
import { productAPI } from '../utils/api';
import type { Product } from '../types';
import './Landing.css';

export const Landing: React.FC = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [headingIndex, setHeadingIndex] = useState(0);
  const [products, setProducts] = useState<Product[]>([]);

  const heroHeadings = [
    'Premium Ethnic Wear',
    'Aari Work Kurtis',
    'Maxi & Frock Styles',
    'Unstitched Materials',
  ];

  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';

  // Fetch products and carousel images from backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch products
        const productsResponse = await productAPI.getAll();
        const fetchedProducts = productsResponse.data.products || [];
        const processedProducts: Product[] = fetchedProducts
          .filter((p: any) => p._id || p.id) // Filter out products without IDs
          .map((p: any) => {
            const id = String(p._id || p.id); // Ensure id is always a string
            return {
              id,
              _id: p._id,
              name: p.name || '',
              category: p.category || '',
              price: p.price || 0,
              originalPrice: p.originalPrice || p.price || 0,
              discount: p.discount || 0,
              rating: p.rating || 0,
              reviews: p.reviews || 0,
              material: p.material || 'Cotton',
              color: p.color || '',
              stock: p.stock || 0,
              isSoldOut: p.isSoldOut || p.stock === 0,
              images: p.images || [],
              image: p.images?.[0] || 'https://via.placeholder.com/500x600?text=No+Image',
              description: p.description || '',
              bestSeller: p.bestSeller || false,
              sales: p.sales || false,
              newArrival: p.newArrival || false,
            } as Product;
          });
        setProducts(processedProducts);
      } catch (error) {
        console.error('Error fetching products:', error);
        setProducts([]);
      }
    };

    fetchData();
  }, [BACKEND_URL]);

  // Default fallback images (4 hero background images)
  // Auto-rotate hero headings
  useEffect(() => {
    const interval = setInterval(() => {
      setHeadingIndex((prev) => (prev + 1) % heroHeadings.length);
    }, 4000); // Change heading every 4 seconds

    return () => clearInterval(interval);
  }, [heroHeadings.length]);

  // Filter products based on active tab
  const getFilteredProducts = (): Product[] => {
    let result = [...products];
    
    switch (activeTab) {
      case 'bestsellers':
        return result.filter((p) => p.bestSeller).slice(0, 8);
      case 'new-arrivals':
        return result.filter((p) => p.newArrival).slice(0, 8);
      case 'sales':
        return result.filter((p) => p.sales).slice(0, 8);
      default:
        return result.slice(0, 12);
    }
  };

  const bestSellers: Product[] = products.filter((p) => p.bestSeller).slice(0, 4);
  const filteredProducts: Product[] = getFilteredProducts();

  return (
    <div className="landing-page">
      {/* Hero Section */}
      <section className="hero-section" style={{backgroundImage: `url(/images/hero-collage.png)`}}>
        <div className="hero-content">
          <p className="hero-label">New Collection</p>
          <h1 key={headingIndex} className="hero-heading-animate">{heroHeadings[headingIndex]}</h1>
          <p className="hero-tagline">Discover timeless elegance</p>
          <p className="hero-subtitle">Exclusive designer kurtis, sarees, and ethnic wear collections with premium quality at affordable prices</p>
          <Link to="/shop" className="btn btn-primary hero-btn">
            Shop Now
          </Link>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories-section">
        <div className="container">
          <h2>Style Categories</h2>
          <div className="categories-grid" id="categories">
            {categories.slice(1, 7).map((category) => (
              <Link
                key={category.id}
                to={`/shop?category=${category.id}`}
                className="category-card"
              >
                <div className="category-icon">
                  {category.id === 'under-300' && '💰'}
                  {category.id === 'bottom-wear' && '👖'}
                  {category.id === 'umbrella-kurtis' && '👗'}
                  {category.id === 'side-open-kurtis' && '👚'}
                  {category.id === 'kurti-dupatta-set' && '🧣'}
                  {category.id === 'aari-work' && '🧵'}
                  {category.id === 'co-ord-set' && '🎨'}
                </div>
                <h3>{category.name}</h3>
                <span className="view-link">View More →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="featured-section">
        <div className="container">
          <div className="section-header">
            <h2>Featured Products</h2>
            <div className="tabs">
              <button 
                className={`tab ${activeTab === 'all' ? 'tab-active' : ''}`}
                onClick={() => setActiveTab('all')}
              >
                All
              </button>
              <button 
                className={`tab ${activeTab === 'bestsellers' ? 'tab-active' : ''}`}
                onClick={() => setActiveTab('bestsellers')}
              >
                Best Sellers
              </button>
              <button 
                className={`tab ${activeTab === 'new-arrivals' ? 'tab-active' : ''}`}
                onClick={() => setActiveTab('new-arrivals')}
              >
                New Arrivals
              </button>
              <button 
                className={`tab ${activeTab === 'sales' ? 'tab-active' : ''}`}
                onClick={() => setActiveTab('sales')}
              >
                Sales
              </button>
            </div>
          </div>
          <div className="products-grid" id="bestsellers">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <div className="section-footer">
            <Link to="/shop" className="btn btn-secondary">
              View All Products
            </Link>
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="bestsellers-section">
        <div className="container">
          <h2>Best Sellers</h2>
          <div className="bestsellers-grid">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Promotion Banner */}
      <section className="promo-banner">
        <div className="container">
          <div className="promo-content">
            <div className="promo-text">
              <h3>Exclusive Offer</h3>
              <p>Get up to 35% off on selected items</p>
              <p className="promo-subtext">Limited time offer. Use code: NAVRANG35</p>
            </div>
            <Link to="/shop" className="btn btn-primary">
              Shop Sale
            </Link>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="benefits-section">
        <div className="container">
          <div className="benefits-grid">
            <div className="benefit-card">
              <span className="benefit-icon">🚚</span>
              <h3>Fast Shipping</h3>
              <p>Free shipping on orders over ₹500</p>
            </div>
            <div className="benefit-card">
              <span className="benefit-icon">🔄</span>
              <h3>Easy Returns</h3>
              <p>7-day return policy for peace of mind</p>
            </div>
            <div className="benefit-card">
              <span className="benefit-icon">💬</span>
              <h3>24/7 Support</h3>
              <p>Dedicated customer support team</p>
            </div>
            <div className="benefit-card">
              <span className="benefit-icon">🔒</span>
              <h3>Secure Payment</h3>
              <p>100% secure and encrypted transactions</p>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="newsletter-section">
        <div className="container">
          <h2>Stay Updated</h2>
          <p>Subscribe to get latest updates and exclusive offers</p>
          <form className="newsletter-form">
            <input 
              type="email" 
              placeholder="Enter your email" 
              required 
            />
            <button type="submit" className="btn btn-primary">
              Subscribe
            </button>
          </form>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="reviews-section">
        <div className="container">
          <h2>What Our Customers Say</h2>
          <div className="reviews-grid">
            {[1, 2, 3].map((i) => (
              <div key={i} className="review-card">
                <div className="review-stars">⭐⭐⭐⭐⭐</div>
                <p className="review-text">
                  "Amazing quality and great customer service! Will definitely order again."
                </p>
                <p className="review-author">- Happy Customer</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
