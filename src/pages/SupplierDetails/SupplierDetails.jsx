import { apiFetch } from '../../services/api.js';

import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';

import SupplierProductForm from './components/SupplierProductForm';
import SupplierInformation from './components/SupplierInformation/SupplierInformation';
import SupplierProductsTable from './components/SupplierProductsTable/SupplierProductsTable';

import './SupplierDetails.css';

const SupplierDetails = () => {
    const { id } = useParams();

    const [supplier, setSupplier] = useState(null);
    const [supplierProducts, setSupplierProducts] = useState([]);
    const [availableProducts, setAvailableProducts] = useState([]);

    const [loading, setLoading] = useState(true);
    const [loadingProducts, setLoadingProducts] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [formMode, setFormMode] = useState('add');
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const [initialFormData, setInitialFormData] = useState({
        product_id: '',
        supplier_price: '',
        delivery_days: ''
    });

    // Fetch supplier information
    const fetchSupplier = async () => {
        try {
            const response = await apiFetch(
                `/api/suppliers/${id}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch supplier.');
            }

            setSupplier(data);

        } catch (error) {
            console.error('Error fetching supplier:', error);
        }
    };

    // Fetch products offered by this supplier
    const fetchSupplierProducts = async () => {
        try {
            const response = await apiFetch(
                `/api/suppliers/${id}/products`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch supplier products.');
            }

            setSupplierProducts(data);

        } catch (error) {
            console.error('Error fetching supplier products:', error);
        }
    };

    // Fetch supplier and product information
    const fetchPageData = async () => {
        setLoading(true);

        await Promise.all([
            fetchSupplier(),
            fetchSupplierProducts()
        ]);

        setLoading(false);
    };

    useEffect(() => {
        fetchPageData();
    }, [id]);

    // Fetch active products not already offered by this supplier
    const fetchAvailableProducts = async () => {
        setLoadingProducts(true);

        try {
            const response = await apiFetch(
                '/api/products'
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch products.');
            }

            const offeredProductIds = supplierProducts.map(
                (product) => Number(product.id)
            );

            const available = data.filter(
                (product) =>
                    Boolean(product.is_active) &&
                    !offeredProductIds.includes(Number(product.id))
            );

            setAvailableProducts(available);

        } catch (error) {
            console.error('Error fetching available products:', error);
            alert('Unable to fetch available products.');
        } finally {
            setLoadingProducts(false);
        }
    };

    // Open Add Product form
    const handleOpenAddForm = async () => {
        setFormMode('add');
        setSelectedProduct(null);

        setInitialFormData({
            product_id: '',
            supplier_price: '',
            delivery_days: ''
        });

        await fetchAvailableProducts();
        setShowForm(true);
    };

    // Open Edit Product Offer form
    const handleEditOffer = (product) => {
        setFormMode('edit');
        setSelectedProduct(product);

        setInitialFormData({
            product_id: String(product.id),
            supplier_price: String(product.supplier_price),
            delivery_days: String(product.delivery_days)
        });

        setShowForm(true);
    };

    // Add or update product offer
    const handleSaveOffer = async (formData) => {
        setSubmitting(true);

        try {
            const isAdding = formMode === 'add';

            const url = isAdding
                ? `/api/suppliers/${id}/products`
                : `/api/suppliers/${id}/products/${selectedProduct.id}`;

            const response = await apiFetch(url, {
                method: isAdding ? 'POST' : 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    ...(isAdding && {
                        product_id: Number(formData.product_id)
                    }),
                    supplier_price: Number(formData.supplier_price),
                    delivery_days: Number(formData.delivery_days)
                })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || 'Failed to save product offer.');
                return;
            }

            alert(data.message);

            setShowForm(false);
            setSelectedProduct(null);

            await fetchSupplierProducts();

        } catch (error) {
            console.error('Error saving product offer:', error);
            alert('Unable to save product offer.');
        } finally {
            setSubmitting(false);
        }
    };


    // Remove product offer
    const handleRemoveOffer = async (product) => {
        const confirmed = window.confirm(
            `Are you sure you want to remove ${product.name} from this supplier?`
        );

        if (!confirmed) {
            return;
        }

        try {
            const response = await apiFetch(
                `/api/suppliers/${id}/products/${product.id}`,
                {
                    method: 'DELETE'
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || 'Failed to remove product offer.');
                return;
            }

            alert(data.message);

            // Refresh the supplier products list
            await fetchSupplierProducts();

        } catch (error) {
            console.error('Error removing product offer:', error);
            alert('Unable to remove product offer.');
        }
    };


    if (loading) {
        return <p>Loading supplier details...</p>;
    }

    if (!supplier) {
        return <p>Supplier not found.</p>;
    }

    return (
        <div className="supplier-details-page">

            <Link to="/suppliers" className="back-link">
                ← Back to Suppliers
            </Link>

            {/* Page Header */}
            <div className="supplier-details-header">
                <div>
                    <h1>{supplier.name}</h1>
                    <p>Supplier information and product offerings.</p>
                </div>

                <Link
                    to={`/suppliers/edit/${supplier.id}`}
                    className="edit-button"
                >
                    Edit Supplier
                </Link>
            </div>

            <SupplierInformation supplier={supplier} />

            {/* Products Offered */}
            <div className="supplier-products-card">

                <div className="supplier-products-header">
                    <div>
                        <h2>Products Offered</h2>
                        <p>Products and pricing provided by this supplier.</p>
                    </div>

                    <button
                        className="add-offer-button"
                        onClick={handleOpenAddForm}
                        disabled={!supplier.is_active || loadingProducts}
                    >
                        {loadingProducts ? 'Loading...' : '+ Add Product'}
                    </button>
                </div>

                {/* Add/Edit Product Form */}
                {showForm && (
                    <SupplierProductForm
                        key={`${formMode}-${selectedProduct?.id || 'new'}`}
                        products={availableProducts}
                        selectedProduct={selectedProduct}
                        initialData={initialFormData}
                        mode={formMode}
                        onSubmit={handleSaveOffer}
                        onCancel={() => setShowForm(false)}
                        submitting={submitting}
                    />
                )}

                <SupplierProductsTable
                    products={supplierProducts}
                    onEdit={handleEditOffer}
                    onRemove={handleRemoveOffer}
                />
            </div>

        </div>
    );
};

export default SupplierDetails;
