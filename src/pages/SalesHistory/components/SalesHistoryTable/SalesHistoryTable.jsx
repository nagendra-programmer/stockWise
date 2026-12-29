
import { useNavigate } from 'react-router-dom';

import './SalesHistoryTable.css';

const SalesHistoryTable = ({ salesOrders }) => {
    const navigate = useNavigate();

    if (salesOrders.length === 0) {
        return (
            <div className="sales-history-empty">
                No sales transactions found.
            </div>
        );
    }

    return (
        <section className="sales-history-table-section">
            <div className="sales-history-table-header">
                <h2>Previous Sales</h2>
                <span>{salesOrders.length} transactions</span>
            </div>

            <div className="sales-history-table-wrapper">
                <table className="sales-history-table">
                    <thead>
                        <tr>
                            <th>Order Number</th>
                            <th>Customer</th>
                            <th>Sale Date</th>
                            <th>Items</th>
                            <th>Total Amount</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {salesOrders.map(order => (
                            <tr key={order.id}>
                                <td>
                                    <strong>{order.sales_order_number}</strong>
                                </td>

                                <td>
                                    {order.customer_name || 'Walk-in Customer'}
                                    <span className="sales-history-phone">
                                        {order.customer_phone || '-'}
                                    </span>
                                </td>

                                <td>
                                    {new Date(order.sale_date).toLocaleDateString('en-IN')}
                                </td>

                                <td>{order.item_count}</td>

                                <td>
                                    <strong>
                                        ₹{Number(order.total_amount).toFixed(2)}
                                    </strong>
                                </td>

                                <td>
                                    <button
                                        type="button"
                                        className="sales-history-view-button"
                                        onClick={() =>
                                            navigate(`/sales-history/${order.id}`)
                                        }
                                    >
                                        View Details
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
};

export default SalesHistoryTable;
