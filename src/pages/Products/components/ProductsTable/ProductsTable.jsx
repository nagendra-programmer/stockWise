
import { Link } from 'react-router-dom';
import './ProductsTable.css';

const ProductsTable = ({
  products,
  totalProducts,
  onStatusChange,
  onDelete
}) => {
  return (
    <>
      <div className="products-table-container">
        <table className="products-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Brand</th>
              <th>Model</th>
              <th>SKU</th>
              <th>Category</th>
              <th>Unit</th>
              <th>Selling Price</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan="9" className="empty-message">
                  {totalProducts === 0
                    ? 'No products added yet.'
                    : 'No matching products found.'}
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product.id}>
                  <td className="product-name">{product.name}</td>
                  <td>{product.brand}</td>
                  <td>{product.model_number}</td>
                  <td className="product-sku">{product.sku}</td>
                  <td>{product.category}</td>
                  <td>{product.unit}</td>

                  <td>
                    {product.selling_price !== null &&
                    product.selling_price !== undefined
                      ? `₹${Number(product.selling_price).toLocaleString('en-IN', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        })}`
                      : 'Not Set'}
                  </td>

                  <td>
                    <span
                      className={
                        product.is_active
                          ? 'status-badge active'
                          : 'status-badge inactive'
                      }
                    >
                      {product.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>

                  <td>
                    <div className="product-actions">
                      <Link
                        className="edit-button"
                        to={`/products/edit/${product.id}`}
                      >
                        Edit
                      </Link>

                      <button
                        className={
                          product.is_active
                            ? 'deactivate-button'
                            : 'activate-button'
                        }
                        onClick={() => onStatusChange(product)}
                      >
                        {product.is_active ? 'Deactivate' : 'Activate'}
                      </button>

                      <button
                        className="delete-button"
                        onClick={() => onDelete(product.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="products-count">
        Showing {products.length} of {totalProducts} products
      </div>
    </>
  );
};

export default ProductsTable;
