
import './SupplierComparison.css';

const SupplierComparison = ({
    suppliers,
    selectedProduct,
    hasCompared,
    loadingSuppliers,
    onChooseSupplier
}) => {

    if (!loadingSuppliers && !hasCompared) {
        return null;
    }

    return (
        <div className="purchase-results-card">

            {loadingSuppliers && (
                <p>Finding available suppliers...</p>
            )}

            {!loadingSuppliers && hasCompared && suppliers.length > 0 && (
                <>
                    <div className="results-header">
                        <div>
                            <h2>Available Suppliers</h2>

                            <p className="section-description">
                                {suppliers.length} supplier(s) found for {selectedProduct.name}.
                            </p>
                        </div>
                    </div>

                    <div className="supplier-comparison-table-container">
                        <table className="supplier-comparison-table">
                            <thead>
                                <tr>
                                    <th>Supplier</th>
                                    <th>Contact Person</th>
                                    <th>Phone</th>
                                    <th>Price / Unit</th>
                                    <th>Delivery</th>
                                    <th>Estimated Total</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {suppliers.map((supplier) => (
                                    <tr key={supplier.supplier_id}>
                                        <td>
                                            <strong>{supplier.supplier_name}</strong>
                                        </td>

                                        <td>{supplier.contact_person || '-'}</td>
                                        <td>{supplier.phone || '-'}</td>

                                        <td>
                                            ₹{Number(supplier.supplier_price).toLocaleString('en-IN')}
                                        </td>

                                        <td>{supplier.delivery_days} days</td>

                                        <td>
                                            <strong>
                                                ₹{Number(supplier.estimated_total).toLocaleString('en-IN')}
                                            </strong>
                                        </td>

                                        <td>
                                            <button
                                                type="button"
                                                className="choose-supplier-button"
                                                onClick={() => onChooseSupplier(supplier)}
                                            >
                                                Choose Supplier
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}

            {!loadingSuppliers && hasCompared && suppliers.length === 0 && (
                <div className="empty-suppliers">
                    <h3>No Suppliers Found</h3>

                    <p>
                        No active suppliers currently offer this product.
                        You can add an offer from the supplier details page.
                    </p>
                </div>
            )}

        </div>
    );
};

export default SupplierComparison;
