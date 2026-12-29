
import './SalesSummary.css';

const SalesSummary = ({
    customerName,
    customerPhone,
    onCustomerNameChange,
    onCustomerPhoneChange,
    totalAmount,
    onConfirmSale,
    submitting,
    cartItems
}) => {
    return (
        <section className="sales-summary-section">

            <div className="sales-summary-header">
                <h2>Sale Summary</h2>
            </div>

            <div className="sales-customer-details">
                <div className="sales-form-group">
                    <label htmlFor="customer-name">
                        Customer Name (Optional)
                    </label>

                    <input
                        id="customer-name"
                        type="text"
                        placeholder="Enter customer name"
                        value={customerName}
                        onChange={event =>
                            onCustomerNameChange(event.target.value)
                        }
                    />
                </div>

                <div className="sales-form-group">
                    <label htmlFor="customer-phone">
                        Customer Phone (Optional)
                    </label>

                    <input
                        id="customer-phone"
                        type="tel"
                        placeholder="Enter customer phone"
                        value={customerPhone}
                        onChange={event =>
                            onCustomerPhoneChange(event.target.value)
                        }
                    />
                </div>
            </div>

            <div className="sales-total">
                <span>Total Amount</span>
                <strong>₹{totalAmount.toFixed(2)}</strong>
            </div>

            <div className="sales-confirm-action">
                <button
                    type="button"
                    onClick={onConfirmSale}
                    disabled={cartItems.length === 0 || submitting}
                >
                    {submitting ? 'Processing...' : 'Confirm Sale'}
                </button>
            </div>

        </section>
    );
};

export default SalesSummary;
