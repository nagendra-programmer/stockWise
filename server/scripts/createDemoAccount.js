import 'dotenv/config';
import bcrypt from 'bcrypt';
import pool from '../config/db.js';

const createDemoAccount = async () => {
    const name = process.env.DEMO_NAME || 'StockWise Demo';
    const email = process.env.DEMO_EMAIL?.trim().toLowerCase();
    const password = process.env.DEMO_PASSWORD;

    if (!email || !password) {
        throw new Error('Set DEMO_EMAIL and DEMO_PASSWORD in the server environment first.');
    }

    if (password.length < 6) {
        throw new Error('DEMO_PASSWORD must contain at least 6 characters.');
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await pool.execute(
        `INSERT INTO users (name, email, password_hash)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE name = VALUES(name), password_hash = VALUES(password_hash)`,
        [name, email, passwordHash]
    );

    console.log(`Demo account is ready: ${email}`);
};

createDemoAccount()
    .catch((error) => {
        console.error('Could not create demo account:', error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await pool.end();
    });
