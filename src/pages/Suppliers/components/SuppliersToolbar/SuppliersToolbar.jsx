import './SuppliersToolbar.css';

const SuppliersToolbar = ({ searchTerm, onSearchChange, statusFilter, onStatusChange }) => (
    <div className="suppliers-toolbar">
        <input type="text" placeholder="Search by name, contact, email or phone..." value={searchTerm} onChange={(event) => onSearchChange(event.target.value)}/>
        <select value={statusFilter} onChange={(event) => onStatusChange(event.target.value)}>
            <option value="All">All Suppliers</option><option value="Active">Active</option><option value="Inactive">Inactive</option>
        </select>
    </div>
);

export default SuppliersToolbar;
