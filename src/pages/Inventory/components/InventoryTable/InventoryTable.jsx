
import { useState } from 'react';

import './InventoryTable.css';

const InventoryTable = ({ inventory }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [stockFilter, setStockFilter] = useState('All');

    const getStockStatus = (quantity) => {
        if (quantity === 0) {
            return 'Out of Stock';
        }

        if (quantity <= 5) {
            return 'Low Stock';
        }

        return 'In Stock';
    };

    // Apply search and stock-status filters
    const filteredInventory = inventory.filter(product => {
        const searchValue = searchTerm.toLowerCase();

        const matchesSearch =
            product.product_name.toLowerCase().includes(searchValue) ||
            product.brand.toLowerCase().includes(searchValue) ||
            product.model_number.toLowerCase().includes(searchValue) ||
            product.sku.toLowerCase().includes(searchValue);

        const status = getStockStatus(Number(product.quantity_on_hand));

        const matchesStock =
            stockFilter === 'All' || status === stockFilter;

        return matchesSearch && matchesStock;
    });

    const formatDate = (date) => {
        return new Date(date).toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    return (
        <div className="inventory-table-section">

            <div className="inventory-toolbar">
                <input
                    type="text"
                    placeholder="Search by name, brand, model or SKU..."
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                />

                <select
                    value={stockFilter}
                    onChange={(event) => setStockFilter(event.target.value)}
                >
                    <option value="All">All Stock</option>
                    <option value="In Stock">In Stock</option>
                    <option value="Low Stock">Low Stock</option>
                    <option value="Out of Stock">Out of Stock</option>
                </select>
            </div>

            <div className="inventory-table-container">

                <table className="inventory-table">

                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Brand</th>
                            <th>Model</th>
                            <th>SKU</th>
                            <th>Category</th>
                            <th>Unit</th>
                            <th>Available Stock</th>
                            <th>Status</th>
                            <th>Last Updated</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredInventory.length > 0 ? (
                            filteredInventory.map(product => {
                                const quantity = Number(product.quantity_on_hand);
                                const status = getStockStatus(quantity);

                                return (
                                    <tr key={product.product_id}>
                                        <td className="inventory-product-name">
                                            {product.product_name}
                                        </td>

                                        <td>{product.brand}</td>
                                        <td>{product.model_number}</td>
                                        <td className="inventory-sku">{product.sku}</td>
                                        <td>{product.category}</td>
                                        <td>{product.unit}</td>

                                        <td className="inventory-quantity">
                                            {quantity}
                                        </td>

                                        <td>
                                            <span
                                                className={`inventory-status-badge ${status
                                                    .toLowerCase()
                                                    .replaceAll(' ', '-')}`}
                                            >
                                                {status}
                                            </span>
                                        </td>

                                        <td>{formatDate(product.last_updated)}</td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan="9" className="inventory-empty">
                                    {inventory.length === 0
                                        ? 'No inventory records found.'
                                        : 'No matching products found.'}
                                </td>
                            </tr>
                        )}
                    </tbody>

                </table>

            </div>

            <p className="inventory-count">
                Showing {filteredInventory.length} of {inventory.length} products
            </p>

        </div>
    );
};

export default InventoryTable;
