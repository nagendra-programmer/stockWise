import { useEffect, useState } from 'react';
import {
    Routes,
    Route,
    NavLink,
    Navigate,
    useLocation
} from 'react-router-dom';

import Icon from './components/Icon';
import Auth from './pages/Auth/Auth';

import Products from './pages/Products/Products';
import AddProduct from './pages/AddProduct/AddProduct';
import EditProduct from './pages/EditProduct/EditProduct';
import Suppliers from './pages/Suppliers/Suppliers';
import AddSupplier from './pages/AddSupplier/AddSupplier';
import EditSupplier from './pages/EditSupplier/EditSupplier';
import SupplierDetails from './pages/SupplierDetails/SupplierDetails';
import Purchases from './pages/Purchases/Purchases';
import ReviewPurchaseOrders from './pages/ReviewPurchaseOrders/ReviewPurchaseOrders';
import PurchaseOrders from './pages/PurchaseOrders/PurchaseOrders';
import PurchaseOrderDetails from './pages/PurchaseOrders/components/PurchaseOrderDetails/PurchaseOrderDetails';
import Inventory from './pages/Inventory/Inventory';
import Sales from './pages/Sales/Sales';
import SalesHistory from './pages/SalesHistory/SalesHistory';
import SalesOrderDetails from './pages/SalesHistory/components/SalesOrderDetails/SalesOrderDetails';
import Returns from './pages/Returns/Returns';
import ReturnsHistory from './pages/ReturnHistory/ReturnHistory';
import ReturnDetails from './pages/ReturnHistory/components/ReturnDetails/ReturnDetails';
import Dashboard from './pages/Dashboard/Dashboard';
import Account from './pages/Account/Account';

import './App.css';

