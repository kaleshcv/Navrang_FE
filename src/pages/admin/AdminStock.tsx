import { useEffect, useState } from 'react';
import AdminSidebar from '../../components/AdminSidebar';
import AdminHeader from '../../components/AdminHeader';
import { productAPI } from '../../utils/api';
import '../../styles/AdminStock.css';

interface Product {
  _id: string;
  name: string;
  category: string;
  stock: number;
  price: number;
}

export default function AdminStock() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('stock-asc');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editStock, setEditStock] = useState(0);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await productAPI.getAll();
      setProducts(response.data.products || []);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditStock = (product: Product) => {
    setEditingId(product._id);
    setEditStock(product.stock);
  };

  const handleSaveStock = async (productId: string) => {
    try {
      await productAPI.update(productId, { stock: editStock });
      await fetchProducts();
      setEditingId(null);
    } catch (error) {
      console.error('Error updating stock:', error);
      alert('Error updating stock');
    }
  };

  const filteredAndSorted = products
    .filter((p) => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'stock-asc') return a.stock - b.stock;
      if (sortBy === 'stock-desc') return b.stock - a.stock;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return 0;
    });

  const lowStockCount = products.filter((p) => p.stock < 10).length;
  const outOfStockCount = products.filter((p) => p.stock === 0).length;
  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <main className="admin-main">
        <AdminHeader
          title="Stock Management"
          description="Monitor and update product inventory"
        />

        <div className="stock-overview">
          <div className="overview-card">
            <h3>📦 Total Stock</h3>
            <p className="overview-value">{totalStock}</p>
          </div>
          <div className="overview-card warning">
            <h3>⚠️ Low Stock</h3>
            <p className="overview-value">{lowStockCount}</p>
          </div>
          <div className="overview-card danger">
            <h3>❌ Out of Stock</h3>
            <p className="overview-value">{outOfStockCount}</p>
          </div>
        </div>

        <div className="stock-controls">
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="sort-select">
            <option value="stock-asc">Stock: Low to High</option>
            <option value="stock-desc">Stock: High to Low</option>
            <option value="name">Product Name</option>
          </select>
        </div>

        {loading ? (
          <div className="loading">Loading stock data...</div>
        ) : (
          <div className="stock-table">
            <table>
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Current Stock</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredAndSorted.map((product) => (
                  <tr key={product._id} className={`stock-row ${product.stock < 10 ? 'low-stock' : ''}`}>
                    <td className="product-name">{product.name}</td>
                    <td>{product.category}</td>
                    <td className="price">₹{product.price.toLocaleString('en-IN')}</td>
                    <td className="stock-cell">
                      {editingId === product._id ? (
                        <div className="stock-edit">
                          <input
                            type="number"
                            value={editStock}
                            onChange={(e) => setEditStock(Number(e.target.value))}
                            min="0"
                            className="stock-input"
                          />
                          <button
                            className="btn-save"
                            onClick={() => handleSaveStock(product._id)}
                          >
                            ✓
                          </button>
                          <button
                            className="btn-cancel"
                            onClick={() => setEditingId(null)}
                          >
                            ✕
                          </button>
                        </div>
                      ) : (
                        <span className="stock-value">{product.stock}</span>
                      )}
                    </td>
                    <td>
                      {product.stock === 0 ? (
                        <span className="status-badge status-out">Out of Stock</span>
                      ) : product.stock < 10 ? (
                        <span className="status-badge status-low">Low Stock</span>
                      ) : (
                        <span className="status-badge status-ok">In Stock</span>
                      )}
                    </td>
                    <td>
                      {editingId !== product._id && (
                        <button
                          className="btn-edit-stock"
                          onClick={() => handleEditStock(product)}
                        >
                          ✏️ Edit
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredAndSorted.length === 0 && (
              <div className="empty-state">No products found</div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
