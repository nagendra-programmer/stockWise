import { apiFetch } from '../../services/api.js';

import { useEffect, useState } from 'react';

import SalesHistoryHeader from './components/SalesHistoryHeader/SalesHistoryHeader';
import SalesHistoryTable from './components/SalesHistoryTable/SalesHistoryTable';

import './SalesHistory.css';

const SalesHistory = () => {
    const [salesOrders, setSalesOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchSalesHistory = async () => {
            try {
                const response = await apiFetch(
                    '/api/sales/history'
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Failed to fetch sales history.');
                }

                setSalesOrders(data);

            } catch (error) {
                setError(error.message);

            } finally {
                setLoading(false);
            }
        };

        fetchSalesHistory();
    }, []);

    return (
        <div className="sales-history-page">
            <SalesHistoryHeader />

            {error && <p className="sales-history-error">{error}</p>}

            {loading ? (
                <p>Loading sales history...</p>
            ) : (
                !error && <SalesHistoryTable salesOrders={salesOrders} />
            )}
        </div>
    );
};

export default SalesHistory;
