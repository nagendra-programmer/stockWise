import { apiFetch } from '../../../../services/api.js';

import { useState } from 'react';

import './SalesOrderSearch.css';

const SalesOrderSearch = ({
    salesOrder,
    onSalesOrderFound,
    onReturnItemsChange,
    loading,
    setLoading,
    setError,
    setSuccess
}) => {
    const [orderNumber, setOrderNumber] = useState('');

    const searchSalesOrder = async (event) => {
        event.preventDefault();

        if (!orderNumber.trim()) {
            setError('Please enter a sales order number.');
            return;
        }

        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const response = await apiFetch(
                `/api/sales/number/${encodeURIComponent(orderNumber.trim())}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to find sales order.');
            }

            onSalesOrderFound(data);
            onReturnItemsChange([]);

        } catch (error) {
            onSalesOrderFound(null);
            onReturnItemsChange([]);
            setError(error.message);

        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="sales-order-search-section">
            <div className="sales-order-search-header">
                <h2>Find Sales Order</h2>
                <p>Enter the sales order number to find purchased products.</p>
            </div>

            <form
                className="sales-order-search-form"
                onSubmit={searchSalesOrder}
            >
                <input
                    type="text"
                    placeholder="Enter sales order number"
                    value={orderNumber}
                    onChange={event => setOrderNumber(event.target.value)}
                />

                <button type="submit" disabled={loading}>
                    {loading ? 'Searching...' : 'Search Order'}
                </button>
            </form>

            {salesOrder && (
                <div className="found-sales-order">
                    <strong>Order Found:</strong>
                    <span>{salesOrder.salesOrder.sales_order_number}</span>
                </div>
            )}
        </section>
    );
};

export default SalesOrderSearch;
