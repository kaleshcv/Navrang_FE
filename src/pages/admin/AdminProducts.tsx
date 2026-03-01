import { useEffect, useState } from 'react';
import AdminSidebar from '../../components/AdminSidebar';
import AdminHeader from '../../components/AdminHeader';
import { productAPI } from '../../utils/api';
import { categories as allCategories } from '../../data/products';
import '../../styles/AdminProducts.css';

interface Product {
  _id?: string;
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  category: string;
  material: string;
  color: string;
  discount: number;
  stock: number;
  bestSeller: boolean;
  sales: boolean;
  newArrival: boolean;
  availableSizes: string[];
  images: string[];
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [categories, setCategories] = useState<any[]>([]);
  const [filesToUpload, setFilesToUpload] = useState<Map<number, File>>(new Map());
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);

  const [formData, setFormData] = useState<Product>({
    name: '',
    description: '',
    price: 0,
    originalPrice: 0,
    category: '',
    material: 'Cotton',
    color: '',
    discount: 0,
    stock: 0,
    bestSeller: false,
    sales: false,
    newArrival: false,
    availableSizes: [],
    images: [''],
  });
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    // Set categories from the imported allCategories
    setCategories(allCategories);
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

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !filterCategory || product.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const updatedData = {
      ...formData,
      [name]: name === 'images' ? value.split(',').map((img) => img.trim()) : value,
    };

    // Auto-calculate discount percentage if price or originalPrice changes
    if (name === 'price' || name === 'originalPrice') {
      const price = name === 'price' ? parseFloat(value) : parseFloat(formData.price.toString());
      const originalPrice = name === 'originalPrice' ? parseFloat(value) : parseFloat(formData.originalPrice.toString());
      
      if (price > 0 && originalPrice > 0 && originalPrice > price) {
        const discount = Math.round(((originalPrice - price) / originalPrice) * 100);
        updatedData.discount = discount;
      }
    }

    setFormData(updatedData);
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  const handleSizeChange = (size: string) => {
    setFormData((prev) => ({
      ...prev,
      availableSizes: prev.availableSizes.includes(size)
        ? prev.availableSizes.filter((s) => s !== size)
        : [...prev.availableSizes, size],
    }));
  };

  const handleImageChange = (index: number, value: string) => {
    const newImages = [...formData.images];
    newImages[index] = value;
    setFormData((prev) => ({
      ...prev,
      images: newImages.filter((img) => img.trim()),
    }));
  };

  const handleAddImage = () => {
    setFormData((prev) => ({
      ...prev,
      images: [...prev.images, ''],
    }));
  };

  const handleFileUpload = (index: number, file: File) => {
    if (!file) return;

    console.log(`handleFileUpload: File selected at index ${index}:`, file.name, file.size, file.type);

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    // Store file for upload
    const newFilesToUpload = new Map(filesToUpload);
    newFilesToUpload.set(index, file);
    setFilesToUpload(newFilesToUpload);
    console.log(`handleFileUpload: Files in state now:`, newFilesToUpload.size);

    // Create data URL for preview
    const reader = new FileReader();
    reader.onload = (e) => {
      const imageData = e.target?.result as string;
      const newImages = [...formData.images];
      newImages[index] = imageData;
      setFormData((prev) => ({
        ...prev,
        images: newImages,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.name || !formData.price || !formData.originalPrice || !formData.category || !formData.stock) {
      alert('Please fill in all required fields: Name, Price, Original Price, Category, Stock');
      return;
    }

    if (formData.images.length === 0 || !formData.images[0]) {
      alert('Please add at least one product image');
      return;
    }

    try {
      setUploading(true);
      let finalImages = [...formData.images];

      // Collect files that were selected
      const filesArray = Array.from(filesToUpload.values());
      console.log('Files to upload:', filesArray.length);

      if (filesArray.length > 0) {
        console.log('Uploading files...');
        const uploadResponse = await productAPI.uploadImages(filesArray);
        console.log('Upload response:', uploadResponse.data);
        const uploadedUrls = uploadResponse.data.images || [];
        
        // Replace base64 data URLs with uploaded URLs
        const fileIndices = Array.from(filesToUpload.keys()).sort((a, b) => a - b);
        uploadedUrls.forEach((url: string, i: number) => {
          if (fileIndices[i] !== undefined) {
            finalImages[fileIndices[i]] = url;
          }
        });
      }

      // Filter out empty images and data URLs, keep only valid URLs
      const validImages = finalImages
        .filter(img => img.trim())
        .filter(img => !img.startsWith('data:'));
      
      console.log('Valid images to save:', validImages);

      if (validImages.length === 0) {
        alert('Please provide at least one image URL or upload an image file');
        setUploading(false);
        return;
      }

      const dataToSend = {
        ...formData,
        images: validImages,
      };

      if (editingId) {
        await productAPI.update(editingId, dataToSend);
      } else {
        await productAPI.create(dataToSend);
      }
      await fetchProducts();
      resetForm();
      setFilesToUpload(new Map());
      alert('Product saved successfully!');
    } catch (error: any) {
      console.error('Error saving product:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Error saving product';
      alert(`Error: ${errorMessage}`);
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingId(product._id || null);
    setFormData(product);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await productAPI.delete(id);
        await fetchProducts();
      } catch (error) {
        console.error('Error deleting product:', error);
        alert('Error deleting product');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: 0,
      originalPrice: 0,
      category: '',
      material: 'Cotton',
      color: '',
      discount: 0,
      stock: 0,
      bestSeller: false,
      sales: false,
      newArrival: false,
      availableSizes: [],
      images: [''],
    });
    setFilesToUpload(new Map());
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <main className="admin-main">
        <AdminHeader
          title="Product Management"
          description="Manage your product inventory"
        />

        <div className="products-controls">
          <div className="search-filter">
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="filter-select"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <button
            className="btn-primary"
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
          >
            + Add Product
          </button>
        </div>

        {showForm && (
          <div className="product-form-container">
            <div className="form-overlay" onClick={resetForm}></div>
            <form className="product-form" onSubmit={handleSubmit}>
              <h2>{editingId ? 'Edit Product' : 'New Product'}</h2>

              <div className="form-row">
                <div className="form-group">
                  <label>Product Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Category *</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.filter(cat => cat.id !== 'all' && cat.id !== 'under-300').map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Description *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={3}
                  required
                ></textarea>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Price (₹) *</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Original Price (₹) *</label>
                  <input
                    type="number"
                    name="originalPrice"
                    value={formData.originalPrice}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Discount (%) - Auto Calculated</label>
                  <input
                    type="number"
                    name="discount"
                    value={formData.discount}
                    readOnly
                    disabled
                    max="100"
                  />
                  <small>Calculated automatically from price and original price</small>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Material</label>
                  <select name="material" value={formData.material} onChange={handleInputChange}>
                    <option>Cotton</option>
                    <option>Silk</option>
                    <option>Rayon</option>
                    <option>Wool</option>
                    <option>Linen</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Color</label>
                  <div className="color-picker-container">
                    <div className="color-swatches">
                      {[
                        { name: 'Black', hex: '#000000' },
                        { name: 'White', hex: '#FFFFFF' },
                        { name: 'Red', hex: '#FF0000' },
                        { name: 'Blue', hex: '#0000FF' },
                        { name: 'Green', hex: '#00AA00' },
                        { name: 'Yellow', hex: '#FFFF00' },
                        { name: 'Pink', hex: '#FFC0CB' },
                        { name: 'Purple', hex: '#800080' },
                        { name: 'Orange', hex: '#FFA500' },
                        { name: 'Brown', hex: '#8B4513' },
                        { name: 'Gray', hex: '#808080' },
                        { name: 'Navy', hex: '#000080' },
                        { name: 'Cream', hex: '#FFFDD0' },
                        { name: 'Maroon', hex: '#800000' },
                        { name: 'Gold', hex: '#FFD700' },
                        { name: 'Silver', hex: '#C0C0C0' },
                        { name: 'Teal', hex: '#008080' },
                        { name: 'Peach', hex: '#FFDAB9' },
                      ].map((color) => (
                        <button
                          key={color.hex}
                          type="button"
                          className={`color-swatch ${formData.color === color.name ? 'active' : ''}`}
                          style={{ backgroundColor: color.hex }}
                          onClick={() => setFormData((prev) => ({ ...prev, color: color.name }))}
                          title={color.name}
                        />
                      ))}
                    </div>
                    <div className="color-picker-input-group">
                      <input
                        type="color"
                        value={
                          formData.color && ![
                            'Black', 'White', 'Red', 'Blue', 'Green', 'Yellow',
                            'Pink', 'Purple', 'Orange', 'Brown', 'Gray', 'Navy',
                            'Cream', 'Maroon', 'Gold', 'Silver', 'Teal', 'Peach',
                          ].includes(formData.color)
                            ? formData.color
                            : '#000000'
                        }
                        onChange={(e) => setFormData((prev) => ({ ...prev, color: e.target.value }))}
                        className="color-picker-input"
                      />
                      <span className="color-value">{formData.color || 'Select a color'}</span>
                    </div>
                  </div>
                </div>
                <div className="form-group">
                  <label>Stock *</label>
                  <input
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="form-row checkbox-row">
                <div className="form-group checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="bestSeller"
                      checked={formData.bestSeller}
                      onChange={handleCheckboxChange}
                    />
                    <span>Best Seller</span>
                  </label>
                </div>
                <div className="form-group checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="sales"
                      checked={formData.sales}
                      onChange={handleCheckboxChange}
                    />
                    <span>Sales</span>
                  </label>
                </div>
                <div className="form-group checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="newArrival"
                      checked={formData.newArrival}
                      onChange={handleCheckboxChange}
                    />
                    <span>New Arrival</span>
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label>Available Sizes</label>
                <div className="sizes-checkbox-grid">
                  {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((size) => (
                    <label key={size} className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={formData.availableSizes.includes(size)}
                        onChange={() => handleSizeChange(size)}
                      />
                      <span>{size}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Product Images</label>
                <div className="images-input-group">
                  {formData.images.map((image, index) => (
                    <div key={index} className="image-input-wrapper">
                      <div className="image-input-tabs">
                        <label className="image-input-tab">
                          <input
                            type="url"
                            value={image.startsWith('data:') ? '' : image}
                            onChange={(e) => handleImageChange(index, e.target.value)}
                            placeholder="Paste image URL..."
                            className="image-url-input"
                          />
                          <span className="tab-label">URL</span>
                        </label>
                        <label className="image-input-tab file-upload">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleFileUpload(index, file);
                            }}
                            className="image-file-input"
                          />
                          <span className="tab-label">Upload File</span>
                        </label>
                      </div>
                      {image && (
                        <div className="image-preview">
                          <img src={image} alt={`Preview ${index + 1}`} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <button type="button" className="btn-secondary" onClick={handleAddImage}>
                  + Add Another Image
                </button>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-primary" disabled={uploading}>
                  {uploading ? 'Uploading...' : editingId ? 'Update Product' : 'Create Product'}
                </button>
                <button type="button" className="btn-secondary" onClick={resetForm} disabled={uploading}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="loading">Loading products...</div>
        ) : (
          <div className="products-table">
            <table>
              <thead>
                <tr>
                  <th>Product ID</th>
                  <th>Product Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Discount</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product._id}>
                    <td className="product-id" title={product._id}>
                      <code>{product._id?.slice(0, 12)}...</code>
                    </td>
                    <td className="product-name">{product.name}</td>
                    <td>{product.category}</td>
                    <td className="price">₹{product.price.toLocaleString('en-IN')}</td>
                    <td>
                      <span className={`stock-badge ${product.stock < 10 ? 'low' : ''}`}>
                        {product.stock}
                      </span>
                    </td>
                    <td>{product.discount}%</td>
                    <td className="actions">
                      <button
                        className="btn-view"
                        onClick={() => setViewingProduct(product)}
                        title="View Details"
                      >
                        👁️
                      </button>
                      <button
                        className="btn-edit"
                        onClick={() => handleEdit(product)}
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button
                        className="btn-delete"
                        onClick={() => handleDelete(product._id || '')}
                        title="Delete"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredProducts.length === 0 && (
              <div className="empty-state">No products found</div>
            )}
          </div>
        )}

        {/* View Product Modal */}
        {viewingProduct && (
          <div className="modal-overlay" onClick={() => setViewingProduct(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Product Details</h3>
                <button
                  className="modal-close"
                  onClick={() => setViewingProduct(null)}
                >
                  ✕
                </button>
              </div>
              <div className="modal-body">
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>Product ID:</label>
                    <div className="id-section">
                      <code className="product-id-full">{viewingProduct._id}</code>
                      <button
                        className="copy-btn"
                        onClick={() => {
                          navigator.clipboard.writeText(viewingProduct._id || '');
                          alert('Product ID copied to clipboard!');
                        }}
                        title="Copy ID"
                      >
                        📋 Copy
                      </button>
                    </div>
                  </div>
                  <div className="detail-item">
                    <label>Name:</label>
                    <p>{viewingProduct.name}</p>
                  </div>
                  <div className="detail-item">
                    <label>Category:</label>
                    <p>{viewingProduct.category}</p>
                  </div>
                  <div className="detail-item">
                    <label>Price:</label>
                    <p>₹{viewingProduct.price.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="detail-item">
                    <label>Original Price:</label>
                    <p>₹{viewingProduct.originalPrice.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="detail-item">
                    <label>Discount:</label>
                    <p>{viewingProduct.discount}%</p>
                  </div>
                  <div className="detail-item">
                    <label>Stock:</label>
                    <p>{viewingProduct.stock} units</p>
                  </div>
                  <div className="detail-item">
                    <label>Material:</label>
                    <p>{viewingProduct.material}</p>
                  </div>
                  <div className="detail-item">
                    <label>Color:</label>
                    <p>{viewingProduct.color}</p>
                  </div>
                  <div className="detail-item full-width">
                    <label>Description:</label>
                    <p>{viewingProduct.description}</p>
                  </div>
                  <div className="detail-item">
                    <label>Available Sizes:</label>
                    <p>
                      {viewingProduct.availableSizes && viewingProduct.availableSizes.length > 0
                        ? viewingProduct.availableSizes.join(', ')
                        : 'None specified'}
                    </p>
                  </div>
                  <div className="detail-item">
                    <label>Best Seller:</label>
                    <p>{viewingProduct.bestSeller ? '✓ Yes' : '✗ No'}</p>
                  </div>
                  <div className="detail-item">
                    <label>Sales Product:</label>
                    <p>{viewingProduct.sales ? '✓ Yes' : '✗ No'}</p>
                  </div>
                  <div className="detail-item">
                    <label>New Arrival:</label>
                    <p>{viewingProduct.newArrival ? '✓ Yes' : '✗ No'}</p>
                  </div>
                  {viewingProduct.images && viewingProduct.images.length > 0 && (
                    <div className="detail-item full-width">
                      <label>Product Images:</label>
                      <div className="product-images-preview">
                        {viewingProduct.images.map((img, idx) => (
                          <div key={idx} className="image-preview">
                            <img src={img} alt={`Product ${idx + 1}`} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="modal-footer">
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    handleEdit(viewingProduct);
                    setViewingProduct(null);
                  }}
                >
                  Edit Product
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => setViewingProduct(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
