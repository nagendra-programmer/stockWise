
import './SalesOverview.css';

const SalesOverview = ({ sales }) => {
    const formatCurrency = (value) => {
        return `₹${Number(value).toLocaleString('en-IN', {
            maximumFractionDigits: 2
        })}`;
    };

    const metrics = [
        {
            title: 'Gross Sales',
            value: sales.gross_sales
        },
        {
            title: 'Total Refunds',
            value: sales.total_refunds
        },
        {
            title: 'Net Sales',
            value: sales.net_sales
        }
    ];

    return (
        <section className="sales-overview-section">
            <h2>Sales Overview</h2>

            <div className="sales-overview-cards">
                {metrics.map((metric) => (
                    <div className="sales-overview-card" key={metric.title}>
                        <p>{metric.title}</p>
                        <h3>{formatCurrency(metric.value)}</h3>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default SalesOverview;
