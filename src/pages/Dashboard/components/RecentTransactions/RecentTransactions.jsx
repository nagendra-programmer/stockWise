
import './RecentTransactions.css';

const RecentTransactions = ({ recent }) => {
    const formatCurrency = (value) => {
        return `₹${Number(value).toLocaleString('en-IN', {
            maximumFractionDigits: 2
        })}`;
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    return (
        <section className="recent-transactions-section">
            <h2>Recent Transactions</h2>

            <div className="recent-transactions-grid">

                {/* Recent Purchases */}
                <div className="recent-transaction-card">
                    <h3>Purchase Orders</h3>

                    <div className="transaction-list">
                        {recent.purchases.map((purchase) => (
                            <div className="transaction-item" key={purchase.id}>
                                <div>
                                    <strong>{purchase.purchase_order_number}</strong>
                                    <p>{purchase.supplier_name}</p>
                                    <span>{formatDate(purchase.order_date)}</span>
                                </div>

                                <div className="transaction-item-right">
                                    <strong>{formatCurrency(purchase.total_amount)}</strong>
                                    <span className={`transaction-status ${purchase.status.toLowerCase().replaceAll(' ', '-')}`}>
                                        {purchase.status}
                                    </span>
                                </div>
                            </div>
                        ))}

                        {recent.purchases.length === 0 && (
                            <p className="no-transactions">No purchase orders found.</p>
                        )}
                    </div>
                </div>

                {/* Recent Sales */}
                <div className="recent-transaction-card">
                    <h3>Sales Orders</h3>

                    <div className="transaction-list">
                        {recent.sales.map((sale) => (
                            <div className="transaction-item" key={sale.id}>
                                <div>
                                    <strong>{sale.sales_order_number}</strong>
                                    <p>{sale.customer_name || 'Walk-in Customer'}</p>
                                    <span>{formatDate(sale.sale_date)}</span>
                                </div>

                                <strong>{formatCurrency(sale.total_amount)}</strong>
                            </div>
                        ))}

                        {recent.sales.length === 0 && (
                            <p className="no-transactions">No sales orders found.</p>
                        )}
                    </div>
                </div>

                {/* Recent Returns */}
                <div className="recent-transaction-card">
                    <h3>Sales Returns</h3>

                    <div className="transaction-list">
                        {recent.returns.map((item) => (
                            <div className="transaction-item" key={item.id}>
                                <div>
                                    <strong>{item.return_number}</strong>
                                    <p>{item.sales_order_number}</p>
                                    <span>{formatDate(item.return_date)}</span>
                                </div>

                                <strong>{formatCurrency(item.total_refund_amount)}</strong>
                            </div>
                        ))}

                        {recent.returns.length === 0 && (
                            <p className="no-transactions">No returns found.</p>
                        )}
                    </div>
                </div>

            </div>
        </section>
    );
};

export default RecentTransactions;
