
import { Link } from 'react-router-dom';
import './ProductsHeader.css';

const ProductsHeader = () => {
  return (
    <div className="products-header">
      <div>
        <h1>Products</h1>
        <p>Manage your product catalogue.</p>
      </div>

      <Link to="/products/new" className="add-product-btn">
        + Add Product
      </Link>
    </div>
  );
};

export default ProductsHeader;
