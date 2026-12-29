import { apiFetch } from '../../services/api.js';

import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import ProductSearch from './components/ProductSearch/ProductSearch';
import SupplierComparison from './components/SupplierComparison/SupplierComparison';
import PurchaseSelection from './components/PurchaseSelection/PurchaseSelection';

import './Purchases.css';

const Purchases = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [products, setProducts] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [quantity, setQuantity] = useState('1');

    const [suppliers, setSuppliers] = useState([]);
    const [selectedItems, setSelectedItems] = useState(
        location.state?.selectedItems || []
    );

    const [loadingProducts, setLoadingProducts] = useState(true);
    const [loadingSuppliers, setLoadingSuppliers] = useState(false);
    const [hasCompared, setHasCompared] = useState(false);
    const [error, setError] = useState('');

    const comparisonRequestId = useRef(0);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await apiFetch('/api/products');
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Failed to fetch products.');
                }

                setProducts(data.filter((product) => Boolean(product.is_active)));
            } catch (error) {
                console.error('Error fetching products:', error);
                setError('Unable to fetch products.');
            } finally {
                setLoadingProducts(false);
            }
        };

        fetchProducts();
    }, []);

    const resetComparison = () => {
        comparisonRequestId.current += 1;

        setSuppliers([]);
        setHasCompared(false);
        setLoadingSuppliers(false);
        setError('');
    };

    const handleCompareSuppliers = async () => {
        if (!selectedProduct) {
            setError('Please select a product.');
            return;
        }

        const requestedQuantity = Number(quantity);

        if (!Number.isInteger(requestedQuantity) || requestedQuantity <= 0) {
            setError('Please enter a valid positive quantity.');
            return;
        }

        const currentRequestId = ++comparisonRequestId.current;

        setError('');
        setSuppliers([]);
        setHasCompared(false);
        setLoadingSuppliers(true);

        try {
            const response = await apiFetch(
                `/api/products/${selectedProduct.id}/suppliers?quantity=${requestedQuantity}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to compare suppliers.');
            }

            if (currentRequestId !== comparisonRequestId.current) {
                return;
            }

            setSuppliers(data.suppliers);
            setHasCompared(true);
        } catch (error) {
            if (currentRequestId === comparisonRequestId.current) {
                console.error('Error comparing suppliers:', error);
                setError(error.message || 'Unable to compare suppliers.');
            }
        } finally {
            if (currentRequestId === comparisonRequestId.current) {
                setLoadingSuppliers(false);
            }
        }
    };

    const handleChooseSupplier = (supplier) => {
        const newItem = {
            product_id: selectedProduct.id,
            product_name: selectedProduct.name,
            sku: selectedProduct.sku,
            supplier_id: supplier.supplier_id,
            supplier_name: supplier.supplier_name,
            contact_person: supplier.contact_person,
            phone: supplier.phone,
            quantity: Number(quantity),
            unit_price: Number(supplier.supplier_price),
            delivery_days: supplier.delivery_days
        };

        setSelectedItems((previousItems) => {
            const existingIndex = previousItems.findIndex(
                (item) => item.product_id === newItem.product_id
            );

            if (existingIndex === -1) {
                return [...previousItems, newItem];
            }

            const updatedItems = [...previousItems];
            updatedItems[existingIndex] = newItem;

            return updatedItems;
        });
    };

    const handleRemoveItem = (productId) => {
        setSelectedItems((previousItems) =>
            previousItems.filter((item) => item.product_id !== productId)
        );
    };

    const handleQuantityChange = (productId, newQuantity) => {
        setSelectedItems((previousItems) =>
            previousItems.map((item) =>
                item.product_id === productId
                    ? { ...item, quantity: newQuantity }
                    : item
            )
        );
    };

    const handleProceedToPurchase = () => {
        const hasInvalidQuantity = selectedItems.some(
            (item) =>
                !Number.isInteger(Number(item.quantity)) ||
                Number(item.quantity) <= 0
        );

        if (hasInvalidQuantity) {
            setError('Please enter a valid positive quantity for all products.');
            return;
        }

        navigate('/purchases/review', {
            state: { selectedItems }
        });
    };

    return (
        <div className="purchases-page">
            <div className="purchases-header">
                <div>
                    <h1>Purchases</h1>
                    <p>Compare supplier prices and find the best offer.</p>
                </div>
            </div>

            <div className="purchase-search-card">
                <ProductSearch
                    products={products}
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    selectedProduct={selectedProduct}
                    setSelectedProduct={setSelectedProduct}
                    quantity={quantity}
                    setQuantity={setQuantity}
                    loadingProducts={loadingProducts}
                    onCompare={handleCompareSuppliers}
                    loadingSuppliers={loadingSuppliers}
                    onResetComparison={resetComparison}
                />

                {error && <p className="purchase-error">{error}</p>}
            </div>

            <SupplierComparison
                suppliers={suppliers}
                selectedProduct={selectedProduct}
                hasCompared={hasCompared}
                loadingSuppliers={loadingSuppliers}
                onChooseSupplier={handleChooseSupplier}
            />

            <PurchaseSelection
                selectedItems={selectedItems}
                onRemoveItem={handleRemoveItem}
                onQuantityChange={handleQuantityChange}
                onProceed={handleProceedToPurchase}
            />
        </div>
    );
};

export default Purchases;
