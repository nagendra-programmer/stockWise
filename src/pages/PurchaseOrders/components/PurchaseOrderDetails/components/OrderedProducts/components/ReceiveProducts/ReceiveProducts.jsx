import { apiFetch } from '../../../../../../../../services/api.js';

import { useState } from 'react';

import './ReceiveProducts.css';

const ReceiveProducts = ({
    purchaseOrderId,
    items,
    receivedQuantities,
    onReceiveSuccess
}) => {
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState('');

    const handleReceiveProducts = async () => {
        const selectedItems = Object.entries(receivedQuantities)
            .filter(([, quantity]) => quantity !== '' && Number(quantity) > 0)
            .map(([itemId, quantity]) => ({
                purchase_order_item_id: Number(itemId),
                received_quantity: Number(quantity)
            }));

        if (selectedItems.length === 0) {
            setError('Please enter at least one received quantity.');
            return;
        }

        // Validate quantities before submitting.
        for (const selectedItem of selectedItems) {
            const orderItem = items.find(
                item => item.id === selectedItem.purchase_order_item_id
            );

            const remainingQuantity =
                Number(orderItem.quantity) -
                Number(orderItem.received_quantity);

            if (
                !Number.isInteger(selectedItem.received_quantity) ||
                selectedItem.received_quantity > remainingQuantity
            ) {
                setError('Please enter valid quantities within the remaining quantity.');
                return;
            }
        }

        const confirmed = window.confirm(
            'Are you sure you want to record these received quantities and update inventory?'
        );

        if (!confirmed) {
            return;
        }

        try {
            setUpdating(true);
            setError('');

            const response = await apiFetch(
                `/api/purchases/${purchaseOrderId}/receive`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        items: selectedItems
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Failed to receive products.'
                );
            }

            await onReceiveSuccess(data.message);

        } catch (error) {
            console.error('Error receiving products:', error);
            setError(error.message);

        } finally {
            setUpdating(false);
        }
    };

    return (
        <div className="receive-products-section">

            {error && (
                <p className="purchase-details-error">{error}</p>
            )}

            <button
                className="receive-products-button"
                onClick={handleReceiveProducts}
                disabled={updating}
            >
                {updating ? 'Processing...' : 'Receive Products'}
            </button>

        </div>
    );
};

export default ReceiveProducts;
