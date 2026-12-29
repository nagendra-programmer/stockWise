import { apiFetch } from '../../services/api.js';

import { useEffect, useState } from 'react';

import SummaryCards from './components/SummaryCards/SummaryCards';
import PurchaseStatus from './components/PurchaseStatus/PurchaseStatus';
import SalesOverview from './components/SalesOverview/SalesOverview';
import RecentTransactions from './components/RecentTransactions/RecentTransactions';

import './Dashboard.css';

const Dashboard = () => {
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const response = await apiFetch(
                    '/api/dashboard'
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || 'Failed to fetch dashboard data.'
                    );
                }

                setDashboardData(data);

            } catch (error) {
                setError(error.message);

            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    return (
        <div className="dashboard-page">

            <div className="dashboard-header">
                <div>
                    <h1>Dashboard</h1>
                    <p>Overview of your inventory and business activities.</p>
                </div>
            </div>

            {error && (
                <p className="dashboard-error">{error}</p>
            )}

            {loading ? (
                <p className="dashboard-message">Loading dashboard...</p>
            ) : !error && dashboardData ? (
                <>
                    <SummaryCards dashboardData={dashboardData} />

                    <PurchaseStatus purchases={dashboardData.purchases} />

                    <SalesOverview sales={dashboardData.sales} />

                    <RecentTransactions recent={dashboardData.recent} />
                </>
            ) : null}

        </div>
    );
};

export default Dashboard;
