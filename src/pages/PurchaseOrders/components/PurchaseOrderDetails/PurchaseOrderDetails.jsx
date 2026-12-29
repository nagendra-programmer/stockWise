import { apiFetch } from '../../../../services/api.js';

import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import OrderInformation from './components/OrderInformation/OrderInformation';
import SupplierInformation from './components/SupplierInformation/SupplierInformation';
import OrderedProducts from './components/OrderedProducts/OrderedProducts';

import './PurchaseOrderDetails.css';

const PurchaseOrderDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [purchaseOrder, setPurchaseOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [cancelling, setCancelling] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Fetch purchase order details
    const fetchPurchaseOrder = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await apiFetch(
                `/api/purchases/${id}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Failed to fetch purchase order details.'
                );
            }

            setPurchaseOrder(data);

        } catch (error) {
            console.error('Error fetching purchase order:', error);
            setError(error.message);

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPurchaseOrder();
    }, [id]);

    // Mark purchase order as ordered
    const handleMarkAsOrdered = async () => {
        const confirmed = window.confirm(
            'Are you sure you want to mark this purchase order as Ordered?'
        );

        if (!confirmed) {
            return;
        }

        try {
            setUpdating(true);
            setError('');
            setSuccess('');

            const response = await apiFetch(
                `/api/purchases/${id}/status`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        status: 'Ordered'
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Failed to update purchase order status.'
                );
            }

            setPurchaseOrder((previousOrder) => ({
                ...previousOrder,
                status: 'Ordered'
            }));

            setSuccess(data.message);

        } catch (error) {
            console.error('Error updating purchase order status:', error);
            setError(error.message);

        } finally {
            setUpdating(false);
        }
    };

    // Cancel purchase order
    const handleCancelOrder = async () => {
        const confirmed = window.confirm(
            'Are you sure you want to cancel this purchase order?'
        );

        if (!confirmed) {
            return;
        }

        try {
            setCancelling(true);
            setError('');
            setSuccess('');

            const response = await apiFetch(
                `/api/purchases/${id}/cancel`,
                {
                    method: 'PUT'
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Failed to cancel purchase order.'
                );
            }

            setPurchaseOrder((previousOrder) => ({
                ...previousOrder,
                status: 'Cancelled'
            }));

            setSuccess(data.message);

        } catch (error) {
            console.error('Error cancelling purchase order:', error);
            setError(error.message);

        } finally {
            setCancelling(false);
        }
    };

    // Refresh details after receiving products
    const handleReceiveSuccess = async (message) => {
        setSuccess(message);
        setError('');

        await fetchPurchaseOrder();
    };

    if (loading) {
        return (
            <div className="purchase-order-details">
                Loading purchase order...
            </div>
        );
    }

    if (error && !purchaseOrder) {
        return (
            <div className="purchase-order-details">

                <p className="purchase-details-error">{error}</p>

                <button
                    className="back-to-orders-button"
                    onClick={() => navigate('/purchase-orders')}
                >
                    Back to Purchase Orders
                </button>

            </div>
        );
    }

    if (!purchaseOrder) {
        return null;
    }

    return (
        <div className="purchase-order-details">

            {/* Header */}
            <div className="purchase-details-header">

                <div>
                    <h1>Purchase Order Details</h1>
                    <p>{purchaseOrder.purchase_order_number}</p>
                </div>

                <button
                    className="back-to-orders-button"
                    onClick={() => navigate('/purchase-orders')}
                >
                    Back to Purchase Orders
                </button>

            </div>

            {/* Messages */}
            {error && (
                <p className="purchase-details-error">{error}</p>
            )}

            {success && (
                <p className="purchase-details-success">{success}</p>
            )}

            {/* Order Information */}
            <OrderInformation
                purchaseOrder={purchaseOrder}
                updating={updating}
                cancelling={cancelling}
                onMarkAsOrdered={handleMarkAsOrdered}
                onCancelOrder={handleCancelOrder}
            />

            {/* Supplier Information */}
            <SupplierInformation
                purchaseOrder={purchaseOrder}
            />

            {/* Ordered Products */}
            <OrderedProducts
                purchaseOrder={purchaseOrder}
                onReceiveSuccess={handleReceiveSuccess}
            />

        </div>
    );
};

export default PurchaseOrderDetails;
