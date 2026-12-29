import './SupplierProductsTable.css';

const SupplierProductsTable = ({ products, onEdit, onRemove }) => (
    <>
        <div className="supplier-products-table-container">
            <table className="supplier-products-table">
                <thead><tr><th>Product</th><th>Brand</th><th>Model</th><th>SKU</th><th>Supplier Price</th><th>Delivery Days</th><th>Actions</th></tr></thead>
                <tbody>
                    {products.length === 0 ? (
                        <tr><td colSpan="7" className="empty-message">No products offered by this supplier yet.</td></tr>
                    ) : products.map((product) => (
                        <tr key={product.id}>
                            <td>{product.name}</td><td>{product.brand}</td><td>{product.model_number}</td><td>{product.sku}</td>
                            <td>₹{Number(product.supplier_price).toLocaleString('en-IN')}</td><td>{product.delivery_days} days</td>
                            <td><div className="offer-actions">
                                <button className="edit-offer-button" onClick={() => onEdit(product)}>Edit</button>
                                <button className="remove-offer-button" onClick={() => onRemove(product)}>Remove</button>
                            </div></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
        <p className="supplier-products-count">{products.length} products offered</p>
    </>
);

export default SupplierProductsTable;
