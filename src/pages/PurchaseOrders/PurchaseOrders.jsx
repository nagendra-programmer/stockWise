import { apiFetch } from '../../services/api.js';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import './PurchaseOrders.css';

const PurchaseOrders = () => {
    const [purchaseOrders, setPurchaseOrders] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const navigate = useNavigate();

    // Fetch all purchase orders
    const fetchPurchaseOrders = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await apiFetch(
                '/api/purchases'
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Failed to fetch purchase orders.'
                );
            }

            setPurchaseOrders(data);

        } catch (error) {
            console.error('Error fetching purchase orders:', error);
            setError('Unable to load purchase orders. Please try again.');

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPurchaseOrders();
    }, []);

    // Format date
    const formatDate = (date) => {
        if (!date) {
            return '-';
        }

        const dateString = typeof date === 'string'
            ? date.split('T')[0]
            : date.toISOString().split('T')[0];

        const [year, month, day] = dateString.split('-');

        const formattedDate = new Date(
            Number(year),
            Number(month) - 1,
            Number(day) + 1
        );

        return formattedDate.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    // Search and filter purchase orders
    const filteredOrders = purchaseOrders.filter((order) => {
        const search = searchTerm.toLowerCase();

        const matchesSearch =
            order.purchase_order_number.toLowerCase().includes(search) ||
            order.supplier_name.toLowerCase().includes(search);

        const matchesStatus =
            statusFilter === 'All' ||
            order.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    return (
        <div className="purchase-orders-page">

            {/* Page Header */}
            <div className="purchase-orders-header">
                <div>
                    <h1>Purchase Orders</h1>
                    <p>View and manage your purchase orders.</p>
                </div>
            </div>

            {/* Search and Filter */}
            <div className="purchase-orders-toolbar">

                <input
                    type="text"
                    placeholder="Search by PO number or supplier..."
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                />

                <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                >
                    <option value="All">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Ordered">Ordered</option>
                    <option value="Partially Received">Partially Received</option>
                    <option value="Received">Received</option>
                    <option value="Cancelled">Cancelled</option>
                </select>

            </div>

            {/* Purchase Orders Table */}
            <div className="purchase-orders-table-container">

                <table className="purchase-orders-table">

                    <thead>
                        <tr>
                            <th>PO Number</th>
                            <th>Supplier</th>
                            <th>Order Date</th>
                            <th>Expected Delivery</th>
                            <th>Items</th>
                            <th>Total Amount</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>

                        {loading ? (

                            <tr>
                                <td colSpan="8" className="empty-message">
                                    Loading purchase orders...
                                </td>
                            </tr>

                        ) : error ? (

                            <tr>
                                <td colSpan="8" className="empty-message error-message">
                                    {error}
                                </td>
                            </tr>

                        ) : purchaseOrders.length === 0 ? (

                            <tr>
                                <td colSpan="8" className="empty-message">
                                    No purchase orders created yet.
                                </td>
                            </tr>

                        ) : filteredOrders.length === 0 ? (

                            <tr>
                                <td colSpan="8" className="empty-message">
                                    No matching purchase orders found.
                                </td>
                            </tr>

                        ) : (

                            filteredOrders.map((order) => (

                                <tr key={order.id}>

                                    <td className="purchase-order-number">
                                        {order.purchase_order_number}
                                    </td>

                                    <td>{order.supplier_name}</td>

                                    <td>{formatDate(order.order_date)}</td>

                                    <td>{formatDate(order.expected_delivery_date)}</td>

                                    <td>{order.total_items}</td>

                                    <td>
                                        ₹{Number(order.total_amount).toLocaleString('en-IN', {
                                            minimumFractionDigits: 2
                                        })}
                                    </td>

                                    <td>
                                        <span
                                            className={`purchase-status-badge ${order.status
                                                .toLowerCase()
                                                .replaceAll(' ', '-')}`}
                                        >
                                            {order.status}
                                        </span>
                                    </td>

                                    <td>
                                        <button
                                            className="view-order-button"
                                            onClick={() => navigate(`/purchase-orders/${order.id}`)}
                                        >
                                            View
                                        </button>
                                    </td>

                                </tr>

                            ))

                        )}

                    </tbody>

                </table>

            </div>

            <div className="purchase-orders-count">
                Showing {filteredOrders.length} of {purchaseOrders.length} purchase orders
            </div>

        </div>
    );
};

export default PurchaseOrders;
