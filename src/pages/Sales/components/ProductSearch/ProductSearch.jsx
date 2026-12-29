
import { useState } from 'react';

import './ProductSearch.css';

const ProductSearch = ({ products, onAddProduct }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredProducts = products.filter(product => {
        const searchValue = searchTerm.toLowerCase();

        return (
            product.name.toLowerCase().includes(searchValue) ||
            product.brand.toLowerCase().includes(searchValue) ||
            product.model_number.toLowerCase().includes(searchValue) ||
            product.sku.toLowerCase().includes(searchValue)
        );
    });

    return (
        <section className="product-search-section">

            <div className="product-search-header">
                <div>
                    <h2>Select Products</h2>
                    <p>Search and add products to the sale.</p>
                </div>

                <input
                    type="text"
                    placeholder="Search by name, brand, model or SKU..."
                    value={searchTerm}
                    onChange={event => setSearchTerm(event.target.value)}
                />
            </div>

            <div className="sales-product-list">

                {filteredProducts.length === 0 ? (
                    <p className="no-products-message">
                        No products found.
                    </p>
                ) : (
                    filteredProducts.map(product => {
                        const outOfStock = product.quantity_on_hand <= 0;
                        const priceNotSet = product.selling_price === null;

                        const disabled = outOfStock || priceNotSet;

                        return (
                            <div
                                className="sales-product-card"
                                key={product.id}
                            >
                                <div className="sales-product-info">
                                    <h3>{product.name}</h3>

                                    <p>
                                        {product.brand} · {product.model_number}
                                    </p>

                                    <span>SKU: {product.sku}</span>
                                </div>

                                <div className="sales-product-stock">
                                    <span>Available Stock</span>
                                    <strong>{product.quantity_on_hand} {product.unit}</strong>
                                </div>

                                <div className="sales-product-price">
                                    <span>Selling Price</span>
                                    <strong>
                                        {product.selling_price !== null
                                            ? `₹${Number(product.selling_price).toFixed(2)}`
                                            : 'Not Set'}
                                    </strong>
                                </div>

                                <button
                                    type="button"
                                    disabled={disabled}
                                    onClick={() => onAddProduct(product)}
                                >
                                    {outOfStock
                                        ? 'Out of Stock'
                                        : priceNotSet
                                            ? 'Set Price'
                                            : 'Add'}
                                </button>
                            </div>
                        );
                    })
                )}

            </div>

        </section>
    );
};

export default ProductSearch;
