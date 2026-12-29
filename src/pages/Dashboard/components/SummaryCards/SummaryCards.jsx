
import Icon from '../../../../components/Icon';
import './SummaryCards.css';

const SummaryCards = ({ dashboardData }) => {
    const cards = [
        {
            icon: 'products',
            title: 'Total Products',
            value: dashboardData.products.total_products,
            description: `${dashboardData.products.active_products} active products`
        },
        {
            icon: 'inventory',
            title: 'Total Stock Units',
            value: dashboardData.inventory.total_stock,
            description: `${dashboardData.inventory.zero_stock_products} products out of stock`
        },
        {
            icon: 'purchases',
            title: 'Purchase Orders',
            value: dashboardData.purchases.total_purchase_orders,
            description: 'Total purchase orders'
        },
        {
            icon: 'sales',
            title: 'Sales Orders',
            value: dashboardData.sales.total_sales_orders,
            description: 'Total sales orders'
        }
    ];

    return (
        <div className="dashboard-summary-cards">
            {cards.map((card) => (
                <div className="summary-card" key={card.title}>
                    <div className="summary-card-top">
                        <p className="summary-card-title">{card.title}</p>
                        <span className="summary-card-icon"><Icon name={card.icon} size={19}/></span>
                    </div>
                    <h2>{Number(card.value).toLocaleString('en-IN')}</h2>
                    <p className="summary-card-description">
                        {card.description}
                    </p>
                </div>
            ))}
        </div>
    );
};

export default SummaryCards;
