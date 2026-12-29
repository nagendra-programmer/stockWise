import { apiFetch } from '../../../../services/api.js';

import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import './ReturnDetails.css';

const ReturnDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [salesReturn, setSalesReturn] = useState(null);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchReturnDetails = async () => {
            try {
                const response = await apiFetch(
                    `/api/sales-returns/${id}`
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || 'Failed to fetch return details.'
                    );
                }

                setSalesReturn(data.salesReturn);
                setItems(data.items);

            } catch (error) {
                setError(error.message);

            } finally {
                setLoading(false);
            }
        };

        fetchReturnDetails();
    }, [id]);

    if (loading) {
        return <p>Loading return details...</p>;
    }

    if (error) {
        return <p className="return-details-error">{error}</p>;
    }

    if (!salesReturn) return null;

    return (
        <div className="return-details-page">
            <div className="return-details-header">
                <div>
                    <h1>Return Details</h1>
                    <p>{salesReturn.return_number}</p>
                </div>

                <button
                    type="button"
                    onClick={() => navigate('/returns-history')}
                >
                    Back to Returns History
                </button>
            </div>

            <section className="return-info">
                <div>
                    <span>Original Sales Order</span>
                    <strong>{salesReturn.sales_order_number}</strong>
                </div>

                <div>
                    <span>Return Date</span>
                    <strong>
                        {new Date(salesReturn.return_date).toLocaleDateString('en-IN')}
                    </strong>
                </div>

                <div>
                    <span>Total Refund</span>
                    <strong>
                        ₹{Number(salesReturn.total_refund_amount).toFixed(2)}
                    </strong>
                </div>
            </section>

            <section className="return-items-section">
                <h2>Returned Products</h2>

                <div className="return-items-wrapper">
                    <table className="return-items-table">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Quantity</th>
                                <th>Unit Price</th>
                                <th>Refund Amount</th>
                            </tr>
                        </thead>

                        <tbody>
                            {items.map(item => (
                                <tr key={item.product_id}>
                                    <td>
                                        <strong>{item.name}</strong>
                                        <span className="return-product-details">
                                            {item.brand} · {item.model_number}
                                        </span>
                                    </td>

                                    <td>{item.quantity} {item.unit}</td>

                                    <td>
                                        ₹{Number(item.unit_price).toFixed(2)}
                                    </td>

                                    <td>
                                        ₹{Number(item.subtotal).toFixed(2)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
};

export default ReturnDetails;
