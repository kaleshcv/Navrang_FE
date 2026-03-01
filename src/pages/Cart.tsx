import React from 'react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';
import './Cart.css';

export const Cart: React.FC = () => {
  const { items, removeFromCart, updateQuantity, clearCart, getTotalPrice } = useCartStore();
  const totalPrice = getTotalPrice();

  if (items.length === 0) {
    return (
      <div className="cart-page">
        <div className="container">
          <div className="empty-cart">
            <div className="empty-cart-icon">🛒</div>
            <h2>Your Cart is Empty</h2>
            <p>Start shopping to add items to your cart</p>
            <Link to="/shop" className="btn btn-primary">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <h1>Shopping Cart</h1>

        <div className="cart-content">
          {/* Cart Items */}
          <div className="cart-items">
            <table className="cart-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Total</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="product-cell">
                      <img src={item.product.image} alt={item.product.name} />
                      <div>
                        <h4>{item.product.name}</h4>
                        <p>Size: {item.size} | Color: {item.color}</p>
                      </div>
                    </td>
                    <td className="price-cell">
                      ₹{item.product.price.toLocaleString('en-IN')}
                    </td>
                    <td className="quantity-cell">
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) =>
                          updateQuantity(item.id, Math.max(1, Number(e.target.value)))
                        }
                      />
                    </td>
                    <td className="total-cell">
                      ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                    </td>
                    <td className="action-cell">
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="remove-btn"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Cart Summary */}
          <div className="cart-summary">
            <div className="summary-card">
              <h3>Order Summary</h3>

              <div className="summary-row">
                <span>Subtotal ({items.length} items)</span>
                <span>₹{totalPrice.toLocaleString('en-IN')}</span>
              </div>

              <div className="summary-row">
                <span>Shipping</span>
                <span className="shipping-fee">
                  {totalPrice >= 500 ? (
                    <strong className="free">FREE</strong>
                  ) : (
                    <>₹99 (Add ₹{(500 - totalPrice).toLocaleString('en-IN')} more for free shipping)</>
                  )}
                </span>
              </div>

              <div className="summary-row">
                <span>Tax (approx.)</span>
                <span>₹{Math.round(totalPrice * 0.05).toLocaleString('en-IN')}</span>
              </div>

              <div className="summary-divider"></div>

              <div className="summary-row total">
                <span>Total</span>
                <span>
                  ₹
                  {(
                    totalPrice +
                    (totalPrice >= 500 ? 0 : 99) +
                    Math.round(totalPrice * 0.05)
                  ).toLocaleString('en-IN')}
                </span>
              </div>

              <Link to="/checkout" className="btn btn-primary btn-block">
                Proceed to Checkout
              </Link>

              <Link to="/shop" className="btn btn-secondary btn-block">
                Continue Shopping
              </Link>

              <button
                onClick={clearCart}
                className="btn btn-outline btn-block"
              >
                Clear Cart
              </button>
            </div>

            {/* Coupon */}
            <div className="coupon-card">
              <h4>Apply Coupon</h4>
              <input type="text" placeholder="Enter coupon code" />
              <button className="btn btn-primary btn-block">Apply</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
