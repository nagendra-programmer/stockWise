
import { useState } from 'react';

const SupplierProductForm = ({
    products,
    selectedProduct,
    initialData,
    mode,
    onSubmit,
    onCancel,
    submitting
}) => {
    const [formData, setFormData] = useState(initialData);

    const handleSubmit = (event) => {
        event.preventDefault();
        onSubmit(formData);
    };

    return (
        <form className="offer-form" onSubmit={handleSubmit}>

            <h3>
                {mode === 'add' ? 'Add Product Offer' : 'Edit Product Offer'}
            </h3>

            <div className="offer-form-fields">

                <div className="offer-form-group">
                    <label>Product</label>

                    {mode === 'add' ? (
                        <select
                            value={formData.product_id}
                            onChange={(event) =>
                                setFormData({
                                    ...formData,
                                    product_id: event.target.value
                                })
                            }
                            required
                        >
                            <option value="">Select Product</option>

                            {products.map((product) => (
                                <option key={product.id} value={product.id}>
                                    {product.name} - {product.brand} ({product.model_number})
                                </option>
                            ))}
                        </select>
                    ) : (
                        <input
                            type="text"
                            value={`${selectedProduct.name} - ${selectedProduct.brand} (${selectedProduct.model_number})`}
                            disabled
                        />
                    )}
                </div>

                <div className="offer-form-group">
                    <label>Supplier Price (₹)</label>

                    <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={formData.supplier_price}
                        onChange={(event) =>
                            setFormData({
                                ...formData,
                                supplier_price: event.target.value
                            })
                        }
                        placeholder="Enter supplier price"
                        required
                    />
                </div>

                <div className="offer-form-group">
                    <label>Estimated Delivery (Days)</label>

                    <input
                        type="number"
                        min="0"
                        step="1"
                        value={formData.delivery_days}
                        onChange={(event) =>
                            setFormData({
                                ...formData,
                                delivery_days: event.target.value
                            })
                        }
                        placeholder="Enter delivery days"
                        required
                    />
                </div>

            </div>

            <div className="offer-form-actions">
                <button
                    type="submit"
                    className="save-offer-button"
                    disabled={submitting || (mode === 'add' && products.length === 0)}
                >
                    {submitting
                        ? 'Saving...'
                        : mode === 'add'
                            ? 'Add Offer'
                            : 'Save Changes'}
                </button>

                <button
                    type="button"
                    className="cancel-offer-button"
                    onClick={onCancel}
                    disabled={submitting}
                >
                    Cancel
                </button>
            </div>

        </form>
    );
};

export default SupplierProductForm;
