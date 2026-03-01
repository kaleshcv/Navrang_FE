import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';
import { ProductCard } from '../components/ProductCard';
import { productAPI, reviewAPI } from '../utils/api';
import type { Review, ReviewData } from '../types';
import './ProductDetail.css';

interface Product {
  _id?: string;
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice: number;
  image: string;
  images: string[];
  description: string;
  material: string;
  color: string;
  discount: number;
  rating: number;
  reviews: number;
  stock: number;
  isSoldOut: boolean;
  availableSizes?: string[];
}

export const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCartStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColor, setSelectedColor] = useState('');
  const [activeImage, setActiveImage] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [isPanning, setIsPanning] = useState(false);
  const imageRef = useRef<HTMLDivElement>(null);
  
  // Review states
  const [reviews, setReviews] = useState<Review[]>([]);
  const [averageRating, setAverageRating] = useState(5);
  const [totalReviews, setTotalReviews] = useState(0);
  const [canReview, setCanReview] = useState(false);
  const [hasReviewed, setHasReviewed] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await productAPI.getById(id!);
        const productData = response.data.product || response.data;
        const processedProduct: Product = {
          _id: productData._id || productData.id,
          id: productData._id || productData.id,
          name: productData.name || '',
          category: productData.category || '',
          price: productData.price || 0,
          originalPrice: productData.originalPrice || productData.price || 0,
          discount: productData.discount || 0,
          rating: productData.rating || 4.5,
          reviews: productData.reviews || 0,
          material: productData.material || 'Cotton',
          color: productData.color || '',
          stock: productData.stock || 0,
          isSoldOut: productData.isSoldOut || productData.stock === 0,
          availableSizes: productData.availableSizes || [],
          images: productData.images || ['https://via.placeholder.com/500x600?text=No+Image'],
          image: productData.images?.[0] || 'https://via.placeholder.com/500x600?text=No+Image',
          description: productData.description || '',
        };
        setProduct(processedProduct);
        setSelectedColor(processedProduct.color || '');
      } catch (err: any) {
        console.error('Error fetching product:', err);
        console.error('Error details:', {
          message: err.message,
          response: err.response?.data,
          status: err.response?.status,
        });
        setError(`Failed to load product: ${err.response?.data?.message || err.message}`);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      console.log('ProductDetail: Fetching product with ID:', id);
      fetchProduct();
    } else {
      console.log('ProductDetail: No ID provided');
    }
  }, [id]);


  // Fetch reviews and check eligibility
  useEffect(() => {
    if (!id) return;

    const fetchReviewsAndEligibility = async () => {
      try {
        // Fetch reviews
        const reviewResponse = await reviewAPI.getProductReviews(id);
        const reviewData = reviewResponse.data.data as ReviewData;
        setReviews(reviewData.reviews || []);
        setAverageRating(reviewData.averageRating || 5);
        setTotalReviews(reviewData.totalReviews || 0);

        // Check eligibility
        try {
          const eligibilityResponse = await reviewAPI.checkEligibility(id);
          const eligibilityData = eligibilityResponse.data.data || {};
          setCanReview(eligibilityData.canReview || false);
          setHasReviewed(eligibilityData.hasReviewed || false);
        } catch (err) {
          // User not logged in, can't review
          setCanReview(false);
          setHasReviewed(false);
        }
      } catch (err) {
        console.error('Error fetching reviews:', err);
        setReviews([]);
        setAverageRating(5);
        setTotalReviews(0);
      }
    };

    fetchReviewsAndEligibility();
  }, [id]);

  if (loading) {
    return (
      <div className="not-found">
        <p>Loading product...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="not-found">
        <p>{error || 'Product not found'}</p>
        <button onClick={() => navigate('/shop')} className="btn btn-primary">
          Back to Shop
        </button>
      </div>
    );
  }

  const relatedProducts = [] as Product[];

  const handleAddToCart = () => {
    addToCart(product, quantity, selectedSize, selectedColor);
    alert('Product added to cart!');
  };

  const handleSubmitReview = async () => {
    if (!reviewComment.trim() || reviewComment.length < 10) {
      alert('Please write a comment of at least 10 characters');
      return;
    }

    setSubmittingReview(true);
    try {
      await reviewAPI.addReview(id!, {
        rating: reviewRating,
        comment: reviewComment,
      });

      alert('Thank you for your review!');
      setReviewComment('');
      setReviewRating(5);

      // Refresh reviews
      const reviewResponse = await reviewAPI.getProductReviews(id!);
      const reviewData = reviewResponse.data.data as ReviewData;
      setReviews(reviewData.reviews || []);
      setAverageRating(reviewData.averageRating || 5);
      setTotalReviews(reviewData.totalReviews || 0);
      setHasReviewed(true);
    } catch (err: any) {
      console.error('Error submitting review:', err);
      alert(err.response?.data?.message || 'Error submitting review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  const isSizeAvailable = !product.availableSizes || product.availableSizes.length === 0 || product.availableSizes.includes(selectedSize);
  const canAddToCart = product.stock > 0 && isSizeAvailable;

  // Handle zoom on click
  const handleZoomClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).tagName === 'IMG') {
      e.preventDefault();
      // Cycle through zoom levels: 1 -> 2 -> 3 -> 1
      const newZoom = zoomLevel === 1 ? 1.5 : zoomLevel === 1.5 ? 3 : 1;
      setZoomLevel(newZoom);
      if (newZoom === 1) {
        setPanX(0);
        setPanY(0);
      }
    }
  };

  // Handle pan on mouse move when zoomed
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isPanning && imageRef.current && zoomLevel > 1) {
      const rect = imageRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      
      const maxPan = (zoomLevel - 1) * 50;
      setPanX(Math.max(-maxPan, Math.min(maxPan, (x - 0.5) * maxPan * 2)));
      setPanY(Math.max(-maxPan, Math.min(maxPan, (y - 0.5) * maxPan * 2)));
    }
  };

  const handleMouseDown = () => {
    if (zoomLevel > 1) {
      setIsPanning(true);
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  const handleDoubleClick = () => {
    setZoomLevel(1);
    setPanX(0);
    setPanY(0);
  };

  return (
    <div className="product-detail-page">
      <div className="container">
        {/* Breadcrumb */}
        <nav className="breadcrumb">
          <a href="/">Home</a> / <a href="/shop">Shop</a> / <span>{product.name}</span>
        </nav>

        {/* Product Details */}
        <div className="product-details">
          {/* Images */}
          <div className="product-images">
            <div
              className="main-image"
              ref={imageRef}
              onClick={handleZoomClick}
              onMouseMove={handleMouseMove}
              onMouseDown={handleMouseDown}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onDoubleClick={handleDoubleClick}
              style={{
                cursor: zoomLevel > 1 ? (isPanning ? 'grabbing' : 'grab') : 'pointer',
                overflow: 'hidden',
                position: 'relative',
              }}
            >
              <img
                src={product.images[activeImage]}
                alt={product.name}
                style={{
                  transform: `scale(${zoomLevel}) translate(${panX / zoomLevel}px, ${panY / zoomLevel}px)`,
                  transformOrigin: 'center',
                  transition: isPanning ? 'none' : 'transform 0.2s ease-out',
                }}
              />
              {product.discount > 0 && (
                <div className="discount-badge">-{product.discount}%</div>
              )}
            </div>
            <div className="thumbnail-images">
              {product.images.map((img, idx) => (
                <img
                  key={idx}
                  src={img}
                  alt={`${product.name} ${idx + 1}`}
                  className={activeImage === idx ? 'active' : ''}
                  onClick={() => setActiveImage(idx)}
                />
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="product-info">
            <div className="product-category">{product.category}</div>
            <h1>{product.name}</h1>

            {/* Rating */}
            <div className="rating-section">
              <span className="stars">{'⭐'.repeat(Math.floor(averageRating))}</span>
              <span className="rating-text">
                {averageRating} out of 5 ({totalReviews} reviews)
              </span>
            </div>

            {/* Price */}
            <div className="price-section">
              <span className="current-price">₹{product.price.toLocaleString('en-IN')}</span>
              <span className="original-price">
                ₹{product.originalPrice.toLocaleString('en-IN')}
              </span>
              <span className="discount-text">Save ₹{(product.originalPrice - product.price).toLocaleString('en-IN')}</span>
            </div>

            {/* Description */}
            <p className="description">{product.description}</p>

            {/* Details */}
            <div className="product-details-list">
              <p><strong>Material:</strong> {product.material}</p>
              <p><strong>Color:</strong> {product.color}</p>
              <p><strong>Stock:</strong> {product.stock > 0 ? ` ${product.stock} items available` : 'Out of stock'}</p>
            </div>

            {/* Size Selection */}
            <div className="selection-group">
              <label>Size</label>
              <div className="size-options">
                {sizes.map((size) => {
                  const isAvailable = !product.availableSizes || product.availableSizes.length === 0 || product.availableSizes.includes(size);
                  return (
                    <button
                      key={size}
                      className={`size-btn ${selectedSize === size ? 'active' : ''} ${!isAvailable ? 'unavailable' : ''}`}
                      onClick={() => isAvailable && setSelectedSize(size)}
                      disabled={!isAvailable}
                      title={!isAvailable ? 'This size is out of stock' : ''}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
              {!isSizeAvailable && (
                <div className="out-of-stock-message">
                  This size is out of stock
                </div>
              )}
            </div>

            {/* Quantity Selection */}
            <div className="selection-group">
              <label>Quantity</label>
              <div className="quantity-selector">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button>
                <input type="number" value={quantity} onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))} />
                <button onClick={() => setQuantity(quantity + 1)}>+</button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="action-buttons">
              <button
                className="btn btn-primary btn-lg"
                onClick={handleAddToCart}
                disabled={!canAddToCart}
              >
                {product.isSoldOut ? 'Out of Stock' : !isSizeAvailable ? 'Size Unavailable' : 'Add to Cart'}
              </button>
              <button className="btn btn-secondary btn-lg">❤️ Wishlist</button>
            </div>

            {/* Shipping & Returns */}
            <div className="shipping-info">
              <div className="info-item">
                <span>🚚</span>
                <div>
                  <strong>Free Shipping</strong>
                  <p>On orders above ₹500</p>
                </div>
              </div>
              <div className="info-item">
                <span>🔄</span>
                <div>
                  <strong>Easy Returns</strong>
                  <p>7-day return policy</p>
                </div>
              </div>
              <div className="info-item">
                <span>🔒</span>
                <div>
                  <strong>Secure Payment</strong>
                  <p>100% secure checkout</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="product-tabs">
          <div className="tab active">
            <h3>Product Details</h3>
            <p>{product.description}</p>
            <h4>Features</h4>
            <ul>
              <li>Premium quality fabric</li>
              <li>Comfortable fit</li>
              <li>Durable and long-lasting</li>
              <li>Easy to care for</li>
            </ul>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="reviews-section">
          <h2>Customer Reviews</h2>
          
          <div className="reviews-summary">
            <div className="rating-summary">
              <div className="average-rating">
                <span className="rating-display">
                  {averageRating} ★ | {totalReviews}
                </span>
              </div>
            </div>
          </div>

          {/* Add Review Form */}
          {canReview && !hasReviewed && (
            <div className="add-review-form">
              <h3>Add Your Review</h3>
              <div className="form-group">
                <label>Rating</label>
                <div className="rating-input">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      className={`star-btn ${reviewRating >= star ? 'active' : ''}`}
                      onClick={() => setReviewRating(star)}
                      title={`${star} star`}
                    >
                      ⭐
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label>Your Comment</label>
                <textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your experience with this product (minimum 10 characters)"
                  rows={5}
                  maxLength={1000}
                />
                <p className="char-count">{reviewComment.length}/1000</p>
              </div>
              <button
                className="btn btn-primary"
                onClick={handleSubmitReview}
                disabled={submittingReview}
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          )}

          {hasReviewed && (
            <div className="review-submitted-message">
              ✓ You have already reviewed this product
            </div>
          )}

          {!canReview && (
            <div className="review-not-eligible">
              <p>You can only review products you have purchased and received.</p>
            </div>
          )}

          {/* Reviews List */}
          {reviews.length > 0 ? (
            <div className="reviews-list">
              {reviews.map((review) => (
                <div key={review._id} className="review-item">
                  <div className="review-header">
                    <span className="reviewer-name">{review.userName}</span>
                    <span className="review-date">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="review-rating">
                    {'⭐'.repeat(review.rating)}{' '}
                    <span className="rating-value">({review.rating}/5)</span>
                  </div>
                  <p className="review-comment">{review.comment}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-reviews">
              <p>No reviews yet. Be the first to review this product!</p>
            </div>
          )}
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="related-products">
            <h2>Related Products</h2>
            <div className="products-grid">
              {relatedProducts.map((relProduct) => (
                <ProductCard key={relProduct.id} product={relProduct} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
