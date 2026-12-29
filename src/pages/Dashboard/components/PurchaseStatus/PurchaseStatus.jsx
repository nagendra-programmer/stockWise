
import './PurchaseStatus.css';

const PurchaseStatus = ({ purchases }) => {
    const statuses = [
        {
            title: 'Pending',
            value: purchases.pending_orders
        },
        {
            title: 'Ordered',
            value: purchases.ordered_orders
        },
        {
            title: 'Partially Received',
            value: purchases.partially_received_orders
        },
        {
            title: 'Received',
            value: purchases.received_orders
        },
        {
            title: 'Cancelled',
            value: purchases.cancelled_orders
        }
    ];

    return (
        <section className="purchase-status-section">
            <h2>Purchase Order Status</h2>

            <div className="purchase-status-cards">
                {statuses.map((status) => (
                    <div className="purchase-status-card" key={status.title}>
                        <p>{status.title}</p>
                        <h3>{Number(status.value).toLocaleString('en-IN')}</h3>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default PurchaseStatus;
