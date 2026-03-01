import { useEffect, useState } from 'react';
import AdminSidebar from '../../components/AdminSidebar';
import AdminHeader from '../../components/AdminHeader';
import { orderAPI } from '../../utils/api';
import '../../styles/AdminUsers.css';

interface User {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  address?: string;
  city?: string;
  country?: string;
  createdAt: string;
}

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<any>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      // Get users from orders (since we don't have a dedicated user endpoint yet)
      const ordersResponse = await orderAPI.getAllOrders();
      const orders = ordersResponse.data.orders || [];

      // Extract unique users from orders
      const uniqueUsers: { [key: string]: User } = {};
      orders.forEach((order: any) => {
        const userId = order.userId?._id || order.userId;
        if (!uniqueUsers[userId]) {
          uniqueUsers[userId] = {
            _id: userId,
            fullName: order.shippingInfo?.fullName || 'Unknown',
            email: order.shippingInfo?.email || '',
            phone: order.shippingInfo?.phone || '',
            address: order.shippingInfo?.address || '',
            city: order.shippingInfo?.city || '',
            country: order.shippingInfo?.country || '',
            createdAt: order.createdAt,
          };
        }
      });

      setUsers(Object.values(uniqueUsers));
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter((user) =>
    user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getUserOrders = async (userId: string) => {
    try {
      const response = await orderAPI.getUserOrders(userId);
      return response.data.orders || [];
    } catch (error) {
      console.error('Error fetching user orders:', error);
      return [];
    }
  };

  const handleViewDetails = async (user: User) => {
    const orders = await getUserOrders(user._id);
    setSelectedUser({
      ...user,
      orders,
      totalSpent: orders.reduce((sum: number, order: any) => sum + (order.totalPrice || 0), 0),
    });
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <main className="admin-main">
        <AdminHeader
          title="User Management"
          description="Manage customer accounts and information"
        />

        <div className="users-controls">
          <input
            type="text"
            placeholder="Search users by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <div className="user-stats">
            <span className="stat">Total Users: {users.length}</span>
          </div>
        </div>

        {loading ? (
          <div className="loading">Loading users...</div>
        ) : (
          <div className="users-container">
            <div className="users-list">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>City</th>
                    <th>Joined</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user._id}>
                      <td className="user-name">{user.fullName}</td>
                      <td className="user-email">{user.email}</td>
                      <td>{user.phone}</td>
                      <td>{user.city || '-'}</td>
                      <td>{new Date(user.createdAt).toLocaleDateString('en-IN')}</td>
                      <td>
                        <button
                          className="btn-view"
                          onClick={() => handleViewDetails(user)}
                        >
                          👁️ View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredUsers.length === 0 && (
                <div className="empty-state">No users found</div>
              )}
            </div>

            {selectedUser && (
              <div className="user-details">
                <div className="details-header">
                  <h2>User Profile</h2>
                  <button
                    className="btn-close"
                    onClick={() => setSelectedUser(null)}
                  >
                    ✕
                  </button>
                </div>

                <div className="details-content">
                  <div className="detail-section">
                    <h3>Personal Information</h3>
                    <div className="info-grid">
                      <p>
                        <strong>Name:</strong> {selectedUser.fullName}
                      </p>
                      <p>
                        <strong>Email:</strong> {selectedUser.email}
                      </p>
                      <p>
                        <strong>Phone:</strong> {selectedUser.phone}
                      </p>
                      <p>
                        <strong>Member Since:</strong>
                        {new Date(selectedUser.createdAt).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                  </div>

                  <div className="detail-section">
                    <h3>Address</h3>
                    <div className="info-grid">
                      <p>
                        <strong>Street:</strong> {selectedUser.address || '-'}
                      </p>
                      <p>
                        <strong>City:</strong> {selectedUser.city || '-'}
                      </p>
                      <p>
                        <strong>Country:</strong> {selectedUser.country || '-'}
                      </p>
                    </div>
                  </div>

                  <div className="detail-section">
                    <h3>Purchase History</h3>
                    <div className="purchase-stats">
                      <div className="stat-item">
                        <strong>Total Orders:</strong> {selectedUser.orders?.length || 0}
                      </div>
                      <div className="stat-item">
                        <strong>Total Spent:</strong> ₹
                        {selectedUser.totalSpent?.toLocaleString('en-IN') || 0}
                      </div>
                    </div>

                    {selectedUser.orders?.length > 0 && (
                      <div className="orders-history">
                        <h4>Orders:</h4>
                        {selectedUser.orders.map((order: any) => (
                          <div key={order._id} className="order-item">
                            <span className="order-id">
                              #{order._id.toString().slice(-8).toUpperCase()}
                            </span>
                            <span className="order-date">
                              {new Date(order.createdAt).toLocaleDateString('en-IN')}
                            </span>
                            <span className="order-amount">
                              ₹{order.totalPrice?.toLocaleString('en-IN') || 0}
                            </span>
                            <span className={`order-status status-${order.status}`}>
                              {order.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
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
