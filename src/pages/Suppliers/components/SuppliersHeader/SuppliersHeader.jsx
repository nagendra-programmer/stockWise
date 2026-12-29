import { Link } from 'react-router-dom';
import './SuppliersHeader.css';

const SuppliersHeader = () => (
    <div className="suppliers-header">
        <div><h1>Suppliers</h1><p>Manage your business suppliers.</p></div>
        <Link to="/suppliers/add" className="add-supplier-btn">+ Add Supplier</Link>
    </div>
);

export default SuppliersHeader;
