# StockWise – Inventory & Business Management System

StockWise is a full-stack inventory and business management application built to help businesses manage products, suppliers, procurement, inventory, sales and returns through a centralized platform.

It provides an interactive dashboard for monitoring business activity and supports independent user accounts with isolated business data.


## Screenshots

### Dashboard

![Dashboard 1](screenshots/dashboard/dashboard_1.png)

<details>
<summary>View more dashboard screenshots</summary>

![Dashboard 2](screenshots/dashboard/dashboard_2.png)
![Dashboard 3](screenshots/dashboard/dashboard_3.png)

</details>

### Product Management

![Products 1](screenshots/products/products_1.png)

<details>
<summary>View more product management screenshots</summary>

![Products 2](screenshots/products/products_2.png)
![Add Product 1](screenshots/products/add_product_1.png)
![Add Product 2](screenshots/products/add_product_2.png)
![Product Filters](screenshots/products/product_filters.png)
![Products Search](screenshots/products/products_search.png)

</details>

### Supplier Management

![Suppliers 1](screenshots/suppliers/suppliers_1.png)

<details>
<summary>View more supplier management screenshots</summary>

![Suppliers 2](screenshots/suppliers/suppliers_2.png)
![Add Supplier](screenshots/suppliers/add_supplier.png)
![Add Supplier Product](screenshots/suppliers/add_supplier_product.png)
![Supplier Details 1](screenshots/suppliers/supplier_details_1.png)
![Supplier Details 2](screenshots/suppliers/supplier_details_2.png)
![Supplier Filters](screenshots/suppliers/supplier_filters.png)
![Supplier Search](screenshots/suppliers/supplier_search.png)

</details>

### Purchase Management

![Purchase Orders](screenshots/purchases/purchase_orders.png)

<details>
<summary>View more purchase management screenshots</summary>

![Create Purchase Order](screenshots/purchases/create_purchase_order.png)
![Purchase Products 1](screenshots/purchases/purchase_products_1.png)
![Review Purchase Order](screenshots/purchases/review_purchase_order.png)
![Filter Purchase Orders](screenshots/purchases/filter_purchase_orders.png)
![Purchase Order Status and Details 1](screenshots/purchases/purchase_order_status_and_details_1.png)
![Purchase Order Status and Details 2](screenshots/purchases/purchase_order_status_and_details_2.png)
![Search Product to Purchase](screenshots/purchases/search_product_to_purchase.png)
![Search Purchase Orders](screenshots/purchases/search_purchase_orders.png)
![Select Supplier and Quantity](screenshots/purchases/select_supplier_and_quantity.png)
![View Suppliers of the Selected Product](screenshots/purchases/view_suppliers_of_the_selected_product.png)

</details>

### Inventory Management

![Inventory Details 1](screenshots/inventory/inventory_details_1.png)

<details>
<summary>View more inventory management screenshots</summary>

![Inventory Details 2](screenshots/inventory/inventory_details_2.png)
![Filter Inventory](screenshots/inventory/filter_inventory.png)
![Search Inventory](screenshots/inventory/search_inventory.png)

</details>

### Sales Management

![Sales History](screenshots/sales/sales_history.png)

<details>
<summary>View more sales screenshots</summary>

![Sell Products 1](screenshots/sales/sell_prodcuts_1.png)
![Sell Products 2](screenshots/sales/sell_products_2.png)
![Add Products to Sell](screenshots/sales/add_products_to_sell.png)
![Sale Created Successfully](screenshots/sales/sale_created_successfully.png)
![Sale Details](screenshots/sales/sale_details.png)

</details>

### Sales Returns

![Find Sale Order to Return](screenshots/returns/find_sale_order_to_return.png)

<details>
<summary>View more sales return screenshots</summary>

![Process Return](screenshots/returns/process_return.png)
![Find Sale Order to Return 2](screenshots/returns/find_sale_order_to_return_2.png)
![Product Returned Successfully](screenshots/returns/product_returned_successfully.png)

</details>


## Features

### Dashboard
- Overview of products and available stock.
- Purchase order statistics by status.
- Sales overview, including gross sales, refunds and net sales.
- Recent purchase, sales and return transactions.

