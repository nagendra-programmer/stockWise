import { apiFetch } from '../../services/api.js';
import { useState } from 'react';
import { Link , useNavigate} from 'react-router-dom';
import './AddSupplier.css';

const AddSupplier = () => {

    const [formData, setFormData] = useState({
        name: '',
        contact_person: '',
        email: '',
        phone: '',
        address: ''
    });

    const navigate = useNavigate(); 

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            const response = await apiFetch(
                '/api/suppliers',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            alert(data.message);
            navigate('/suppliers'); 

        } catch (error) {
            console.error('Error adding supplier:', error);
            alert('Something went wrong. Please try again.');
        }
    };

    return (
        <div className="add-supplier-page">

            <div className="add-supplier-header">
                <div>
                    <h1>Add Supplier</h1>
                    <p>Register a new business supplier</p>
                </div>

                <Link to="/suppliers">
                    Back to Suppliers
                </Link>
            </div>

            <form className="supplier-form" onSubmit = {handleSubmit}>

                <div className="form-group">
                    <label>Supplier Name *</label>
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Contact Person</label>
                    <input
                        type="text"
                        name="contact_person"
                        value={formData.contact_person}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label>Email *</label>
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Phone *</label>
                    <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Address</label>
                    <textarea
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                    />
                </div>

                <button type="submit">
                    Save Supplier
                </button>

            </form>

        </div>
    );
};

export default AddSupplier;