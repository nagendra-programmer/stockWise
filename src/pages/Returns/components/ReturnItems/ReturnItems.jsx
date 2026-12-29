
import './ReturnItems.css';

const ReturnItems = ({
    items,
    returnItems,
    onReturnItemsChange
}) => {
    const updateReturnQuantity = (productId, value) => {
        const quantity = Number(value);

        const selectedItem = items.find(
            item => item.product_id === productId
        );

        if (!selectedItem) return;

        if (
            value !== '' &&
            (!Number.isInteger(quantity) ||
                quantity < 0 ||
                quantity > Number(selectedItem.remaining_quantity))
        ) {
            return;
        }

        const updatedItems = returnItems.filter(
            item => item.product_id !== productId
        );

        if (quantity > 0) {
            console.log('Selected product:', selectedItem);
            updatedItems.push({
                product_id: productId,
                quantity,
                unit_price: Number(selectedItem.unit_price)
            });
        }

        onReturnItemsChange(updatedItems);
    };

    const getReturnQuantity = (productId) => {
        const selectedItem = returnItems.find(
            item => item.product_id === productId
        );

        return selectedItem ? selectedItem.quantity : '';
    };

    return (
        <section className="return-items-section">
            <div className="return-items-header">
                <div>
                    <h2>Purchased Products</h2>
                    <p>Select the quantities to return.</p>
                </div>
            </div>

            <div className="return-items-table-wrapper">
                <table className="return-items-table">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Purchased</th>
                            <th>Already Returned</th>
                            <th>Returnable</th>
                            <th>Return Quantity</th>
                            <th>Unit Price (₹)</th>
                        </tr>
                    </thead>

                    <tbody>
                        {items.map(item => (
                            <tr key={item.product_id}>
                                <td>
                                    <strong>{item.name}</strong>
                                    <span className="return-product-details">
                                        {item.brand} · {item.model_number}
                                    </span>
                                </td>

                                <td>{item.sold_quantity} {item.unit}</td>

                                <td>{item.returned_quantity}</td>

                                <td>
                                    <strong>
                                        {item.remaining_quantity}
                                    </strong>
                                </td>

                                <td>
                                    {Number(item.remaining_quantity) > 0 ? (
                                        <input
                                            type="number"
                                            min="0"
                                            max={item.remaining_quantity}
                                            step="1"
                                            placeholder="0"
                                            value={getReturnQuantity(item.product_id)}
                                            onChange={event =>
                                                updateReturnQuantity(
                                                    item.product_id,
                                                    event.target.value
                                                )
                                            }
                                        />
                                    ) : (
                                        <span className="fully-returned">
                                            Fully returned
                                        </span>
                                    )}
                                </td>

                                <td>
                                    ₹{Number(item.unit_price).toFixed(2)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
};

export default ReturnItems;
