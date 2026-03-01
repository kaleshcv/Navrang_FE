import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';
import { productAPI } from '../utils/api';
import './Header.css';

interface Suggestion {
  id: string;
  name: string;
  category: string;
  image: string;
  rating: number;
  reviews: number;
}

export const Header: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { items, wishlist } = useCartStore();
  const navigate = useNavigate();
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  // Fetch suggestions with debounce
  const fetchSuggestions = async (query: string) => {
    if (query.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    try {
      setLoading(true);
      const response = await productAPI.searchSuggestions(query);
      console.log('API Response:', response.data);
      setSuggestions(response.data.suggestions || []);
      setShowSuggestions(true);
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    debounceTimer.current = setTimeout(() => {
      fetchSuggestions(value);
    }, 300);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (productId: string) => {
    console.log('Suggestion clicked with productId:', productId);
    if (productId) {
      navigate(`/product/${productId}`);
      setSearchQuery('');
      setSuggestions([]);
      setShowSuggestions(false);
    } else {
      console.error('Invalid product ID:', productId);
    }
  };

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="header">
      {/* Top Bar */}
      <div className="header-top">
        <div className="container">
          <div className="header-top-content">
            <div></div>
            <div className="contact-info">
              <span>📍 Chennai | ☎️ +91 9092068865</span>
            </div>
            <div className="header-links">
              <a href="/contact">Contact Us</a>
              <a href="/track-order">Track Order</a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="header-main">
        <div className="container">
          <div className="header-content">
            <Link to="/" className="logo">
              <img src="/images/navrang-logo.png" alt="NAVRANG Clothing Store" />
            </Link>

            {/* Search Bar */}
            <div className="search-bar-container" ref={suggestionsRef}>
              <form className="search-bar" onSubmit={handleSearch}>
                <input
                  type="text"
                  placeholder="Search products, brands..."
                  value={searchQuery}
                  onChange={handleSearchInput}
                  onFocus={() => searchQuery && setShowSuggestions(true)}
                />
                <button type="submit">Search</button>
              </form>

              {/* Suggestions Dropdown */}
              {showSuggestions && searchQuery && (
                <div className="suggestions-dropdown">
                  {loading && <div className="suggestions-loading">Loading...</div>}
                  
                  {!loading && suggestions.length > 0 && (
                    <div className="suggestions-list">
                      {suggestions.map((suggestion) => (
                        <div
                          key={suggestion.id}
                          className="suggestion-item"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            console.log('Suggestion item clicked:', suggestion.id);
                            handleSuggestionClick(suggestion.id);
                          }}
                          style={{ cursor: 'pointer' }}
                        >
                          <img src={suggestion.image} alt={suggestion.name} />
                          <div className="suggestion-info">
                            <div className="suggestion-name">{suggestion.name}</div>
                            <div className="suggestion-category">{suggestion.category}</div>
                            <div className="suggestion-rating">
                              ⭐ {suggestion.rating} ({suggestion.reviews} reviews)
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {!loading && suggestions.length === 0 && (
                    <div className="suggestions-empty">
                      No products found matching "{searchQuery}"
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Header Icons */}
            <div className="header-icons">
              <Link to="/wishlist" className="icon-link">
                <span title="Wishlist">❤️ {wishlist.length}</span>
              </Link>
              <Link to="/cart" className="icon-link">
                <span title="Cart">🛒 {totalItems}</span>
              </Link>
              <a href="/account" className="icon-link">
                <span title="Account">👤</span>
              </a>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              className="menu-toggle"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              ☰
            </button>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className={`navigation ${isMenuOpen ? 'open' : ''}`}>
        <div className="container">
          <div className="nav-links">
            <Link to="/" onClick={() => setIsMenuOpen(false)}>Home</Link>
            <Link to="/shop" onClick={() => setIsMenuOpen(false)}>Shop</Link>
            <a href="#categories" onClick={() => setIsMenuOpen(false)}>Categories</a>
            <a href="#bestsellers" onClick={() => setIsMenuOpen(false)}>Best Sellers</a>
            <Link to="/contact" onClick={() => setIsMenuOpen(false)}>Contact Us</Link>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;
