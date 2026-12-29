
import { useState } from 'react';

import ReturnsHeader from './components/ReturnsHeader/ReturnsHeader';
import SalesOrderSearch from './components/SalesOrderSearch/SalesOrderSearch';
import ReturnItems from './components/ReturnItems/ReturnItems';
import ReturnSummary from './components/ReturnSummary/ReturnSummary';

import './Returns.css';

const Returns = () => {
    const [salesOrder, setSalesOrder] = useState(null);
    const [returnItems, setReturnItems] = useState([]);

    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    return (
        <div className="returns-page">
            <ReturnsHeader />

            {error && <p className="returns-error">{error}</p>}
            {success && <p className="returns-success">{success}</p>}

            <SalesOrderSearch
                salesOrder={salesOrder}
                onSalesOrderFound={setSalesOrder}
                onReturnItemsChange={setReturnItems}
                loading={loading}
                setLoading={setLoading}
                setError={setError}
                setSuccess={setSuccess}
            />

            {salesOrder && (
                <>
                    <ReturnItems
                        items={salesOrder.items}
                        returnItems={returnItems}
                        onReturnItemsChange={setReturnItems}
                    />

                    <ReturnSummary
                        salesOrder={salesOrder.salesOrder}
                        returnItems={returnItems}
                        submitting={submitting}
                        setSubmitting={setSubmitting}
                        setError={setError}
                        setSuccess={setSuccess}
                        onReturnComplete={() => {
                            setSalesOrder(null);
                            setReturnItems([]);
                        }}
                    />
                </>
            )}
        </div>
    );
};

export default Returns;
