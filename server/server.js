import 'dotenv/config';

import express from 'express';
import cors from 'cors';

import pool from './config/db.js';

import productRoutes from './routes/productRoutes.js';
import supplierRoutes from './routes/supplierRoutes.js';
import purchaseRoutes from './routes/purchaseRoutes.js';
import inventoryRoutes from './routes/inventoryRoutes.js';
import salesRoutes from './routes/salesRoutes.js';
import salesReturnRoutes from './routes/salesReturnRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import authRoutes from './routes/authRoutes.js';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Product Routes
app.use('/api/products', productRoutes);

// Supplier Routes
app.use('/api/suppliers', supplierRoutes);

// Purchase Routes
app.use('/api/purchases', purchaseRoutes);

// Inventory Routes
app.use('/api/inventory', inventoryRoutes);

//Sales Routes 
app.use('/api/sales', salesRoutes);

// Sales Return Routes
app.use('/api/sales-returns', salesReturnRoutes);

//Dashboard Routes 
app.use('/api/dashboard', dashboardRoutes);

//Auth Routes 
app.use('/api/auth', authRoutes);

const startServer = async () => {
    try {
        const connection = await pool.getConnection();

        console.log('MySQL database connected successfully!');

        connection.release();

        app.listen(process.env.PORT, () => {
            console.log(`Server running on port ${process.env.PORT}`);
        });

    } catch (error) {
        console.error('Database connection failed:', error.message);
        process.exit(1);
    }
};

startServer();