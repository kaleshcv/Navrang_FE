import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './AdminCarousel.css';

interface CarouselImage {
  _id: string;
  imageUrl: string;
  title: string;
  description: string;
  position: number;
  isActive: boolean;
}

export const AdminCarousel: React.FC = () => {
  const [images, setImages] = useState<CarouselImage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [uploadMethod, setUploadMethod] = useState<'url' | 'file'>('url');
  const [imagePreview, setImagePreview] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    imageUrl: '',
    title: '',
    description: '',
    position: '',
  });

  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';

  // Fetch carousel images
  useEffect(() => {
    fetchImages();
  }, []);

  const fetchImages = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${BACKEND_URL}/api/carousel/admin/all`);
      setImages(response.data.data);
    } catch (err) {
      setError('Failed to fetch carousel images');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file');
      return;
    }

    // Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onload = (event) => {
      const preview = event.target?.result as string;
      setImagePreview(preview);
    };
    reader.readAsDataURL(file);
  };

  const handleUploadFile = async () => {
    setError('');
    setSuccess('');

    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      setError('Please select a file to upload');
      return;
    }

    if (!formData.position) {
      setError('Position is required');
      return;
    }

    try {
      setLoading(true);
      const uploadFormData = new FormData();
      uploadFormData.append('image', file);

      // Upload file
      const uploadResponse = await axios.post(
        `${BACKEND_URL}/api/carousel/admin/upload`,
        uploadFormData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (uploadResponse.data.success) {
        const imageUrl = uploadResponse.data.imageUrl;

        // Add carousel image
        await axios.post(`${BACKEND_URL}/api/carousel/admin/add`, {
          imageUrl,
          title: formData.title || 'Carousel Image',
          description: formData.description,
          position: parseInt(formData.position),
        });

        setSuccess('Image uploaded and added successfully');
        setFormData({
          imageUrl: '',
          title: '',
          description: '',
          position: '',
        });
        setImagePreview('');
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }

        // Refresh images
        await fetchImages();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload image');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddImage = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (uploadMethod === 'file') {
      // Handle file upload
      await handleUploadFile();
    } else {
      // Handle URL input
      if (!formData.imageUrl || !formData.position) {
        setError('Image URL and position are required');
        return;
      }

      try {
        setLoading(true);
        await axios.post(`${BACKEND_URL}/api/carousel/admin/add`, {
          imageUrl: formData.imageUrl,
          title: formData.title || 'Carousel Image',
          description: formData.description,
          position: parseInt(formData.position),
        });

        setSuccess('Image added successfully');
        setFormData({
          imageUrl: '',
          title: '',
          description: '',
          position: '',
        });

        // Refresh images
        await fetchImages();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to add image');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleDeleteImage = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this image?')) return;

    try {
      setLoading(true);
      await axios.delete(`${BACKEND_URL}/api/carousel/admin/${id}`);
      setSuccess('Image deleted successfully');
      await fetchImages();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete image');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (id: string, isActive: boolean) => {
    try {
      setLoading(true);
      const image = images.find((img) => img._id === id);
      if (image) {
        await axios.put(`${BACKEND_URL}/api/carousel/admin/${id}`, {
          ...image,
          isActive: !isActive,
        });
        setSuccess(`Image ${!isActive ? 'activated' : 'deactivated'}`);
        await fetchImages();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update image');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-carousel-container">
      <h1>📸 Carousel Management</h1>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Add New Image Form */}
      <div className="carousel-form-section">
        <h2>Add New Carousel Image</h2>

        {/* Upload Method Toggle */}
        <div className="upload-method-toggle">
          <button
            type="button"
            className={`toggle-btn ${uploadMethod === 'url' ? 'active' : ''}`}
            onClick={() => {
              setUploadMethod('url');
              setImagePreview('');
              if (fileInputRef.current) fileInputRef.current.value = '';
            }}
          >
            🔗 Upload from URL
          </button>
          <button
            type="button"
            className={`toggle-btn ${uploadMethod === 'file' ? 'active' : ''}`}
            onClick={() => {
              setUploadMethod('file');
              setFormData((prev) => ({ ...prev, imageUrl: '' }));
            }}
          >
            📁 Upload from Computer
          </button>
        </div>

        <form onSubmit={handleAddImage} className="carousel-form">
          {uploadMethod === 'url' ? (
            <div className="form-group">
              <label>Image URL *</label>
              <input
                type="text"
                name="imageUrl"
                placeholder="https://example.com/image.jpg"
                value={formData.imageUrl}
                onChange={handleInputChange}
                required
              />
            </div>
          ) : (
            <>
              <div className="form-group">
                <label>Select Image File *</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  required
                  className="file-input"
                />
                <p className="file-info">Max size: 5MB | Formats: JPEG, PNG, GIF, WebP</p>
              </div>
              {imagePreview && (
                <div className="image-preview-container">
                  <p>Preview:</p>
                  <img src={imagePreview} alt="Preview" className="preview-image" />
                </div>
              )}
            </>
          )}

          <div className="form-row">
            <div className="form-group">
              <label>Position *</label>
              <input
                type="number"
                name="position"
                placeholder="1"
                value={formData.position}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Title</label>
              <input
                type="text"
                name="title"
                placeholder="Image title"
                value={formData.title}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              placeholder="Image description"
              value={formData.description}
              onChange={handleInputChange}
              rows={3}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Adding...' : 'Add Image'}
          </button>
        </form>
      </div>

      {/* Images List */}
      <div className="carousel-list-section">
        <h2>Carousel Images ({images.length})</h2>
        {loading && images.length === 0 ? (
          <div className="loading">Loading images...</div>
        ) : images.length === 0 ? (
          <div className="empty-state">No carousel images found</div>
        ) : (
          <div className="images-grid">
            {images.map((image) => (
              <div key={image._id} className="image-card">
                <div className="image-preview">
                  <img src={image.imageUrl} alt={image.title} />
                  <div className="position-badge">{image.position}</div>
                  {!image.isActive && <div className="inactive-overlay">Inactive</div>}
                </div>
                <div className="image-info">
                  <h3>{image.title}</h3>
                  <p className="description">{image.description}</p>
                  <p className="url-preview">
                    {image.imageUrl.substring(0, 40)}...
                  </p>
                </div>
                <div className="image-actions">
                  <button
                    className={`btn-toggle ${image.isActive ? 'active' : ''}`}
                    onClick={() => handleToggleActive(image._id, image.isActive)}
                    disabled={loading}
                    title={image.isActive ? 'Deactivate' : 'Activate'}
                  >
                    {image.isActive ? '✓ Active' : '✕ Inactive'}
                  </button>
                  <button
                    className="btn btn-danger"
                    onClick={() => handleDeleteImage(image._id)}
                    disabled={loading}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminCarousel;
