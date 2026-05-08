// src/app.js - Express Server Entry Point
require('dotenv').config();

const express = require('express');
const cors    = require('cors');
const path    = require('path');

const app = express();

// ============================================================
// Middleware
// ============================================================
app.use(cors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files (Frontend SPA)
app.use(express.static(path.join(__dirname, '../public')));

// ============================================================
// API Routes
// ============================================================
app.use('/api/v1/transactions', require('./routes/transactionRoutes'));
app.use('/api/v1/budgets',      require('./routes/budgetRoutes'));
app.use('/api/v1/users',        require('./routes/userRoutes'));
app.use('/api/v1/wallets',      require('./routes/walletRoutes'));
app.use('/api/v1/categories',   require('./routes/categoryRoutes'));
app.use('/api/v1/activity',     require('./routes/activityRoutes'));
app.use('/api/v1/auth',         require('./routes/authRoutes'));

// ============================================================
// Health check endpoint
// ============================================================
app.get('/api/health', async (req, res) => {
    try {
        const { getPool } = require('./config/database');
        const pool = await getPool();
        // Quick DB connectivity check
        await pool.request().query('SELECT 1 AS ok');
        res.json({
            status:   'OK',
            database: 'Connected',
            time:     new Date().toISOString(),
            server:   `http://localhost:${process.env.PORT || 3000}`
        });
    } catch (err) {
        res.status(503).json({
            status:   'ERROR',
            database: 'Disconnected',
            time:     new Date().toISOString()
        });
    }
});

// ============================================================
// SPA Fallback: tất cả non-API routes → index.html
// ============================================================

// Catch-all JSON 404 cho API routes (trước SPA fallback)
app.all('/api/*', (req, res) => {
    res.status(404).json({ success: false, message: 'API endpoint không tồn tại' });
});

// SPA fallback cho non-API routes
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

// ============================================================
// Global Error Handler
// ============================================================
app.use((err, req, res, next) => {
    console.error('Unhandled Error:', err.stack);
    res.status(500).json({
        success: false,
        message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message
    });
});

// ============================================================
// Start Server
// ============================================================
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log('');
    console.log('╔═══════════════════════════════════════════╗');
    console.log('║   🚀 SPENDEE – Quản Lý Tài Chính          ║');
    console.log(`║   Server: http://localhost:${PORT}           ║`);
    console.log('║   Database: SpendeeDB (SQL Server)         ║');
    console.log('╚═══════════════════════════════════════════╝');
    console.log('');

    // Khởi tạo kết nối DB ngay khi server start
    const { getPool } = require('./config/database');
    getPool().catch(err => {
        console.warn('⚠️  DB chưa kết nối được. Server vẫn chạy, sẽ retry khi có request.');
    });
});

module.exports = app;
