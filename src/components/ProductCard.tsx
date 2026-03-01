import React from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '../types';
import { useCartStore } from '../store/cartStore';
import './ProductCard.css';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, addToWishlist, removeFromWishlist, wishlist } = useCartStore();
  const isInWishlist = wishlist.some((item) => item.id === product.id);

  const handleAddToCart = () => {
    addToCart(product, 1, 'Medium', product.color);
    alert('Product added to cart!');
  };

  const handleWishlistToggle = () => {
    if (isInWishlist) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  return (
    <div className="product-card">
      <div className="product-image-wrapper">
        <Link to={`/product/${product.id}`}>
          <img src={product.image} alt={product.name} className="product-image" />
        </Link>
        {product.discount > 0 && (
          <div className="discount-badge">
            <span>-{product.discount}%</span>
          </div>
        )}
        {product.isSoldOut && <div className="sold-out-badge">SOLD OUT</div>}
        <button
          className={`wishlist-btn ${isInWishlist ? 'active' : ''}`}
          onClick={handleWishlistToggle}
          title={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          ❤️
        </button>
      </div>

      <div className="product-info">
        <Link to={`/product/${product.id}`} className="product-category">
          <small>{product.category}</small>
        </Link>
        <Link to={`/product/${product.id}`} className="product-name">
          <h3>{product.name}</h3>
        </Link>

        <div className="product-rating">
          <span className="rating-display">{product.rating.toFixed(1)} ★ | {product.reviews}</span>
        </div>

        <div className="product-price">
          <span className="current-price">₹{product.price.toLocaleString('en-IN')}</span>
          <span className="original-price">₹{product.originalPrice.toLocaleString('en-IN')}</span>
        </div>

        <div className="product-actions">
          <button
            className="btn btn-primary"
            onClick={handleAddToCart}
            disabled={product.isSoldOut}
          >
            {product.isSoldOut ? 'Out of Stock' : 'Add to Cart'}
          </button>
          <Link
            to={`/product/${product.id}`}
            className="btn btn-secondary"
          >
            View
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
