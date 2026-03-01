import { useEffect, useState } from 'react';
import AdminSidebar from '../../components/AdminSidebar';
import AdminHeader from '../../components/AdminHeader';
import { orderAPI } from '../../utils/api';
import '../../styles/AdminOrders.css';

interface Order {
  _id: string;
  userId: string;
  items: any[];
  shippingInfo: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    country: string;
  };
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: string;
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await orderAPI.getAllOrders();
      setOrders(response.data.orders || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      await orderAPI.updateStatus(orderId, newStatus);
      await fetchOrders();
      if (selectedOrder?._id === orderId) {
        const updatedOrder = orders.find((o) => o._id === orderId);
        if (updatedOrder) setSelectedOrder(updatedOrder);
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Error updating order status');
    }
  };

  const filteredOrders = filterStatus
    ? orders.filter((order) => order.status === filterStatus)
    : orders;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#FF6B6B';
      case 'confirmed':
        return '#4E7BFF';
      case 'shipped':
        return '#FFB547';
      case 'delivered':
        return '#51CF66';
      case 'cancelled':
        return '#868E96';
      default:
        return '#495057';
    }
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <main className="admin-main">
        <AdminHeader
          title="Order Management"
          description="Track and manage customer orders"
        />

        <div className="orders-controls">
          <div className="status-filter">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="filter-select"
            >
              <option value="">All Orders</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div className="order-stats">
            <span className="stat">Total: {orders.length}</span>
            <span className="stat">Pending: {orders.filter((o) => o.status === 'pending').length}</span>
          </div>
        </div>

        {loading ? (
          <div className="loading">Loading orders...</div>
        ) : (
          <div className="orders-container">
            <div className="orders-list">
              <table>
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order._id} className={`order-row status-${order.status}`}>
                      <td className="order-id">
                        {order._id.toString().slice(-8).toUpperCase()}
                      </td>
                      <td className="customer">{order.shippingInfo?.fullName || 'N/A'}</td>
                      <td className="amount">₹{order.totalPrice?.toLocaleString('en-IN') || 0}</td>
                      <td>
                        <span
                          className="status-badge"
                          style={{ backgroundColor: getStatusColor(order.status) }}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td>{new Date(order.createdAt).toLocaleDateString('en-IN')}</td>
                      <td>
                        <button
                          className="btn-view"
                          onClick={() => setSelectedOrder(order)}
                        >
                          👁️ View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredOrders.length === 0 && (
                <div className="empty-state">No orders found</div>
              )}
            </div>

            {selectedOrder && (
              <div className="order-details">
                <div className="details-header">
                  <h2>Order Details</h2>
                  <button
                    className="btn-close"
                    onClick={() => setSelectedOrder(null)}
                  >
                    ✕
                  </button>
                </div>

                <div className="details-content">
                  <div className="detail-section">
                    <h3>Order Information</h3>
                    <div className="info-grid">
                      <p>
                        <strong>Order ID:</strong> {selectedOrder._id}
                      </p>
                      <p>
                        <strong>Date:</strong>
                        {new Date(selectedOrder.createdAt).toLocaleString('en-IN')}
                      </p>
                      <p>
                        <strong>Total Amount:</strong> ₹
                        {selectedOrder.totalPrice?.toLocaleString('en-IN') || 0}
                      </p>
                      <p>
                        <strong>Items:</strong> {selectedOrder.items?.length || 0}
                      </p>
                    </div>
                  </div>

                  <div className="detail-section">
                    <h3>Customer Information</h3>
                    <div className="info-grid">
                      <p>
                        <strong>Name:</strong> {selectedOrder.shippingInfo?.fullName}
                      </p>
                      <p>
                        <strong>Email:</strong> {selectedOrder.shippingInfo?.email}
                      </p>
                      <p>
                        <strong>Phone:</strong> {selectedOrder.shippingInfo?.phone}
                      </p>
                      <p>
                        <strong>Address:</strong> {selectedOrder.shippingInfo?.address}
                      </p>
                      <p>
                        <strong>City:</strong> {selectedOrder.shippingInfo?.city},
                        {selectedOrder.shippingInfo?.state}
                      </p>
                    </div>
                  </div>

                  <div className="detail-section">
                    <h3>Order Items</h3>
                    <div className="items-list">
                      {selectedOrder.items?.map((item: any, idx) => (
                        <div key={idx} className="item">
                          <p className="item-name">{item.name}</p>
                          <p className="item-info">
                            Qty: {item.quantity} × ₹{item.price?.toLocaleString('en-IN') || 0}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="detail-section">
                    <h3>Order Status</h3>
                    <div className="status-controls">
                      <select
                        value={selectedOrder.status}
                        onChange={(e) =>
                          handleStatusChange(selectedOrder._id, e.target.value)
                        }
                        className="status-select"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <span
                        className="current-status"
                        style={{
                          backgroundColor: getStatusColor(selectedOrder.status),
                        }}
                      >
                        {selectedOrder.status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
