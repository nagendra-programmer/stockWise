import { apiFetch } from '../../services/api.js';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import './EditSupplier.css';
import '../AddSupplier/AddSupplier.css';

const EditSupplier = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: '',
        contact_person: '',
        email: '',
        phone: '',
        address: ''
    });

    useEffect(() => {
        const fetchSupplier = async () => {
            try {
                const response = await apiFetch(
                    `/api/suppliers/${id}`
                );

                const data = await response.json();

                if (!response.ok) {
                    alert(data.message);
                    navigate('/suppliers');
                    return;
                }

                setFormData({
                    name: data.name,
                    contact_person: data.contact_person || '',
                    email: data.email,
                    phone: data.phone,
                    address: data.address || ''
                });

            } catch (error) {
                console.error('Error fetching supplier:', error);
                alert('Something went wrong. Please try again.');
            }
        };

        fetchSupplier();
    }, [id, navigate]);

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
                `/api/suppliers/${id}`,
                {
                    method: 'PUT',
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
            console.error('Error updating supplier:', error);
            alert('Something went wrong. Please try again.');
        }
    };

    return (
        <div className="edit-supplier-page">

            <div className="edit-supplier-header">
                <div>
                    <h1>Edit Supplier</h1>
                    <p>Update supplier information</p>
                </div>

                <Link to="/suppliers">
                    Back to Suppliers
                </Link>
            </div>

            <form className="supplier-form" onSubmit={handleSubmit}>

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
                    Update Supplier
                </button>

            </form>

        </div>
    );
};

export default EditSupplier;