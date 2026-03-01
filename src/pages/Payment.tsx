import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';
import { useAuth } from '../store/authStore';
import { paymentAPI } from '../utils/api';
import type { PaymentInfo } from '../types';
import './Payment.css';

declare global {
  interface Window {
    Cashfree?: any;
  }
}

export const Payment: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { clearCart } = useCartStore();
  const { user } = useAuth();
  const total = searchParams.get('total') || '0';

  const [paymentMethod, setPaymentMethod] = useState('cashfree');
  const [cardInfo, setCardInfo] = useState<PaymentInfo>({
    cardholderName: user?.fullName || '',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderId] = useState(`ORD-${Date.now()}`);
  const [error, setError] = useState('');

  // Load Cashfree script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
    document.body.appendChild(script);
  }, []);

  const handleCardChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    let formattedValue = value;
    if (name === 'cardNumber') {
      formattedValue = value.replace(/\s+/g, '').replace(/(.{4})/g, '$1 ').trim();
    }
    
    if (name === 'expiryDate') {
      formattedValue = value.replace(/\D/g, '');
      if (formattedValue.length >= 2) {
        formattedValue = formattedValue.slice(0, 2) + '/' + formattedValue.slice(2, 4);
      }
    }

    setCardInfo({ ...cardInfo, [name]: formattedValue });
  };

  const initiatePayment = async () => {
    if (!user) {
      setError('Please log in to proceed with payment');
      return;
    }

    setIsProcessing(true);
    setError('');

    try {
      // Call backend to initiate payment
      const response = await paymentAPI.initiatePayment({
        orderId,
        amount: total,
        customerEmail: user.email,
        customerPhone: user.phone,
        customerName: user.fullName,
      });

      if (response.data.success) {
        const { payment_url } = response.data.data;
        
        // Redirect to Cashfree payment page
        if (payment_url) {
          window.location.href = payment_url;
        } else {
          setError('Failed to get payment URL');
          setIsProcessing(false);
        }
      } else {
        setError(response.data.message || 'Failed to initiate payment');
        setIsProcessing(false);
      }
    } catch (err: any) {
      setError(err.message || 'Payment initiation failed');
      setIsProcessing(false);
    }
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (paymentMethod === 'cashfree') {
      await initiatePayment();
    } else if (paymentMethod === 'card') {
      if (!cardInfo.cardholderName || !cardInfo.cardNumber || !cardInfo.expiryDate || !cardInfo.cvv) {
        setError('Please fill in all card details');
        return;
      }
      // Mock card payment for demo
      setIsProcessing(true);
      setTimeout(() => {
        setIsProcessing(false);
        setOrderComplete(true);
        clearCart();
      }, 2000);
    }
  };

  if (orderComplete) {
    return (
      <div className="payment-page">
        <div className="container">
          <div className="order-success">
            <div className="success-icon">✓</div>
            <h1>Payment Successful!</h1>
            <p className="success-message">Thank you for your purchase.</p>
            
            <div className="order-info">
              <div className="info-item">
                <span className="info-label">Order ID</span>
                <span className="info-value">{orderId}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Total Amount Paid</span>
                <span className="info-value">₹{parseInt(total).toLocaleString('en-IN')}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Payment Status</span>
                <span className="info-value success">Confirmed</span>
              </div>
            </div>

            <div className="order-message">
              <p>An order confirmation email has been sent to your registered email address.</p>
              <p>You can track your order using the order ID above.</p>
            </div>

            <div className="success-actions">
              <button onClick={() => navigate('/shop')} className="btn btn-primary">
                Continue Shopping
              </button>
              <button onClick={() => navigate('/')} className="btn btn-secondary">
                Back to Home
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-page">
      <div className="container">
        <h1>Complete Payment</h1>

        <div className="payment-content">
          {/* Payment Form */}
          <div className="payment-form-section">
            {error && (
              <div className="error-alert">
                <span>{error}</span>
                <button onClick={() => setError('')} className="close-btn">×</button>
              </div>
            )}

            <form onSubmit={handleSubmitPayment}>
              <div className="payment-methods">
                <h3>Select Payment Method</h3>
                <div className="method-options">
                  <label className="method-option">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cashfree"
                      checked={paymentMethod === 'cashfree'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    />
                    <span>💳 Cashfree Payment Gateway</span>
                  </label>
                  <label className="method-option">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="card"
                      checked={paymentMethod === 'card'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    />
                    <span>💳 Credit/Debit Card (Demo)</span>
                  </label>
                </div>
              </div>

              {paymentMethod === 'cashfree' && (
                <div className="payment-details">
                  <h3>Cashfree Payment</h3>
                  <div className="info-box">
                    <p>You will be redirected to Cashfree's secure payment gateway.</p>
                    <p><strong>Supported Payment Methods:</strong></p>
                    <ul>
                      <li>Credit & Debit Cards (Visa, Mastercard, Amex)</li>
                      <li>UPI (Google Pay, PhonePe, PayTM)</li>
                      <li>Net Banking</li>
                      <li>Wallets & EMI Options</li>
                    </ul>
                  </div>
                </div>
              )}

              {/* Card Payment Form */}
              {paymentMethod === 'card' && (
                <div className="payment-details">
                  <h3>Card Details (Demo Mode)</h3>
                  
                  <div className="form-group">
                    <label>Cardholder Name *</label>
                    <input
                      type="text"
                      name="cardholderName"
                      value={cardInfo.cardholderName}
                      onChange={handleCardChange}
                      placeholder="John Doe"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Card Number *</label>
                    <input
                      type="text"
                      name="cardNumber"
                      value={cardInfo.cardNumber}
                      onChange={handleCardChange}
                      placeholder="1234 5678 9012 3456"
                      maxLength={19}
                      required
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Expiry Date *</label>
                      <input
                        type="text"
                        name="expiryDate"
                        value={cardInfo.expiryDate}
                        onChange={handleCardChange}
                        placeholder="MM/YY"
                        maxLength={5}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>CVV *</label>
                      <input
                        type="text"
                        name="cvv"
                        value={cardInfo.cvv}
                        onChange={handleCardChange}
                        placeholder="123"
                        maxLength={4}
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isProcessing}
                className="btn btn-primary btn-lg btn-block"
              >
                {isProcessing ? 'Processing Payment...' : `Pay ₹${parseInt(total).toLocaleString('en-IN')}`}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="order-summary-section">
            <div className="summary-card">
              <h3>Order Summary</h3>
              
              <div className="order-total">
                <p className="total-amount">₹{parseInt(total).toLocaleString('en-IN')}</p>
                <p className="total-text">Total Amount to Pay</p>
              </div>

              <div className="payment-info">
                <div className="info-row">
                  <span>Payment Method</span>
                  <span className="info-value">
                    {paymentMethod === 'cashfree' && 'Cashfree'}
                    {paymentMethod === 'card' && 'Credit/Debit Card'}
                  </span>
                </div>
              </div>

              <div className="security-info">
                <p>🔒 Your payment information is secure and encrypted.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payment;
