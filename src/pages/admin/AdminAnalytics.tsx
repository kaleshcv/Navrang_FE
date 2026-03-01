import { useEffect, useState } from 'react';
import AdminSidebar from '../../components/AdminSidebar';
import AdminHeader from '../../components/AdminHeader';
import { productAPI, orderAPI } from '../../utils/api';
import '../../styles/AdminAnalytics.css';

export default function AdminAnalytics() {
  const [analytics, setAnalytics] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    averageOrderValue: 0,
    topProducts: [] as any[],
    ordersByStatus: {} as any,
    monthlyRevenue: [] as any[],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const [, ordersRes] = await Promise.all([
        productAPI.getAll(),
        orderAPI.getAllOrders(),
      ]);

      const orders = ordersRes.data.orders || [];

      // Calculate metrics
      const totalRevenue = orders.reduce((sum: number, o: any) => sum + (o.totalPrice || 0), 0);
      const averageOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;

      // Orders by status
      const ordersByStatus = {
        pending: orders.filter((o: any) => o.status === 'pending').length,
        confirmed: orders.filter((o: any) => o.status === 'confirmed').length,
        shipped: orders.filter((o: any) => o.status === 'shipped').length,
        delivered: orders.filter((o: any) => o.status === 'delivered').length,
        cancelled: orders.filter((o: any) => o.status === 'cancelled').length,
      };

      // Top products by frequency in orders
      const productFreq: any = {};
      orders.forEach((order: any) => {
        order.items?.forEach((item: any) => {
          productFreq[item.name] = (productFreq[item.name] || 0) + item.quantity;
        });
      });

      const topProducts = Object.entries(productFreq)
        .map(([name, qty]) => ({ name, quantity: qty }))
        .sort((a, b) => (b.quantity as number) - (a.quantity as number))
        .slice(0, 5);

      // Monthly revenue
      const monthlyData: any = {};
      orders.forEach((order: any) => {
        const month = new Date(order.createdAt).toLocaleDateString('en-IN', {
          month: 'short',
          year: 'numeric',
        });
        monthlyData[month] = (monthlyData[month] || 0) + (order.totalPrice || 0);
      });

      const monthlyRevenue = Object.entries(monthlyData).map(([month, revenue]) => ({
        month,
        revenue,
      }));

      setAnalytics({
        totalRevenue,
        totalOrders: orders.length,
        averageOrderValue,
        topProducts,
        ordersByStatus,
        monthlyRevenue,
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <main className="admin-main">
        <AdminHeader
          title="Analytics & Reports"
          description="Business performance insights"
        />

        {loading ? (
          <div className="loading">Loading analytics...</div>
        ) : (
          <>
            <section className="analytics-grid">
              <div className="metric-card">
                <h3>💰 Total Revenue</h3>
                <p className="metric-value">
                  ₹{analytics.totalRevenue.toLocaleString('en-IN')}
                </p>
                <p className="metric-label">All time sales</p>
              </div>

              <div className="metric-card">
                <h3>📦 Total Orders</h3>
                <p className="metric-value">{analytics.totalOrders}</p>
                <p className="metric-label">Completed transactions</p>
              </div>

              <div className="metric-card">
                <h3>📊 Average Order Value</h3>
                <p className="metric-value">
                  ₹{Math.round(analytics.averageOrderValue).toLocaleString('en-IN')}
                </p>
                <p className="metric-label">Per transaction</p>
              </div>

              <div className="metric-card">
                <h3>⏳ Pending Orders</h3>
                <p className="metric-value">{analytics.ordersByStatus.pending}</p>
                <p className="metric-label">Awaiting shipment</p>
              </div>
            </section>

            <div className="analytics-row">
              <section className="analytics-section">
                <h2>Order Status Distribution</h2>
                <div className="status-chart">
                  {Object.entries(analytics.ordersByStatus).map(([status, count]) => (
                    <div key={status} className="status-bar">
                      <div className="status-label">{status}</div>
                      <div className="bar-container">
                        <div
                          className={`bar bar-${status}`}
                          style={{
                            width: `${(count as number) > 0 ? ((count as number) / analytics.totalOrders) * 100 : 5}%`,
                          }}
                        ></div>
                      </div>
                      <div className="status-count">{count as number}</div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="analytics-section">
                <h2>Top Products</h2>
                <div className="top-products">
                  {analytics.topProducts.length > 0 ? (
                    <table>
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>Quantity Sold</th>
                        </tr>
                      </thead>
                      <tbody>
                        {analytics.topProducts.map((product, idx) => (
                          <tr key={idx}>
                            <td>{product.name}</td>
                            <td className="quantity">{product.quantity}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="empty-state">No sales data yet</p>
                  )}
                </div>
              </section>
            </div>

            {analytics.monthlyRevenue.length > 0 && (
              <section className="analytics-section monthly">
                <h2>Monthly Revenue Trend</h2>
                <div className="monthly-chart">
                  {analytics.monthlyRevenue.map((data, idx) => {
                    const maxRevenue = Math.max(
                      ...analytics.monthlyRevenue.map((m) => m.revenue as number)
                    );
                    const heightPercent = (((data.revenue as number) / maxRevenue) * 100).toFixed(1);

                    return (
                      <div key={idx} className="month-bar">
                        <div
                          className="bar"
                          style={{ height: `${heightPercent}%` }}
                          title={`₹${(data.revenue as number).toLocaleString('en-IN')}`}
                        ></div>
                        <div className="month-label">{data.month}</div>
                        <div className="month-value">
                          ₹{((data.revenue as number) / 1000).toFixed(0)}K
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
