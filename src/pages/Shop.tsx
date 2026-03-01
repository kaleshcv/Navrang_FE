import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { categories } from '../data/products';
import { productAPI } from '../utils/api';
import './Shop.css';

export const Shop: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sortBy, setSortBy] = useState('featured');
  const [priceRange, setPriceRange] = useState([0, 2000]);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const selectedCategory = searchParams.get('category') || 'all';
  const searchQuery = searchParams.get('search')?.toLowerCase() || '';

  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await productAPI.getAll();
        const fetchedProducts = response.data.products || [];
        
        // Ensure all products have required fields with default values
        const processedProducts = fetchedProducts.map((product: any) => ({
          id: product._id || product.id,
          name: product.name || '',
          category: product.category || '',
          price: product.price || 0,
          originalPrice: product.originalPrice || product.price || 0,
          image: product.images?.[0] || 'https://via.placeholder.com/500x600?text=No+Image',
          images: product.images || [],
          description: product.description || '',
          material: product.material || 'Cotton',
          color: product.color || '',
          discount: product.discount || 0,
          rating: product.rating || 4.5,
          reviews: product.reviews || 0,
          stock: product.stock || 0,
          isSoldOut: product.isSoldOut || product.stock === 0,
        }));
        
        setAllProducts(processedProducts);
      } catch (err: any) {
        console.error('Error fetching products:', err);
        setError('Failed to load products');
        setAllProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    let result = [...allProducts];

    // Filter by search query
    if (searchQuery) {
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery) ||
          p.category.toLowerCase().includes(searchQuery) ||
          p.description.toLowerCase().includes(searchQuery)
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      result = result.filter((p) => p.category === selectedCategory);
    }

    // Filter by price range
    result = result.filter((p) => p.price >= priceRange[0] && p.price <= priceRange[1]);

    // Sort
    switch (sortBy) {
      case 'price-low':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
        result.reverse();
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }

    return result;
  }, [allProducts, selectedCategory, searchQuery, sortBy, priceRange]);

  const handleCategoryChange = (categoryId: string) => {
    setSearchParams({
      category: categoryId !== 'all' ? categoryId : '',
    });
  };

  const handlePriceChange = (value: number) => {
    setPriceRange([0, value]);
  };

  return (
    <div className="shop-page">
      <div className="container">
        {/* Page Header */}
        <div className="shop-header">
          <h1>Shop All Products</h1>
          <p>
            {searchQuery && `Search results for "${searchQuery}"`}
            {selectedCategory !== 'all' && 
              ` in ${categories.find((c) => c.id === selectedCategory)?.name || 'Products'}`}
          </p>
        </div>

        <div className="shop-content">
          {/* Sidebar */}
          <aside className="shop-sidebar">
            {/* Categories Filter */}
            <div className="filter-group">
              <h3>Categories</h3>
              <ul className="category-list">
                {categories.map((category) => (
                  <li key={category.id}>
                    <label>
                      <input
                        type="radio"
                        name="category"
                        value={category.id}
                        checked={selectedCategory === category.id}
                        onChange={() => handleCategoryChange(category.id)}
                      />
                      <span>{category.name}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>

            {/* Price Filter */}
            <div className="filter-group">
              <h3>Price Range</h3>
              <input
                type="range"
                min="0"
                max="2000"
                value={priceRange[1]}
                onChange={(e) => handlePriceChange(Number(e.target.value))}
                className="price-slider"
              />
              <p className="price-display">
                ₹0 - ₹{priceRange[1].toLocaleString('en-IN')}
              </p>
            </div>

            {/* Material Filter */}
            <div className="filter-group">
              <h3>Material</h3>
              <ul>
                {['Cotton', 'Silk', 'Rayon', 'Wool'].map((material) => (
                  <li key={material}>
                    <label>
                      <input type="checkbox" />
                      <span>{material}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>

            {/* Rating Filter */}
            <div className="filter-group">
              <h3>Rating</h3>
              {[5, 4, 3, 2, 1].map((rating) => (
                <label key={rating}>
                  <input type="checkbox" />
                  <span>
                    {'⭐'.repeat(rating)} ({rating} stars)
                  </span>
                </label>
              ))}
            </div>
          </aside>

          {/* Main Content */}
          <main className="shop-main">
            {/* Toolbar */}
            <div className="shop-toolbar">
              <div className="toolbar-left">
                <p className="product-count">
                  {filteredProducts.length > 0
                    ? `Showing ${filteredProducts.length} products`
                    : 'No products found'}
                </p>
                <button 
                  onClick={() => {
                    setLoading(true);
                    const refetch = async () => {
                      try {
                        const response = await productAPI.getAll();
                        const fetchedProducts = response.data.products || [];
                        const processedProducts = fetchedProducts.map((product: any) => ({
                          id: product._id || product.id,
                          name: product.name || '',
                          category: product.category || '',
                          price: product.price || 0,
                          originalPrice: product.originalPrice || product.price || 0,
                          image: product.images?.[0] || 'https://via.placeholder.com/500x600?text=No+Image',
                          images: product.images || [],
                          description: product.description || '',
                          material: product.material || 'Cotton',
                          color: product.color || '',
                          discount: product.discount || 0,
                          rating: product.rating || 4.5,
                          reviews: product.reviews || 0,
                          stock: product.stock || 0,
                          isSoldOut: product.isSoldOut || product.stock === 0,
                        }));
                        setAllProducts(processedProducts);
                      } finally {
                        setLoading(false);
                      }
                    };
                    refetch();
                  }}
                  disabled={loading}
                  className="btn btn-refresh"
                  title="Refresh products"
                >
                  {loading ? '⏳ Loading...' : '🔄 Refresh'}
                </button>
              </div>
              <div className="sort-options">
                <label htmlFor="sort-select">Sort by:</label>
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="featured">Featured</option>
                  <option value="newest">Newest</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Rating</option>
                </select>
              </div>
            </div>

            {/* Products Grid */}
            {loading ? (
              <div className="loading">
                <p>Loading products...</p>
              </div>
            ) : error ? (
              <div className="error-message">
                <p>{error}</p>
                <button 
                  onClick={() => window.location.reload()}
                  className="btn btn-primary"
                >
                  Retry
                </button>
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="products-grid">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="no-products">
                <p>No products found matching your criteria.</p>
                <button 
                  onClick={() => {
                    setSearchParams({});
                    setSortBy('featured');
                    setPriceRange([0, 2000]);
                  }}
                  className="btn btn-primary"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Shop;
