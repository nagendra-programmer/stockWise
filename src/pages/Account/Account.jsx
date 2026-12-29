import { useEffect, useState } from 'react';
import Icon from '../../components/Icon';
import { apiFetch } from '../../services/api';
import './Account.css';

const Account = () => {
    const [user, setUser] = useState(() =>
        JSON.parse(localStorage.getItem('stockwise_user') || 'null')
    );
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const loadAccount = async () => {
            try {
                const response = await apiFetch('/api/auth/me');
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Unable to load account details.');
                }

                setUser(data.user);
                localStorage.setItem('stockwise_user', JSON.stringify(data.user));
            } catch (requestError) {
                setError(requestError.message);
            } finally {
                setLoading(false);
            }
        };

        loadAccount();
    }, []);

    return (
        <section className="account-page">
            <div className="account-page-heading">
                <div>
                    <span className="account-eyebrow">PROFILE</span>
                    <h1>Account details</h1>
                    <p>View the details associated with your StockWise account.</p>
                </div>
                <div className="account-heading-icon"><Icon name="user" size={25} /></div>
            </div>

            {loading && <p className="account-message">Loading account details...</p>}
            {error && <p className="account-error" role="alert">{error}</p>}

            {!loading && user && (
                <div className="account-card">
                    <div className="account-profile-top">
                        <div className="account-avatar">{(user.name || user.email || 'U').charAt(0).toUpperCase()}</div>
                        <div>
                            <h2>{user.name || 'StockWise user'}</h2>
                            <span>StockWise account</span>
                        </div>
                    </div>
                    <div className="account-details-list">
                        <div className="account-detail-row">
                            <span>Full name</span>
                            <strong>{user.name || 'Not available'}</strong>
                        </div>
                        <div className="account-detail-row">
                            <span>Email address</span>
                            <strong>{user.email || 'Not available'}</strong>
                        </div>
                        <div className="account-detail-row">
                            <span>Account ID</span>
                            <strong>#{user.id}</strong>
                        </div>
                        {user.created_at && (
                            <div className="account-detail-row">
                                <span>Created on</span>
                                <strong>{new Date(user.created_at).toLocaleDateString()}</strong>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </section>
    );
};

export default Account;
