import { apiFetch } from '../../services/api.js';

import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import '../AddProduct/AddProduct.css';

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    category: '',
    model_number: '',
    unit: '',
    description: '',
    selling_price: ''
  });

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await apiFetch(
          `/api/products/${id}`
        );

        const data = await response.json();

        if (!response.ok) {
          alert(data.message);
          navigate('/products');
          return;
        }

        setFormData({
          name: data.name,
          brand: data.brand || '',
          category: data.category,
          model_number: data.model_number || '',
          unit: data.unit,
          description: data.description || '',
          selling_price: data.selling_price ?? ''
        });
      } catch (error) {
        console.error('Error fetching product:', error);
        alert('Unable to fetch product details.');
      }
    };

    fetchProduct();
  }, [id, navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      const response = await apiFetch(
        `/api/products/${id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ...formData,
            selling_price:
              formData.selling_price === ''
                ? null
                : Number(formData.selling_price)
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message);
        return;
      }

      alert('Product updated successfully!');
      navigate('/products');

    } catch (error) {
      console.error('Error updating product:', error);
      alert('Unable to update product. Please try again.');
    }
  };

  return (
    <div className="add-product-page">
      <div className="add-product-header">
        <div>
          <h1>Edit Product</h1>
          <p>Update the product details.</p>
        </div>

        <Link to="/products" className="back-link">
          Back to Products
        </Link>
      </div>

      <form className="product-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Product Name *</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Brand</label>
          <input
            type="text"
            name="brand"
            value={formData.brand}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Category *</label>
          <input
            type="text"
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Model Number</label>
          <input
            type="text"
            name="model_number"
            value={formData.model_number}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Unit *</label>
          <input
            type="text"
            name="unit"
            value={formData.unit}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Default Selling Price (₹)</label>
          <input
            type="number"
            name="selling_price"
            value={formData.selling_price}
            onChange={handleChange}
            min="0.01"
            step="0.01"
            placeholder="Enter default selling price"
          />
          <small>Leave empty if the selling price has not been decided yet.</small>
        </div>

        <div className="form-actions">
          <Link to="/products" className="cancel-btn">
            Cancel
          </Link>

          <button type="submit" className="save-product-btn">
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditProduct;
