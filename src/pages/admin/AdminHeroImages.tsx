import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import '../../styles/AdminHeroImages.css';

interface HeroImage {
  _id: string;
  imageUrl: string;
  title: string;
  isActive: boolean;
  position: number;
}

const MAX_HERO_IMAGES = 4;

export const AdminHeroImages: React.FC = () => {
  const [images, setImages] = useState<HeroImage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [uploadMethod, setUploadMethod] = useState<'url' | 'file'>('file');
  const [imagePreview, setImagePreview] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    imageUrl: '',
    title: '',
  });

  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';

  // Fetch hero images
  useEffect(() => {
    fetchImages();
  }, []);

  const fetchImages = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${BACKEND_URL}/api/hero-images/admin/all`);
      setImages(response.data.data || []);
    } catch (err) {
      setError('Failed to fetch hero images');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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

    if (images.length >= MAX_HERO_IMAGES) {
      setError(`Maximum ${MAX_HERO_IMAGES} hero images allowed`);
      return;
    }

    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      setError('Please select a file to upload');
      return;
    }

    if (!formData.title.trim()) {
      setError('Title is required');
      return;
    }

    try {
      setLoading(true);
      const uploadFormData = new FormData();
      uploadFormData.append('image', file);

      // Upload file
      const uploadResponse = await axios.post(
        `${BACKEND_URL}/api/hero-images/admin/upload`,
        uploadFormData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (uploadResponse.data.success) {
        const imageUrl = uploadResponse.data.imageUrl;

        // Add hero image
        await axios.post(`${BACKEND_URL}/api/hero-images/admin/add`, {
          imageUrl,
          title: formData.title,
          position: images.length + 1,
          isActive: true,
        });

        setSuccess('Hero image uploaded successfully');
        setFormData({
          imageUrl: '',
          title: '',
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
      await handleUploadFile();
    } else {
      // Handle URL input
      if (!formData.imageUrl || !formData.title.trim()) {
        setError('Image URL and title are required');
        return;
      }

      if (images.length >= MAX_HERO_IMAGES) {
        setError(`Maximum ${MAX_HERO_IMAGES} hero images allowed`);
        return;
      }

      try {
        setLoading(true);
        await axios.post(`${BACKEND_URL}/api/hero-images/admin/add`, {
          imageUrl: formData.imageUrl,
          title: formData.title,
          position: images.length + 1,
          isActive: true,
        });

        setSuccess('Image added successfully');
        setFormData({
          imageUrl: '',
          title: '',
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
    if (!window.confirm('Are you sure you want to delete this hero image?')) return;

    try {
      setLoading(true);
      await axios.delete(`${BACKEND_URL}/api/hero-images/admin/${id}`);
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
        await axios.put(`${BACKEND_URL}/api/hero-images/admin/${id}`, {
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
    <div className="admin-hero-container">
      <h1>🖼️ Hero Section Images</h1>
      <p className="subtitle">Manage up to {MAX_HERO_IMAGES} background images for the hero section</p>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Add New Image Form */}
      {images.length < MAX_HERO_IMAGES && (
        <div className="hero-form-section">
          <h2>Add New Hero Image ({images.length}/{MAX_HERO_IMAGES})</h2>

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
                setImagePreview('');
              }}
            >
              📤 Upload File
            </button>
          </div>

          <form onSubmit={handleAddImage} className="hero-form">
            {uploadMethod === 'url' ? (
              <div className="form-group">
                <label htmlFor="imageUrl">Image URL</label>
                <input
                  type="url"
                  id="imageUrl"
                  name="imageUrl"
                  placeholder="https://example.com/image.jpg"
                  value={formData.imageUrl}
                  onChange={handleInputChange}
                  required
                />
              </div>
            ) : (
              <div className="form-group">
                <label htmlFor="fileInput">Select Image File</label>
                <div className="file-input-wrapper">
                  <input
                    type="file"
                    id="fileInput"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={handleFileSelect}
                    required
                  />
                  <label htmlFor="fileInput" className="file-label">
                    {imagePreview ? '✓ Image Selected' : 'Click to select image'}
                  </label>
                </div>
                {imagePreview && (
                  <div className="image-preview">
                    <img src={imagePreview} alt="Preview" />
                  </div>
                )}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="title">Title</label>
              <input
                type="text"
                id="title"
                name="title"
                placeholder="e.g., Summer Collection, Festival Sale"
                value={formData.title}
                onChange={handleInputChange}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Uploading...' : 'Add Hero Image'}
            </button>
          </form>
        </div>
      )}

      {/* Hero Images List */}
      <div className="hero-images-section">
        <h2>Current Hero Images ({images.length}/{MAX_HERO_IMAGES})</h2>

        {images.length === 0 ? (
          <p className="empty-state">No hero images yet. Add one to get started!</p>
        ) : (
          <div className="hero-images-grid">
            {images
              .sort((a, b) => a.position - b.position)
              .map((image, index) => (
                <div key={image._id} className="hero-image-card">
                  <div className="image-container">
                    <img src={image.imageUrl} alt={image.title} />
                    <div className="position-badge">{index + 1}</div>
                    {image.isActive && <div className="active-badge">Active</div>}
                  </div>

                  <div className="card-content">
                    <h3>{image.title}</h3>
                    <div className="card-actions">
                      <button
                        className={`toggle-active ${image.isActive ? 'active' : 'inactive'}`}
                        onClick={() => handleToggleActive(image._id, image.isActive)}
                        title={image.isActive ? 'Deactivate' : 'Activate'}
                      >
                        {image.isActive ? '✓ Active' : '○ Inactive'}
                      </button>
                      <button
                        className="btn-delete"
                        onClick={() => handleDeleteImage(image._id)}
                        title="Delete image"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminHeroImages;
