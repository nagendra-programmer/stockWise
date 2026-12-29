import { Link } from 'react-router-dom';
import './SuppliersTable.css';

const SuppliersTable = ({ suppliers, totalSuppliers, onStatusChange, onDelete }) => (
    <>
        <div className="suppliers-table-container">
            <table className="suppliers-table">
                <thead><tr><th>Supplier Name</th><th>Contact Person</th><th>Email</th><th>Phone</th><th>Address</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                    {suppliers.length === 0 ? (
                        <tr><td colSpan="7" className="empty-message">{totalSuppliers === 0 ? 'No suppliers added yet.' : 'No matching suppliers found.'}</td></tr>
                    ) : suppliers.map((supplier) => (
                        <tr key={supplier.id}>
                            <td className="supplier-name">{supplier.name}</td><td>{supplier.contact_person || '-'}</td><td>{supplier.email || '-'}</td><td>{supplier.phone || '-'}</td><td>{supplier.address || '-'}</td>
                            <td><span className={supplier.is_active ? 'supplier-status active' : 'supplier-status inactive'}>{supplier.is_active ? 'Active' : 'Inactive'}</span></td>
                            <td><div className="supplier-actions">
                                <Link className="view-button" to={`/suppliers/${supplier.id}`}>View Details</Link>
                                <Link className="edit-button" to={`/suppliers/edit/${supplier.id}`}>Edit</Link>
                                <button className={supplier.is_active ? 'deactivate-button' : 'activate-button'} onClick={() => onStatusChange(supplier)}>{supplier.is_active ? 'Deactivate' : 'Activate'}</button>
                                <button className="delete-button" onClick={() => onDelete(supplier.id)}>Delete</button>
                            </div></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
        <div className="suppliers-count">Showing {suppliers.length} of {totalSuppliers} suppliers</div>
    </>
);

export default SuppliersTable;
