import express from 'express';
import mongoose from 'mongoose';
import swaggerUi from 'swagger-ui-express';
import dotenv from 'dotenv';
import path from 'path';
import { swaggerSpec } from './swagger.config';

import authRoutes from './routes/authRoutes';
import productRoutes from './routes/productsRoutes';
import categoryRoutes from './routes/categoryRoutes';
import cartRoutes from './routes/cartRoutes';
import orderRoutes from './routes/orderRoutes';
import reviewRoutes from './routes/reviewRoutes';
import productStatsRoutes from './routes/productStatsRoutes';
import cors from "cors";
dotenv.config();

const app = express();




// Middleware
app.use(express.json());
app.use(cors())

app.use(cors({
  origin: "http://localhost:5173", // Vite React port
  credentials: true
}));
// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Swagger documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));


// Database connection
const MONGO_URI = process.env.MONGO_URI || '';

if (!MONGO_URI) {
    console.error("❌ MONGO_URI not defined in .env!");
    process.exit(1);
}

mongoose.connect(MONGO_URI)
    .then(() => {
        console.log("✅ MongoDB connected");
        console.log("📊 Database indexes will be created automatically");
    })
    .catch(err => {
        console.error("MongoDB connection error:", err);
        process.exit(1);
    });

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/cart', cartRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/product-stats', productStatsRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        message: 'E-Commerce API is running',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
    });
});

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to E-Commerce API',
        documentation: '/api-docs',
        health: '/health',
        version: '1.0.0'
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        error: 'Route not found',
        message: `Cannot ${req.method} ${req.originalUrl}`,
        availableRoutes: {
            auth: '/api/auth',
            products: '/api/products',
            categories: '/api/categories',
            orders: '/api/orders',
            cart: '/cart',
            reviews: '/api/reviews',
            stats: '/api/product-stats',
            docs: '/api-docs'
        }
    });
});

// Global error handler
app.use((error: any, req: any, res: any, next: any) => {
    console.error('Global error:', error);
    res.status(500).json({
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
    console.log(`📖 Swagger docs at http://localhost:${PORT}/api-docs`);
    console.log(`🏥 Health check at http://localhost:${PORT}/health`);
    console.log(`📁 File uploads served from http://localhost:${PORT}/uploads`);
    console.log('\n🎯 Available API endpoints:');
    console.log('   • Authentication: /api/auth');
    console.log('   • Products: /api/products');
    console.log('   • Categories: /api/categories');
    console.log('   • Orders: /api/orders');
    console.log('   • Cart: /api/cart');
    console.log('   • Reviews: /api/reviews');
    console.log('   • Statistics: /api/product-stats');
});
