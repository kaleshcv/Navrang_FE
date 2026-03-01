import { useEffect, useState } from 'react';
import AdminSidebar from '../../components/AdminSidebar';
import AdminHeader from '../../components/AdminHeader';
import StatCard from '../../components/StatCard';
import { productAPI, orderAPI } from '../../utils/api';
import '../../styles/AdminDashboard.css';
import '../../styles/AdminDashboard.css';

interface DashboardStats {
  totalProducts: number;
  totalOrders: number;
  totalUsers: number;
  revenue: number;
  pendingOrders: number;
  lowStock: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    totalOrders: 0,
    totalUsers: 0,
    revenue: 0,
    pendingOrders: 0,
    lowStock: 0,
  });
  const [loading, setLoading] = useState(true);
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [productsRes, ordersRes] = await Promise.all([
        productAPI.getAll(),
        orderAPI.getAllOrders(),
      ]);

      const products = productsRes.data.products || [];
      const orders = ordersRes.data.orders || [];

      // Calculate stats
      const lowStockItems = products.filter((p: any) => p.stock < 10).length;
      const pendingOrders = orders.filter((o: any) => o.status === 'pending').length;
      const totalRevenue = orders.reduce((sum: number, order: any) => sum + (order.totalPrice || 0), 0);

      setStats({
        totalProducts: products.length,
        totalOrders: orders.length,
        totalUsers: Math.floor(orders.length / 2), // Approximate
        revenue: totalRevenue,
        pendingOrders,
        lowStock: lowStockItems,
      });

      setRecentOrders(orders.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <main className="admin-main">
        <AdminHeader
          title="Dashboard"
          description="Welcome to NAVRANG Admin Panel"
        />

        {loading ? (
          <div className="loading">Loading dashboard...</div>
        ) : (
          <>
            <section className="stats-grid">
              <StatCard
                icon="📊"
                label="Total Orders"
                value={stats.totalOrders}
                trend="+12% this month"
                color="blue"
              />
              <StatCard
                icon="₹"
                label="Total Revenue"
                value={`₹${stats.revenue.toLocaleString('en-IN')}`}
                trend="+8% growth"
                color="green"
              />
              <StatCard
                icon="🛍️"
                label="Total Products"
                value={stats.totalProducts}
                trend={`${stats.lowStock} low stock`}
                color="purple"
              />
              <StatCard
                icon="⏳"
                label="Pending Orders"
                value={stats.pendingOrders}
                trend="Needs attention"
                color="red"
              />
            </section>

            <section className="recent-orders">
              <h2>Recent Orders</h2>
              <div className="orders-table">
                <table>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order: any) => (
                      <tr key={order._id}>
                        <td className="order-id">
                          {order._id.toString().slice(-8).toUpperCase()}
                        </td>
                        <td>{order.shippingInfo?.fullName || 'N/A'}</td>
                        <td className="amount">₹{order.totalPrice?.toLocaleString('en-IN') || 0}</td>
                        <td>
                          <span className={`status-badge status-${order.status}`}>
                            {order.status || 'pending'}
                          </span>
                        </td>
                        <td>
                          {new Date(order.createdAt).toLocaleDateString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
