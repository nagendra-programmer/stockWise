import { apiFetch } from '../../services/api.js';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './AddProduct.css';

const AddProduct = () => {

  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    category: '',
    model_number: '',
    unit: '',
    description: ''
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
        ...prev,
        [name]: value
      }));
    };


    const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      const response = await apiFetch(
        '/api/products',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message);
        return;
      }

      alert('Product added successfully!');
      navigate('/products');

    } catch (error) {
      console.error('Error adding product:', error);
      alert('Unable to add product. Please try again.');
    }
  };

  return (
    <div className="add-product-page">

      <div className="add-product-header">
        <h1>Add New Product</h1>
        <p>Enter the details of the product.</p>
      </div>

      <form className="product-form" onSubmit={handleSubmit}>

        <div className="form-group">
          <label>Product Name *</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter product name"
          />
        </div>

        <div className="form-group">
          <label>Brand</label>
          <input
            type="text"
            name="brand"
            value={formData.brand}
            onChange={handleChange}
            placeholder="Enter brand"
          />
        </div>

        <div className="form-group">
          <label>Category *</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
          >
            <option value="" disabled>
              Select category
            </option>
            <option value="Electronics">Electronics</option>
            <option value="Clothing">Clothing</option>
            <option value="Groceries">Groceries</option>
            <option value="Furniture">Furniture</option>
          </select>
        </div>

        <div className="form-group">
          <label>Model Number</label>
          <input
            type="text"
            name="model_number"
            value={formData.model_number}
            onChange={handleChange}
            placeholder="Enter model number"
          />
        </div>

        <div className="form-group">
          <label>Unit *</label>
          <select
            name="unit"
            value={formData.unit}
            onChange={handleChange}
          >
            <option value="" disabled>
              Select unit
            </option>
            <option value="Piece">Piece</option>
            <option value="Kilogram">Kilogram</option>
            <option value="Litre">Litre</option>
            <option value="Box">Box</option>
            <option value="Pack">Pack</option>
          </select>
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter product description"
            rows="4"
          />
        </div>

        <div className="form-actions">
          <Link to="/products" className="cancel-btn">
            Cancel
          </Link>

          <button
            type="submit"
            className="save-product-btn"
          >
            Save Product
          </button>
        </div>

      </form>

    </div>
  );
};

export default AddProduct;
