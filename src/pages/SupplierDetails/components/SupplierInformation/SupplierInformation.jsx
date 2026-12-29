import './SupplierInformation.css';

const SupplierInformation = ({ supplier }) => (
    <section className="supplier-info-card">
        <h2>Supplier Information</h2>
        <p><strong>Contact Person:</strong> {supplier.contact_person || '-'}</p>
        <p><strong>Email:</strong> {supplier.email || '-'}</p>
        <p><strong>Phone:</strong> {supplier.phone || '-'}</p>
        <p><strong>Address:</strong> {supplier.address || '-'}</p>
        <p><strong>Status:</strong> {supplier.is_active ? 'Active' : 'Inactive'}</p>
    </section>
);

export default SupplierInformation;
