
const SupplierInformation = ({ purchaseOrder }) => {
    return (
        <div className="purchase-details-card">

            <h2>Supplier Information</h2>

            <div className="purchase-details-grid">

                <div>
                    <label>Supplier Name</label>
                    <p>{purchaseOrder.supplier_name}</p>
                </div>

                <div>
                    <label>Contact Person</label>
                    <p>{purchaseOrder.contact_person || '-'}</p>
                </div>

                <div>
                    <label>Phone</label>
                    <p>{purchaseOrder.phone || '-'}</p>
                </div>

                <div>
                    <label>Email</label>
                    <p>{purchaseOrder.email || '-'}</p>
                </div>

            </div>

        </div>
    );
};

export default SupplierInformation;
