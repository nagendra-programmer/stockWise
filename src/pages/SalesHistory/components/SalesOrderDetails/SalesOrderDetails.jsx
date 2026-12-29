import { apiFetch } from '../../../../services/api.js';

import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import './SalesOrderDetails.css';

const SalesOrderDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [salesOrder, setSalesOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchSalesOrder = async () => {
            try {
                const response = await apiFetch(
                    `/api/sales/${id}`
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Failed to fetch sales order.');
                }

                setSalesOrder(data);

            } catch (error) {
                setError(error.message);

            } finally {
                setLoading(false);
            }
        };

        fetchSalesOrder();
    }, [id]);

    if (loading) {
        return <p>Loading sales order details...</p>;
    }

    if (error) {
        return <p className="sales-order-details-error">{error}</p>;
    }

    if (!salesOrder) return null;

    const order = salesOrder.salesOrder;
    const items = salesOrder.items;

    console.log('Sales order items:', items);

    return (
        <div className="sales-order-details-page">
            <div className="sales-order-details-header">
                <div>
                    <h1>Sales Order Details</h1>
                    <p>{order.sales_order_number}</p>
                </div>

                <button
                    type="button"
                    onClick={() => navigate('/sales-history')}
                >
                    Back to Sales History
                </button>
            </div>

            <section className="sales-order-info">
                <div>
                    <span>Customer</span>
                    <strong>{order.customer_name || 'Walk-in Customer'}</strong>
                </div>

                <div>
                    <span>Phone</span>
                    <strong>{order.customer_phone || '-'}</strong>
                </div>

                <div>
                    <span>Sale Date</span>
                    <strong>
                        {new Date(order.sale_date).toLocaleDateString('en-IN')}
                    </strong>
                </div>

                <div>
                    <span>Total Amount</span>
                    <strong>₹{Number(order.total_amount).toFixed(2)}</strong>
                </div>
            </section>

            <section className="sales-order-items-section">
                <h2>Purchased Products</h2>

                <div className="sales-order-items-wrapper">
                    <table className="sales-order-items-table">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Quantity</th>
                                <th>Unit Price</th>
                                <th>Subtotal</th>
                            </tr>
                        </thead>

                        <tbody>
                            {items.map(item => (
                                <tr key={item.product_id}>
                                    <td>
                                        <strong>{item.name}</strong>
                                        <span className="sales-order-product-details">
                                            {item.brand} · {item.model_number}
                                        </span>
                                    </td>

                                    <td>{item.quantity} {item.unit}</td>

                                    <td>₹{Number(item.unit_price).toFixed(2)}</td>

                                    <td>
                                        ₹{(
                                            Number(item.quantity) *
                                            Number(item.unit_price)
                                        ).toFixed(2)}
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

export default SalesOrderDetails;
