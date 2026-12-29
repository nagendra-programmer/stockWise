
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../../components/Icon';
import { API_BASE_URL } from '../../services/api';
import './Auth.css';

const Auth = ({ mode, onAuthenticated }) => {
    const navigate = useNavigate();
    const isRegister = mode === 'register';

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const demoEmail = import.meta.env.VITE_DEMO_EMAIL;
    const demoPassword = import.meta.env.VITE_DEMO_PASSWORD;

    const login = async (loginEmail, loginPassword) => {
        setError('');
        setLoading(true);

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/auth/${isRegister ? 'register' : 'login'}`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        name,
                        email: loginEmail,
                        password: loginPassword
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Authentication failed');
            }

            localStorage.setItem('stockwise_token', data.token);
            localStorage.setItem('stockwise_user', JSON.stringify(data.user));

            onAuthenticated(data.token);
            navigate('/dashboard', { replace: true });

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        login(email, password);
    };

    const handleDemoLogin = () => {
        login(demoEmail, demoPassword);
    };

    return (
        <main className="auth-page">

            <section className="auth-visual">
                <div className="auth-brand">
                    <span className="auth-brand-mark">
                        <Icon name="boxes" size={25} />
                    </span>
                    StockWise
                </div>

                <div className="auth-visual-copy">
                    <span className="auth-eyebrow">
                        INVENTORY, MADE CLEAR
                    </span>

                    <h1>
                        Stay in control of every product, purchase and sale.
                    </h1>

                    <p>
                        A simpler way to manage your inventory and keep your business moving.
                    </p>
                </div>

                <div className="auth-visual-foot">
                    Your business. Your numbers. Your control.
                </div>
            </section>

            <section className="auth-panel">
                <div className="auth-form-wrap">

                    <div className="auth-mobile-brand">
                        <Icon name="boxes" size={23} />
                        StockWise
                    </div>

                    <span className="auth-eyebrow">
                        WELCOME {isRegister ? '' : 'BACK'}
                    </span>

                    <h2>
                        {isRegister ? 'Create your account' : 'Sign in to StockWise'}
                    </h2>

                    <p className="auth-subtitle">
                        {isRegister
                            ? 'Set up your workspace and start managing your business.'
                            : 'Enter your details to access your workspace.'}
                    </p>

                    {!isRegister && demoEmail && demoPassword && (
                        <div className="demo-account-box">
                            <div className="demo-account-heading">
                                <Icon name="user" size={17} />
                                Demo account
                            </div>

                            <p><strong>Email:</strong> {demoEmail}</p>
                            <p><strong>Password:</strong> {demoPassword}</p>

                            <button
                                type="button"
                                className="demo-fill-button"
                                onClick={handleDemoLogin}
                                disabled={loading}
                            >
                                {loading ? 'Signing in...' : 'Login with demo account'}
                            </button>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="auth-form">

                        {isRegister && (
                            <label>
                                Your name

                                <div className="auth-input">
                                    <Icon name="user" size={18} />

                                    <input
                                        name="name"
                                        value={name}
                                        onChange={(event) => setName(event.target.value)}
                                        placeholder="Enter your name"
                                        required
                                        autoComplete="name"
                                    />
                                </div>
                            </label>
                        )}

                        <label>
                            Email address

                            <div className="auth-input">
                                <Icon name="mail" size={18} />

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    placeholder="you@example.com"
                                    required
                                    autoComplete="email"
                                />
                            </div>
                        </label>

                        <label>
                            Password

                            <div className="auth-input">
                                <Icon name="lock" size={18} />

                                <input
                                    type="password"
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    placeholder="Enter your password"
                                    required
                                    minLength={isRegister ? 6 : undefined}
                                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                                />
                            </div>
                        </label>

                        {error && (
                            <p className="auth-error" role="alert">
                                {error}
                            </p>
                        )}

                        <button
                            className="auth-submit"
                            type="submit"
                            disabled={loading}
                        >
                            {loading
                                ? 'Please wait...'
                                : isRegister
                                    ? 'Create account'
                                    : 'Sign in'}

                            <Icon name="arrow" size={18} />
                        </button>

                    </form>

                    <p className="auth-switch">
                        {isRegister
                            ? 'Already have an account?'
                            : 'New to StockWise?'}

                        {' '}

                        <Link to={isRegister ? '/login' : '/register'}>
                            {isRegister ? 'Sign in' : 'Create an account'}
                        </Link>
                    </p>

                </div>
            </section>

        </main>
    );
};

export default Auth;