### Product Management
- Add, view and update products.
- Search products by name, brand, model number and SKU.
- Activate and deactivate products.
- Maintain product information and selling prices.

### Supplier Management
- Add, update and manage suppliers.
- View supplier details.
- Associate products with suppliers.
- Maintain supplier-specific prices and delivery times.

### Purchase Management
- Create purchase orders.
- Compare supplier prices and delivery times.
- Track purchase order statuses.
- Receive products partially or completely.
- Automatically update inventory when products are received.

### Inventory Management
- Monitor available stock.
- Identify in-stock, low-stock and out-of-stock products.
- Search and filter inventory records.

### Sales Management
- Create sales orders.
- Select products based on available inventory.
- Automatically update inventory after successful sales.
- View sales history and order details.

### Sales Returns
- Process returns against existing sales orders.
- Calculate refund amounts.
- Update inventory when returned products are accepted.
- View return history and return details.

### Authentication and Data Isolation
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected API endpoints.
- Separate business data for each user account.

### Responsive Interface
- Responsive desktop and mobile layouts.
- Sidebar navigation with expandable sections.
- Searchable tables with horizontal and vertical scrolling.

## Technology Stack

| Layer              | Technologies                      |
|--------------------|-----------------------------------|
| Frontend           | React.js, JavaScript, HTML5, CSS3 |
| Routing            | React Router                      |
| Backend            | Node.js, Express.js               |
| Database           | MySQL                             |
| Authentication     | JWT, bcrypt                       |
| Database Driver    | MySQL2                            |
| Development Tools  | Vite, Nodemon, Git, GitHub        |


## Project Structure

```text
stockwise/
├── public/
├── screenshots/
│   ├── dashboard/
│   ├── inventory/
│   ├── products/
│   ├── purchases/
│   ├── returns/
│   ├── sales/
│   └── suppliers/
├── src/
│   ├── assets/
│   ├── components/
│   ├── pages/
│   ├── services/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── scripts/
│   ├── server.js
│   └── package.json
├── .gitignore
├── package.json
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MySQL Server
- Git

### 1. Clone the repository

```bash
git clone https://github.com/nagendra-programmer/stockWise.git
cd stockWise
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Install backend dependencies

```bash
cd server
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the `server` directory:

```env
PORT=5000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=stockwise

JWT_SECRET=your_secure_jwt_secret
```

Create a `.env` file in the project root:

```env
VITE_API_BASE_URL=http://localhost:5000

VITE_DEMO_EMAIL= nagendra@example.com
VITE_DEMO_PASSWORD= test123
```

Replace the example values with your actual configuration.

### 5. Configure the database

1. Open MySQL Workbench or your preferred MySQL client.
2. Create a database named `stockwise`:

```sql
CREATE DATABASE stockwise;
```

3. Select the database:

```sql
USE stockwise;
```

4. Create the required tables and relationships using the project's database schema.

### Database Tables

- `users`
- `products`
- `suppliers`
- `supplier_products`
- `purchase_orders`
- `purchase_order_items`
- `inventory`
- `sales_orders`
- `sales_order_items`
- `sales_returns`
- `sales_return_items`

Ensure that the database credentials in `server/.env` match your MySQL configuration before starting the backend.

### 6. Start the backend

From the `server` directory:

```bash
npm run dev
```

The backend will run on the configured port.

### 7. Start the frontend

Open another terminal in the project root:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Available Scripts

### Frontend

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

### Backend

| Command | Description |
|---|---|
| `npm run dev` | Start the backend using Nodemon |
| `npm start` | Start the backend using Node.js |
| `npm run seed:demo` | Run the demo account creation script |

## Demo Account

**Email:** nagendra@example.com

**Password:** test123


## Security

- Passwords are stored as bcrypt hashes.
- JWT is used for authentication.
- User-specific records are isolated through account ownership.
- Environment variables are used for sensitive configuration.

## Author

Nagendra Katta

GitHub: https://github.com/nagendra-programmer

LinkedIn: https://www.linkedin.com/in/nagendrakatta/
