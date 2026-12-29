import { apiFetch } from '../../services/api.js';

import { useEffect, useState } from 'react';
import SuppliersHeader from './components/SuppliersHeader/SuppliersHeader';
import SuppliersToolbar from './components/SuppliersToolbar/SuppliersToolbar';
import SuppliersTable from './components/SuppliersTable/SuppliersTable';
import './Suppliers.css';

const Suppliers = () => {
    const [suppliers, setSuppliers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');

    // Fetch all suppliers
    const fetchSuppliers = async () => {
        try {
            const response = await apiFetch(
                '/api/suppliers'
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch suppliers.');
            }

            setSuppliers(data);

        } catch (error) {
            console.error('Error fetching suppliers:', error);
        }
    };

    useEffect(() => {
        fetchSuppliers();
    }, []);

    // Search and filter suppliers
    const filteredSuppliers = suppliers.filter((supplier) => {
        const search = searchTerm.toLowerCase();

        const matchesSearch =
            supplier.name.toLowerCase().includes(search) ||
            (supplier.contact_person || '').toLowerCase().includes(search) ||
            (supplier.email || '').toLowerCase().includes(search) ||
            (supplier.phone || '').toLowerCase().includes(search);

        const matchesStatus =
            statusFilter === 'All' ||
            (statusFilter === 'Active' && supplier.is_active) ||
            (statusFilter === 'Inactive' && !supplier.is_active);

        return matchesSearch && matchesStatus;
    });

    // Activate or deactivate supplier
    const handleStatusChange = async (supplier) => {
        const newStatus = !supplier.is_active;

        const confirmed = window.confirm(
            `Are you sure you want to ${newStatus ? 'activate' : 'deactivate'} this supplier?`
        );

        if (!confirmed) {
            return;
        }

        try {
            const response = await apiFetch(
                `/api/suppliers/${supplier.id}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        is_active: newStatus
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            await fetchSuppliers();

            alert(data.message);

        } catch (error) {
            console.error('Error changing supplier status:', error);
            alert('Unable to update supplier status.');
        }
    };

    // Delete supplier
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this supplier? Suppliers with purchase history will be deactivated instead.'
        );

        if (!confirmed) {
            return;
        }

        try {
            const response = await apiFetch(
                `/api/suppliers/${id}`,
                {
                    method: 'DELETE'
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            await fetchSuppliers();

            alert(data.message);

        } catch (error) {
            console.error('Error deleting supplier:', error);
            alert('Something went wrong. Please try again.');
        }
    };

    return (
        <div className="suppliers-page">

            <SuppliersHeader />
            <SuppliersToolbar
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                statusFilter={statusFilter}
                onStatusChange={setStatusFilter}
            />
            <SuppliersTable
                suppliers={filteredSuppliers}
                totalSuppliers={suppliers.length}
                onStatusChange={handleStatusChange}
                onDelete={handleDelete}
            />
        </div>
    );
};

export default Suppliers;