const App = () => {
    const location = useLocation();
    const [token, setToken] = useState(() => localStorage.getItem('stockwise_token'));
    const [purchasesOpen, setPurchasesOpen] = useState(location.pathname.startsWith('/purchases') || location.pathname.startsWith('/purchase-orders'));
    const [salesOpen, setSalesOpen] = useState(location.pathname.startsWith('/sales'));
    const [returnsOpen, setReturnsOpen] = useState(location.pathname.startsWith('/returns'));
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const user = JSON.parse(localStorage.getItem('stockwise_user') || 'null');

    useEffect(() => setMobileMenuOpen(false), [location.pathname]);

    useEffect(() => {
        const handleUnauthorized = () => setToken(null);
        window.addEventListener('stockwise:unauthorized', handleUnauthorized);
        return () => window.removeEventListener('stockwise:unauthorized', handleUnauthorized);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('stockwise_token');
        localStorage.removeItem('stockwise_user');
        setToken(null);
    };

    if (!token) {
        return (
            <Routes>
                <Route path="/login" element={<Auth mode="login" onAuthenticated={setToken} />} />
                <Route path="/register" element={<Auth mode="register" onAuthenticated={setToken} />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        );
    }

    return (
        <div className="app">
            <header className="mobile-header">
                <div className="mobile-brand"><Icon name="boxes" size={22}/> StockWise</div>
                <button className="hamburger-button" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle navigation menu" aria-expanded={mobileMenuOpen}>
                    {mobileMenuOpen ? '×' : '☰'}
                </button>
            </header>

            {mobileMenuOpen && <button className="sidebar-overlay" aria-label="Close navigation" onClick={() => setMobileMenuOpen(false)} />}

            <aside className={`sidebar ${mobileMenuOpen ? 'sidebar-open' : ''}`}>
                <div className="sidebar-header">
                    <div className="sidebar-brand-mark"><Icon name="boxes" size={23}/></div>
                    <div><h2>StockWise</h2><span>Inventory workspace</span></div>
                </div>

                <nav className="sidebar-nav">
                    <span className="nav-section-label">WORKSPACE</span>
                    <NavLink to="/dashboard" className="sidebar-link"><Icon name="dashboard"/><span>Dashboard</span></NavLink>
                    <NavLink to="/products" className="sidebar-link"><Icon name="products"/><span>Products</span></NavLink>
                    <NavLink to="/suppliers" className="sidebar-link"><Icon name="suppliers"/><span>Suppliers</span></NavLink>

                    <button className={`sidebar-menu-toggle ${location.pathname.startsWith('/purchases') || location.pathname.startsWith('/purchase-orders') ? 'active' : ''}`} onClick={() => setPurchasesOpen(!purchasesOpen)}>
                        <span className="sidebar-menu-label"><Icon name="purchases"/><span>Purchases</span></span><span className={`menu-chevron ${purchasesOpen ? 'expanded' : ''}`}><Icon name="chevron" size={16}/></span>
                    </button>
                    {purchasesOpen && <div className="sidebar-submenu"><NavLink to="/purchases">Create purchase</NavLink><NavLink to="/purchase-orders">Purchase history</NavLink></div>}

                    <NavLink to="/inventory" className="sidebar-link"><Icon name="inventory"/><span>Inventory</span></NavLink>

                    <button className={`sidebar-menu-toggle ${location.pathname.startsWith('/sales') ? 'active' : ''}`} onClick={() => setSalesOpen(!salesOpen)}>
                        <span className="sidebar-menu-label"><Icon name="sales"/><span>Sales</span></span><span className={`menu-chevron ${salesOpen ? 'expanded' : ''}`}><Icon name="chevron" size={16}/></span>
                    </button>
                    {salesOpen && <div className="sidebar-submenu"><NavLink to="/sales">Create sale</NavLink><NavLink to="/sales-history">Sales history</NavLink></div>}

                    <button className={`sidebar-menu-toggle ${location.pathname.startsWith('/returns') ? 'active' : ''}`} onClick={() => setReturnsOpen(!returnsOpen)}>
                        <span className="sidebar-menu-label"><Icon name="returns"/><span>Returns</span></span><span className={`menu-chevron ${returnsOpen ? 'expanded' : ''}`}><Icon name="chevron" size={16}/></span>
                    </button>
                    {returnsOpen && <div className="sidebar-submenu"><NavLink to="/returns">Process return</NavLink><NavLink to="/returns-history">Returns history</NavLink></div>}
                </nav>

                <div className="sidebar-footer">
                    <NavLink to="/account" className="sidebar-user sidebar-user-link" aria-label="View account details">
                        <div className="user-avatar">{(user?.name || user?.email || 'U').charAt(0).toUpperCase()}</div>
                        <div className="sidebar-user-info"><strong>{user?.name || 'StockWise user'}</strong><span>{user?.email || 'Your workspace'}</span></div>
                    </NavLink>
                    <button className="logout-button" onClick={handleLogout}><Icon name="logout" size={17}/><span>Sign out</span></button>
                </div>
            </aside>

            <main className="main-content">
                <Routes>
                    <Route path="/" element={<Navigate to="/dashboard" replace/>}/>
                    <Route path="/dashboard" element={<Dashboard/>}/>
                    <Route path="/account" element={<Account/>}/>
                    <Route path="/products" element={<Products/>}/>
                    <Route path="/products/new" element={<AddProduct/>}/>
                    <Route path="/products/edit/:id" element={<EditProduct/>}/>
                    <Route path="/suppliers" element={<Suppliers/>}/>
                    <Route path="/suppliers/add" element={<AddSupplier/>}/>
                    <Route path="/suppliers/edit/:id" element={<EditSupplier/>}/>
                    <Route path="/suppliers/:id" element={<SupplierDetails/>}/>
                    <Route path="/purchases" element={<Purchases/>}/>
                    <Route path="/purchases/review" element={<ReviewPurchaseOrders/>}/>
                    <Route path="/purchase-orders" element={<PurchaseOrders/>}/>
                    <Route path="/purchase-orders/:id" element={<PurchaseOrderDetails/>}/>
                    <Route path="/inventory" element={<Inventory/>}/>
                    <Route path="/sales" element={<Sales/>}/>
                    <Route path="/sales-history" element={<SalesHistory/>}/>
                    <Route path="/sales-history/:id" element={<SalesOrderDetails/>}/>
                    <Route path="/returns" element={<Returns/>}/>
                    <Route path="/returns-history" element={<ReturnsHistory/>}/>
                    <Route path="/returns-history/:id" element={<ReturnDetails/>}/>
                    <Route path="/login" element={<Navigate to="/dashboard" replace/>}/>
                    <Route path="/register" element={<Navigate to="/dashboard" replace/>}/>
                    <Route path="*" element={<Navigate to="/dashboard" replace/>}/>
                </Routes>
            </main>
        </div>
    );
};

export default App;
