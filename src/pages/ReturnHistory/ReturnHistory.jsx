import { apiFetch } from '../../services/api.js';
import { useEffect, useState } from "react";

import ReturnHistoryHeader from "./components/ReturnHistoryHeader/ReturnHistoryHeader";
import ReturnHistoryTable from './components/ReturnHistoryTable/ReturnHistoryTable';

import "./ReturnHistory.css";


const ReturnsHistory = () => {
    const [returns, setReturns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchReturnsHistory = async () => {
            try {
                const response = await apiFetch(
                    '/api/sales-returns/history'
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || 'Failed to fetch returns history.'
                    );
                }

                setReturns(data);

            } catch (error) {
                setError(error.message);

            } finally {
                setLoading(false);
            }
        };

        fetchReturnsHistory();
    }, []);

    return (
        <div className="returns-history-page">
            <ReturnHistoryHeader />

            {loading && <p>Loading returns history...</p>}

            {error && (
                <p className="returns-history-error">{error}</p>
            )}

            {!loading && !error && (
                <ReturnHistoryTable returns={returns} />
            )}
        </div>
    );
};

export default ReturnsHistory;
