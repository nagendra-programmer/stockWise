import { apiFetch } from '../../services/api.js';

import { useEffect, useState } from 'react';

import SalesHeader from './components/SalesHeader/SalesHeader';
import ProductSearch from './components/ProductSearch/ProductSearch';
import SalesCart from './components/SalesCart/SalesCart';
import SalesSummary from './components/SalesSummary/SalesSummary';

import './Sales.css';

const Sales = () => {
    const [products, setProducts] = useState([]);
    const [cartItems, setCartItems] = useState([]);

    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Fetch active products and their available stock
    const fetchProducts = async () => {
        try {
            const [productsResponse, inventoryResponse] = await Promise.all([
                apiFetch('/api/products'),
                apiFetch('/api/inventory')
            ]);

            if (!productsResponse.ok || !inventoryResponse.ok) {
                throw new Error('Failed to fetch products.');
            }

            const productsData = await productsResponse.json();
            const inventoryData = await inventoryResponse.json();

            const mergedProducts = productsData
                .filter(product => product.is_active)
                .map(product => {
                    const inventoryItem = inventoryData.find(
                        item => item.product_id === product.id
                    );

                    return {
                        ...product,
                        quantity_on_hand: inventoryItem
                            ? inventoryItem.quantity_on_hand
                            : 0
                    };
                });

            setProducts(mergedProducts);

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    // Add product to cart
    const addToCart = (product) => {
        setError('');
        setSuccess('');

        const existingItem = cartItems.find(
            item => item.product_id === product.id
        );

        if (existingItem) {
            setError('This product is already added to the sale.');
            return;
        }

        if (product.selling_price === null) {
            setError('Please set a default selling price for this product first.');
            return;
        }

        setCartItems(prevItems => [
            ...prevItems,
            {
                product_id: product.id,
                name: product.name,
                brand: product.brand,
                model_number: product.model_number,
                unit: product.unit,
                available_quantity: product.quantity_on_hand ?? 0,
                quantity: 1,
                unit_price: Number(product.selling_price)
            }
        ]);
    };

    // Update cart item
    const updateCartItem = (productId, field, value) => {
        setError('');
        setSuccess('');

        setCartItems(prevItems =>
            prevItems.map(item =>
                item.product_id === productId
                    ? { ...item, [field]: value }
                    : item
            )
        );
    };

    // Remove product from cart
    const removeFromCart = (productId) => {
        setCartItems(prevItems =>
            prevItems.filter(item => item.product_id !== productId)
        );
    };

    // Calculate total
    const totalAmount = cartItems.reduce(
        (total, item) =>
            total + Number(item.quantity) * Number(item.unit_price),
        0
    );

    // Confirm sale
    const confirmSale = async () => {
        setError('');
        setSuccess('');

        if (cartItems.length === 0) {
            setError('Please add products to the sale.');
            return;
        }

        setSubmitting(true);

        try {
            const response = await apiFetch('/api/sales', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    customer_name: customerName.trim() || null,
                    customer_phone: customerPhone.trim() || null,
                    items: cartItems.map(item => ({
                        product_id: item.product_id,
                        quantity: Number(item.quantity),
                        unit_price: Number(item.unit_price)
                    }))
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to create sales order.');
            }

            setSuccess(
                `Sale completed successfully! Order Number: ${data.salesOrder.sales_order_number}`
            );

            setCartItems([]);
            setCustomerName('');
            setCustomerPhone('');

            await fetchProducts();

        } catch (error) {
            setError(error.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="sales-page">
            <div className="sales-header-container">
                <SalesHeader />

                {error && <p className="sales-error">{error}</p>}
                {success && <p className="sales-success">{success}</p>}
            </div>

            <div className="sales-page-content">
                {loading ? (
                    <p>Loading products...</p>
                ) : (
                    <>
                        <ProductSearch
                            products={products}
                            onAddProduct={addToCart}
                        />

                        <SalesCart
                            cartItems={cartItems}
                            onUpdateItem={updateCartItem}
                            onRemoveItem={removeFromCart}
                            totalAmount={totalAmount}
                        />

                        <SalesSummary
                            customerName={customerName}
                            customerPhone={customerPhone}
                            onCustomerNameChange={setCustomerName}
                            onCustomerPhoneChange={setCustomerPhone}
                            totalAmount={totalAmount}
                            onConfirmSale={confirmSale}
                            submitting={submitting}
                            cartItems={cartItems}
                        />
                    </>
                )}
            </div>
        </div>
    );
};

export default Sales;
