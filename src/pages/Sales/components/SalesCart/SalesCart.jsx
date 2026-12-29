
import './SalesCart.css';

const SalesCart = ({
    cartItems,
    onUpdateItem,
    onRemoveItem,
    totalAmount
}) => {
    return (
        <section className="sales-cart-section">

            <div className="sales-cart-header">
                <div>
                    <h2>Sales Cart</h2>
                    <p>Review products and update quantities or prices.</p>
                </div>

                <div className="sales-cart-header-meta">
                    <span>{cartItems.length} products</span>

                    <div className="sales-cart-total">
                        <span>Cart Total</span>
                        <strong>₹{totalAmount.toFixed(2)}</strong>
                    </div>
                </div>
            </div>

            {cartItems.length === 0 ? (
                <p className="empty-sales-cart">
                    No products added yet. Search and add products above.
                </p>
            ) : (
                <div className="sales-cart-table-wrapper">
                    <table className="sales-cart-table">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Available Stock</th>
                                <th>Quantity</th>
                                <th>Unit Price (₹)</th>
                                <th>Line Total (₹)</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {cartItems.map(item => (
                                <tr key={item.product_id}>
                                    <td>
                                        <strong>{item.name}</strong>
                                        <span className="cart-product-details">
                                            {item.brand} · {item.model_number}
                                        </span>
                                    </td>

                                    <td>
                                        {item.available_quantity} {item.unit}
                                    </td>

                                    <td>
                                        <input
                                            type="number"
                                            min="1"
                                            max={item.available_quantity}
                                            value={item.quantity}
                                            onChange={event =>
                                                onUpdateItem(
                                                    item.product_id,
                                                    'quantity',
                                                    event.target.value
                                                )
                                            }
                                        />
                                    </td>

                                    <td>
                                        <input
                                            type="number"
                                            min="0.01"
                                            step="0.01"
                                            value={item.unit_price}
                                            onChange={event =>
                                                onUpdateItem(
                                                    item.product_id,
                                                    'unit_price',
                                                    event.target.value
                                                )
                                            }
                                        />
                                    </td>

                                    <td>
                                        <strong>
                                            ₹{(
                                                Number(item.quantity) *
                                                Number(item.unit_price)
                                            ).toFixed(2)}
                                        </strong>
                                    </td>

                                    <td>
                                        <button
                                            type="button"
                                            className="remove-cart-item"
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
            )}

        </section>
    );
};

export default SalesCart;
