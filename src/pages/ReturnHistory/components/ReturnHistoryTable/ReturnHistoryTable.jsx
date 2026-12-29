
import { useNavigate } from 'react-router-dom';

import './ReturnHistoryTable.css';

const ReturnsHistoryTable = ({ returns }) => {
    const navigate = useNavigate();

    if (returns.length === 0) {
        return <p className="no-returns-message">No returns found.</p>;
    }

    return (
        <div className="returns-history-table-wrapper">
            <table className="returns-history-table">
                <thead>
                    <tr>
                        <th>Return Number</th>
                        <th>Sales Order</th>
                        <th>Return Date</th>
                        <th>Items</th>
                        <th>Refund Amount</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody>
                    {returns.map(returnItem => (
                        <tr key={returnItem.id}>
                            <td>{returnItem.return_number}</td>
                            <td>{returnItem.sales_order_number}</td>
                            <td>
                                {new Date(returnItem.return_date).toLocaleDateString('en-IN')}
                            </td>
                            <td>{returnItem.item_count}</td>
                            <td>
                                ₹{Number(returnItem.total_refund_amount).toFixed(2)}
                            </td>
                            <td>
                                <button
                                    type="button"
                                    onClick={() => navigate(`/returns-history/${returnItem.id}`)}
                                >
                                    View Details
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ReturnsHistoryTable;
