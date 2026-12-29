import { apiFetch } from '../../services/api.js';

import { useEffect, useState } from 'react';

import ProductsHeader from './components/ProductsHeader/ProductsHeader';
import ProductsToolbar from './components/ProductsToolbar/ProductsToolbar';
import ProductsTable from './components/ProductsTable/ProductsTable';

import './Products.css';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Fetch all products
  const fetchProducts = async () => {
    try {
      const response = await apiFetch(
        '/api/products'
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch products.');
      }

      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Search and filter products
  const filteredProducts = products.filter((product) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      product.name.toLowerCase().includes(search) ||
      product.brand.toLowerCase().includes(search) ||
      product.model_number.toLowerCase().includes(search) ||
      product.sku.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Active' && product.is_active) ||
      (statusFilter === 'Inactive' && !product.is_active);

    return matchesSearch && matchesStatus;
  });

  // Activate or deactivate product
  const handleStatusChange = async (product) => {
    const newStatus = !product.is_active;

    const confirmed = window.confirm(
      `Are you sure you want to ${newStatus ? 'activate' : 'deactivate'} this product?`
    );

    if (!confirmed) return;

    try {
      const response = await apiFetch(
        `/api/products/${product.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            is_active: newStatus
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message);
        return;
      }

      await fetchProducts();
      alert(data.message);

    } catch (error) {
      console.error('Error changing product status:', error);
      alert('Unable to update product status.');
    }
  };

  // Delete product
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this product? Products with purchase history will be deactivated instead.'
    );

    if (!confirmed) return;

    try {
      const response = await apiFetch(
        `/api/products/${id}`,
        {
          method: 'DELETE'
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message);
        return;
      }

      await fetchProducts();
      alert(data.message);

    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Unable to delete product. Please try again.');
    }
  };

  return (
    <div className="products-page">
      <ProductsHeader />

      <ProductsToolbar
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
      />

      <ProductsTable
        products={filteredProducts}
        totalProducts={products.length}
        onStatusChange={handleStatusChange}
        onDelete={handleDelete}
      />
    </div>
  );
};

export default Products;
