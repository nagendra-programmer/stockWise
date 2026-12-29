import { apiFetch } from '../../services/api.js';
import { useEffect, useState } from 'react';

import InventoryTable from './components/InventoryTable/InventoryTable';

import './Inventory.css';

const Inventory = () => {
    const [inventory, setInventory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchInventory = async () => {
            try {
                const response = await apiFetch('/api/inventory');

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Failed to fetch inventory.');
                }

                setInventory(data);

            } catch (error) {
                setError(error.message);

            } finally {
                setLoading(false);
            }
        };

        fetchInventory();
    }, []);

    return (
        <div className="inventory-page">

            <div className="inventory-header">
                <div>
                    <h1>Inventory</h1>
                    <p>Monitor your available stock.</p>
                </div>
            </div>

            {error && (
                <p className="inventory-error">{error}</p>
            )}

            {loading ? (
                <p className="inventory-message">Loading inventory...</p>
            ) : !error ? (
                <InventoryTable inventory={inventory} />
            ) : null}

        </div>
    );
};

export default Inventory;