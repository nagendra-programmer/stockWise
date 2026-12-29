import { apiFetch } from '../../services/api.js';

import { useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';

import SupplierOrderReview from './components/SupplierOrderReview/SupplierOrderReview';

import './ReviewPurchaseOrders.css';

const ReviewPurchaseOrders = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const selectedItems = location.state?.selectedItems || [];

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [createdOrders, setCreatedOrders] = useState([]);

    // Group selected products by supplier.
    const supplierOrders = selectedItems.reduce((orders, item) => {
        if (!orders[item.supplier_id]) {
            orders[item.supplier_id] = {
                supplier: {
                    supplier_id: item.supplier_id,
                    supplier_name: item.supplier_name,
                    contact_person: item.contact_person || '',
                    phone: item.phone || ''
                },
                items: []
            };
        }

        orders[item.supplier_id].items.push(item);

        return orders;
    }, {});

    // Format a date as YYYY-MM-DD using the local date.
    const formatDate = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    };

    // Calculate the expected delivery date for each supplier.
    const getExpectedDeliveryDate = (items) => {
        const deliveryDays = Math.max(
            ...items.map((item) => Number(item.delivery_days) || 0)
        );

        const expectedDate = new Date();
        expectedDate.setDate(expectedDate.getDate() + deliveryDays);

        return formatDate(expectedDate);
    };

    const handlePlacePurchaseOrders = async () => {
        setError('');
        setLoading(true);

        const orders = Object.values(supplierOrders).map(
            ({ supplier, items }) => ({
                supplier_id: supplier.supplier_id,
                expected_delivery_date: getExpectedDeliveryDate(items),
                items: items.map((item) => ({
                    product_id: item.product_id,
                    quantity: Number(item.quantity),
                    unit_price: Number(item.unit_price)
                }))
            })
        );

        const requestData = {
            order_date: formatDate(new Date()),
            orders
        };

        try {
            const response = await apiFetch(
                '/api/purchases',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(requestData)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Failed to create purchase orders.'
                );
            }

            setCreatedOrders(data.orders);

        } catch (error) {
            console.error('Error placing purchase orders:', error);
            setError(error.message || 'Unable to place purchase orders.');
        } finally {
            setLoading(false);
        }
    };

    if (selectedItems.length === 0) {
        return (
            <div className="review-purchase-orders">
                <h2>No purchase items found.</h2>

                <button
                    type="button"
                    onClick={() => navigate('/purchases')}
                >
                    Back to Purchases
                </button>
            </div>
        );
    }

    // Show confirmation after all purchase orders are created.
    if (createdOrders.length > 0) {
        return (
            <div className="review-purchase-orders">
                <div className="purchase-submit-success">
                    <h2>Purchase Orders Created Successfully!</h2>

                    <p>Your purchase orders have been saved.</p>

                    {createdOrders.map((order) => (
                        <div key={order.purchaseOrderId}>
                            <strong>{order.purchaseOrderNumber}</strong>
                            <span>
                                Total: ₹{Number(order.totalAmount).toFixed(2)}
                            </span>
                        </div>
                    ))}
                </div>

                <div className="review-purchase-actions">
                    <button
                        type="button"
                        onClick={() => navigate('/purchases')}
                    >
                        Back to Purchases
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="review-purchase-orders">
            <div className="review-purchase-header">
                <h1>Review Purchase Orders</h1>

                <p>Review your purchase orders before placing them.</p>
            </div>

            {Object.values(supplierOrders).map(({ supplier, items }) => (
                <SupplierOrderReview
                    key={supplier.supplier_id}
                    supplier={supplier}
                    items={items}
                />
            ))}

            {error && (
                <p className="purchase-submit-error">
                    {error}
                </p>
            )}

            <div className="review-purchase-actions">
                <button
                    type="button"
                    onClick={() =>
                        navigate('/purchases', {
                            state: { selectedItems }
                        })
                    }
                    disabled={loading}
                >
                    Back to Purchases
                </button>

                <button
                    type="button"
                    className="purchase-submit-button"
                    onClick={handlePlacePurchaseOrders}
                    disabled={loading}
                >
                    {loading ? 'Placing Orders...' : 'Place Purchase Orders'}
                </button>
            </div>
        </div>
    );
};

export default ReviewPurchaseOrders;
