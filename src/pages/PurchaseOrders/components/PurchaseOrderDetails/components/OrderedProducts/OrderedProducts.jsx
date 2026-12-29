
import { useState } from 'react';

import ReceiveProducts from './components/ReceiveProducts/ReceiveProducts';

const OrderedProducts = ({
    purchaseOrder,
    onReceiveSuccess
}) => {
    const [receivedQuantities, setReceivedQuantities] = useState({});

    const canReceiveProducts = [
        'Ordered',
        'Partially Received'
    ].includes(purchaseOrder.status);

    const handleQuantityChange = (itemId, value) => {
        setReceivedQuantities((previousQuantities) => ({
            ...previousQuantities,
            [itemId]: value
        }));
    };

    const formatAmount = (amount) => {
        return Number(amount).toLocaleString('en-IN');
    };

    return (
        <div className="purchase-details-card">

            <h2>Ordered Products</h2>

            <div className="purchase-details-table-container">

                <table className="purchase-details-table">

                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>SKU</th>
                            <th>Unit</th>
                            <th>Ordered Qty</th>
                            <th>Received Qty</th>
                            <th>Remaining Qty</th>

                            {canReceiveProducts && (
                                <th>Receive Now</th>
                            )}

                            <th>Unit Price</th>
                            <th>Total</th>
                        </tr>
                    </thead>

                    <tbody>

                        {purchaseOrder.items.map((item) => {
                            const remainingQuantity =
                                Number(item.quantity) -
                                Number(item.received_quantity);

                            return (
                                <tr key={item.id}>

                                    <td>
                                        <strong>{item.product_name}</strong>

                                        <span className="purchase-product-description">
                                            {item.brand} | {item.model_number}
                                        </span>
                                    </td>

                                    <td>{item.sku}</td>

                                    <td>{item.unit}</td>

                                    <td>{item.quantity}</td>

                                    <td>{item.received_quantity}</td>

                                    <td>{remainingQuantity}</td>

                                    {canReceiveProducts && (
                                        <td>
                                            {remainingQuantity > 0 ? (
                                                <input
                                                    className="receive-quantity-input"
                                                    type="number"
                                                    min="0"
                                                    max={remainingQuantity}
                                                    step="1"
                                                    placeholder="Qty"
                                                    value={
                                                        receivedQuantities[item.id] ?? ''
                                                    }
                                                    onChange={(event) =>
                                                        handleQuantityChange(
                                                            item.id,
                                                            event.target.value
                                                        )
                                                    }
                                                />
                                            ) : (
                                                '-'
                                            )}
                                        </td>
                                    )}

                                    <td>
                                        ₹{formatAmount(item.unit_price)}
                                    </td>

                                    <td>
                                        ₹{formatAmount(item.total_price)}
                                    </td>

                                </tr>
                            );
                        })}

                    </tbody>

                </table>

            </div>

            {canReceiveProducts && (
                <ReceiveProducts
                    purchaseOrderId={purchaseOrder.id}
                    items={purchaseOrder.items}
                    receivedQuantities={receivedQuantities}
                    onReceiveSuccess={onReceiveSuccess}
                />
            )}

            <div className="purchase-details-total">
                <span>Total Amount</span>

                <strong>
                    ₹{Number(purchaseOrder.total_amount).toLocaleString('en-IN', {
                        minimumFractionDigits: 2
                    })}
                </strong>
            </div>

        </div>
    );
};

export default OrderedProducts;
