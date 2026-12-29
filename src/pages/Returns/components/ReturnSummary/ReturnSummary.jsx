import { apiFetch } from '../../../../services/api.js';

import './ReturnSummary.css';

const ReturnSummary = ({
    salesOrder,
    returnItems,
    submitting,
    setSubmitting,
    setError,
    setSuccess,
    onReturnComplete
}) => {
    const totalRefundAmount = returnItems.reduce(
        (total, item) =>
            total + Number(item.quantity) * Number(item.unit_price),
        0
    );

    const totalReturnQuantity = returnItems.reduce(
        (total, item) => total + Number(item.quantity),
        0
    );

    const confirmReturn = async () => {
        if (returnItems.length === 0) {
            setError('Please select products to return.');
            return;
        }

        setSubmitting(true);
        setError('');
        setSuccess('');

        try {
            const response = await apiFetch(
                '/api/sales-returns',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        sales_order_id: salesOrder.id,
                        items: returnItems.map(item => ({
                            product_id: item.product_id,
                            quantity: item.quantity
                        }))
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Failed to process return.'
                );
            }

            setSuccess(
                `Return ${data.salesReturn.return_number} created successfully. Refund amount: ₹${Number(data.salesReturn.total_refund_amount).toFixed(2)}.`
            );

            onReturnComplete();

        } catch (error) {
            setError(error.message);

        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="return-summary-section">
            <div className="return-summary-header">
                <div>
                    <h2>Return Summary</h2>
                    <p>Review the selected return before confirmation.</p>
                </div>
            </div>

            <div className="return-summary-details">
                <div>
                    <span>Sales Order</span>
                    <strong>{salesOrder.sales_order_number}</strong>
                </div>

                <div>
                    <span>Selected Products</span>
                    <strong>{returnItems.length}</strong>
                </div>

                <div>
                    <span>Total Return Quantity</span>
                    <strong>{totalReturnQuantity}</strong>
                </div>

                <div className="return-refund-total">
                    <span>Total Refund</span>
                    <strong>₹{totalRefundAmount.toFixed(2)}</strong>
                </div>
            </div>

            <button
                type="button"
                onClick={confirmReturn}
                disabled={submitting || returnItems.length === 0}
            >
                {submitting ? 'Processing...' : 'Confirm Return'}
            </button>
        </section>
    );
};

export default ReturnSummary;
