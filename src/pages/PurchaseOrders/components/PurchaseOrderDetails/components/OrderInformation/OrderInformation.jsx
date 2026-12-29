
const OrderInformation = ({
    purchaseOrder,
    updating,
    cancelling,
    onMarkAsOrdered,
    onCancelOrder
}) => {
    const formatDate = (date) => {
        if (!date) {
            return '-';
        }

        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            timeZone: 'UTC'
        });
    };

    const canCancel = [
        'Pending',
        'Ordered',
        'Partially Received'
    ].includes(purchaseOrder.status);

    return (
        <div className="purchase-details-card">

            <h2>Order Information</h2>

            <div className="purchase-details-grid">

                <div>
                    <label>Purchase Order Number</label>
                    <p>{purchaseOrder.purchase_order_number}</p>
                </div>

                <div>
                    <label>Order Date</label>
                    <p>{formatDate(purchaseOrder.order_date)}</p>
                </div>

                <div>
                    <label>Expected Delivery Date</label>
                    <p>{formatDate(purchaseOrder.expected_delivery_date)}</p>
                </div>

                <div>
                    <label>Status</label>
                    <p>
                        <span
                            className={`purchase-status-badge ${purchaseOrder.status
                                .toLowerCase()
                                .replaceAll(' ', '-')}`}
                        >
                            {purchaseOrder.status}
                        </span>
                    </p>
                </div>

            </div>

            <div className="purchase-order-actions">

                {purchaseOrder.status === 'Pending' && (
                    <button
                        className="mark-as-ordered-button"
                        onClick={onMarkAsOrdered}
                        disabled={updating || cancelling}
                    >
                        {updating ? 'Updating...' : 'Mark as Ordered'}
                    </button>
                )}

                {canCancel && (
                    <button
                        className="cancel-purchase-order-button"
                        onClick={onCancelOrder}
                        disabled={updating || cancelling}
                    >
                        {cancelling ? 'Cancelling...' : 'Cancel Order'}
                    </button>
                )}

            </div>

        </div>
    );
};

export default OrderInformation;
