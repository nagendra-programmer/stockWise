import {
    FiPackage,
    FiMail,
    FiLock,
    FiUser,
    FiArrowRight,
    FiGrid,
    FiUsers,
    FiShoppingCart,
    FiBox,
    FiTrendingUp,
    FiRotateCcw,
    FiChevronDown,
    FiLogOut
} from 'react-icons/fi';

const icons = {
    boxes: FiPackage,
    mail: FiMail,
    lock: FiLock,
    user: FiUser,
    arrow: FiArrowRight,
    dashboard: FiGrid,
    products: FiBox,
    suppliers: FiUsers,
    purchases: FiShoppingCart,
    inventory: FiPackage,
    sales: FiTrendingUp,
    returns: FiRotateCcw,
    chevron: FiChevronDown,
    logout: FiLogOut
};

const Icon = ({ name, size = 18, className = '' }) => {
    const IconComponent = icons[name];

    if (!IconComponent) return null;

    return <IconComponent size={size} className={className} aria-hidden="true" />;
};

export default Icon;
