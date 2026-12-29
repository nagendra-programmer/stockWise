
import './ProductSearch.css';

const ProductSearch = ({
    products,
    searchTerm,
    setSearchTerm,
    selectedProduct,
    setSelectedProduct,
    quantity,
    setQuantity,
    loadingProducts,
    onCompare,
    loadingSuppliers,
    onResetComparison
}) => {

    // Filter products based on search term.
    const filteredProducts = products.filter((product) => {
        const search = searchTerm.toLowerCase();

        return (
            product.name.toLowerCase().includes(search) ||
            product.brand.toLowerCase().includes(search) ||
            product.model_number.toLowerCase().includes(search) ||
            product.sku.toLowerCase().includes(search)
        );
    });

    return (
        <>
            <h2>Compare Supplier Prices</h2>

            <p className="section-description">
                Select a product and enter the quantity to compare available suppliers.
            </p>

            <div className="purchase-form">
                <div className="purchase-form-group">
                    <label htmlFor="product-search">Search Product</label>

                    <input
                        id="product-search"
                        type="text"
                        placeholder="Search by name, brand, model or SKU"
                        value={searchTerm}
                        onChange={(event) => {
                            setSearchTerm(event.target.value);
                            setSelectedProduct(null);
                            onResetComparison();
                        }}
                        autoComplete="off"
                    />

                    {searchTerm && !selectedProduct && (
                        <div className="product-search-results">
                            {loadingProducts ? (
                                <p>Loading products...</p>
                            ) : filteredProducts.length === 0 ? (
                                <p>No matching products found.</p>
                            ) : (
                                filteredProducts.map((product) => (
                                    <button
                                        type="button"
                                        key={product.id}
                                        className="product-search-option"
                                        onClick={() => {
                                            setSelectedProduct(product);
                                            setSearchTerm(
                                                `${product.name} - ${product.brand} (${product.model_number})`
                                            );
                                            onResetComparison();
                                        }}
                                    >
                                        <strong>{product.name}</strong>

                                        <span>
                                            {product.brand} · {product.model_number} · {product.sku}
                                        </span>
                                    </button>
                                ))
                            )}
                        </div>
                    )}
                </div>

                <div className="purchase-form-group quantity-group">
                    <label htmlFor="purchase-quantity">Required Quantity</label>

                    <input
                        id="purchase-quantity"
                        type="number"
                        min="1"
                        step="1"
                        value={quantity}
                        onChange={(event) => {
                            setQuantity(event.target.value);
                            onResetComparison();
                        }}
                    />
                </div>

                <button
                    type="button"
                    className="compare-button"
                    onClick={onCompare}
                    disabled={!selectedProduct || loadingSuppliers}
                >
                    {loadingSuppliers ? 'Comparing...' : 'Compare Suppliers'}
                </button>
            </div>

            {selectedProduct && (
                <div className="selected-product">
                    <h3>Selected Product</h3>

                    <p>
                        <strong>{selectedProduct.name}</strong>
                        <span>
                            {selectedProduct.brand} · {selectedProduct.model_number}
                        </span>
                        <span>SKU: {selectedProduct.sku}</span>
                    </p>
                </div>
            )}
        </>
    );
};

export default ProductSearch;
