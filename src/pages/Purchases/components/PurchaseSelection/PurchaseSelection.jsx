
import './PurchaseSelection.css';

const PurchaseSelection = ({
    selectedItems,
    onRemoveItem,
    onQuantityChange,
    onProceed
}) => {
    if (selectedItems.length === 0) {
        return null;
    }

    const grandTotal = selectedItems.reduce(
        (total, item) =>
            total + Number(item.quantity || 0) * item.unit_price,
        0
    );

    return (
        <div className="purchase-selection-card">
            <div className="selection-header">
                <div>
                    <h2>Purchase Selection</h2>
                    <p>Review the products selected for purchase.</p>
                </div>

                <span>{selectedItems.length} Products</span>
            </div>

            <div className="selection-table-container">
                <table className="selection-table">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Supplier</th>
                            <th>Quantity</th>
                            <th>Unit Price</th>
                            <th>Estimated Total</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {selectedItems.map((item) => (
                            <tr key={item.product_id}>
                                <td>
                                    <strong>{item.product_name}</strong>
                                    <span>{item.sku}</span>
                                </td>

                                <td>{item.supplier_name}</td>

                                <td>
                                    <input
                                        type="number"
                                        min="1"
                                        step="1"
                                        className="selection-quantity-input"
                                        value={item.quantity}
                                        onChange={(event) =>
                                            onQuantityChange(
                                                item.product_id,
                                                event.target.value
                                            )
                                        }
                                    />
                                </td>

                                <td>
                                    ₹{Number(item.unit_price).toFixed(2)}
                                </td>

                                <td>
                                    ₹{(
                                        Number(item.quantity || 0) * item.unit_price
                                    ).toFixed(2)}
                                </td>

                                <td>
                                    <button
                                        type="button"
                                        className="remove-selection-button"
                                        onClick={() =>
                                            onRemoveItem(item.product_id)
                                        }
                                    >
                                        Remove
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="selection-footer">
                <span>Estimated Grand Total</span>
                <strong>₹{grandTotal.toFixed(2)}</strong>
            </div>

            <div className="selection-proceed">
                <button
                    type="button"
                    onClick={onProceed}
                >
                    Proceed to Purchase
                </button>
            </div>
        </div>
    );
};

export default PurchaseSelection;
