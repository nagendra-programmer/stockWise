
import './SupplierOrderReview.css';

const SupplierOrderReview = ({ supplier, items }) => {
    const totalAmount = items.reduce(
        (total, item) =>
            total + Number(item.quantity) * Number(item.unit_price),
        0
    );

    // Calculate delivery date using the maximum delivery time.
    const deliveryDays = Math.max(
        ...items.map((item) => Number(item.delivery_days) || 0)
    );

    const expectedDate = new Date();
    expectedDate.setDate(expectedDate.getDate() + deliveryDays);

    const expectedDeliveryDate = expectedDate.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });

    return (
        <div className="supplier-order-review">
            <div className="supplier-order-header">
                <div>
                    <h3>{supplier.supplier_name}</h3>
                    <p>{supplier.contact_person || 'Contact person not provided'}</p>
                    <p>{supplier.phone || 'Phone not provided'}</p>
                </div>

                <span>{items.length} Products</span>
            </div>

            <div className="supplier-order-table-container">
                <table className="supplier-order-table">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Quantity</th>
                            <th>Unit Price</th>
                            <th>Total</th>
                        </tr>
                    </thead>

                    <tbody>
                        {items.map((item) => (
                            <tr key={item.product_id}>
                                <td>
                                    <strong>{item.product_name}</strong>
                                    <span>{item.sku}</span>
                                </td>

                                <td>{item.quantity}</td>

                                <td>
                                    ₹{Number(item.unit_price).toFixed(2)}
                                </td>

                                <td>
                                    ₹{(
                                        Number(item.quantity) *
                                        Number(item.unit_price)
                                    ).toFixed(2)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="supplier-order-footer">
                <div>
                    <span>Expected Delivery Date</span>
                    <strong>{expectedDeliveryDate}</strong>
                </div>

                <div className="supplier-order-total">
                    <span>Order Total</span>
                    <strong>₹{totalAmount.toFixed(2)}</strong>
                </div>
            </div>
        </div>
    );
};

export default SupplierOrderReview;
