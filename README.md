# E-Commerce Backend API

A comprehensive, secure, and scalable E-commerce REST API built with Node.js, TypeScript, MongoDB, and Express.js. This API provides complete backend functionality for an online shopping platform with advanced features like role-based access control, file uploads, email notifications, and real-time analytics.

## 🚀 Features

### Core Functionality
- **User Authentication & Authorization** - JWT-based auth with role-based access control
- **Product Management** - CRUD operations with advanced filtering, search, and pagination
- **Category Management** - Organize products into categories
- **Shopping Cart** - User-specific cart management
- **Order Management** - Complete order lifecycle with status tracking
- **Review System** - Product reviews and ratings

### Advanced Features
- **Role-Based Access Control (RBAC)** - Admin, Vendor, and Customer roles
- **File Upload** - Profile images and product images with validation
- **Email Notifications** - Transactional emails for key events
- **Database Transactions** - Ensure data consistency for critical operations
- **Advanced Analytics** - Product statistics and business insights
- **Search & Filtering** - Full-text search with multiple filter options
- **Pagination & Sorting** - Efficient data retrieval
- **Database Indexing** - Optimized query performance

## 🛠️ Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **File Upload**: Multer
- **Email**: Nodemailer
- **Documentation**: Swagger/OpenAPI
- **Validation**: Built-in validation with Mongoose

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn package manager

## 🔧 Installation & Setup

1. **Clone the repository**
   ```bash\n   git clone <repository-url>\n   cd \"My store\"\n   ```\n\n2. **Install dependencies**\n   ```bash\n   npm install\n   ```\n\n3. **Environment Configuration**\n   ```bash\n   cp .env.example .env\n   ```\n   \n   Update the `.env` file with your configuration:\n   ```env\n   MONGO_URI=mongodb://localhost:27017/ecommerce\n   JWT_SECRET=your_super_secret_jwt_key\n   PORT=3000\n   \n   # Optional: Email configuration\n   SMTP_HOST=smtp.gmail.com\n   SMTP_PORT=587\n   SMTP_USER=your_email@gmail.com\n   SMTP_PASS=your_app_password\n   ```\n\n4. **Start MongoDB**\n   Make sure MongoDB is running on your system.\n\n5. **Seed the database (Optional)**\n   ```bash\n   npm run seed\n   ```\n\n6. **Start the development server**\n   ```bash\n   npm run dev\n   ```\n\n7. **Access the API**\n   - API Base URL: `http://localhost:3000`\n   - Swagger Documentation: `http://localhost:3000/api-docs`\n   - Health Check: `http://localhost:3000/health`\n\n## 📚 API Documentation\n\n### Authentication Endpoints\n- `POST /api/auth/register` - Register new user\n- `POST /api/auth/login` - User login\n- `GET /api/auth/profile` - Get user profile\n- `POST /api/auth/forgot-password` - Request password reset\n- `POST /api/auth/reset-password` - Reset password with token\n- `PUT /api/auth/change-password` - Change password\n- `POST /api/auth/upload-profile-image` - Upload profile image\n\n### Product Endpoints\n- `GET /api/products` - Get all products (with pagination, filtering, search)\n- `GET /api/products/:id` - Get single product\n- `POST /api/products` - Create product (Vendor/Admin)\n- `PUT /api/products/:id` - Update product (Owner/Admin)\n- `DELETE /api/products/:id` - Delete product (Owner/Admin)\n- `POST /api/products/:id/upload-images` - Upload product images\n\n### Category Endpoints\n- `GET /api/categories` - Get all categories\n- `GET /api/categories/:id` - Get single category\n- `POST /api/categories` - Create category (Admin)\n- `PUT /api/categories/:id` - Update category (Admin)\n- `DELETE /api/categories/:id` - Delete category (Admin)\n\n### Cart Endpoints\n- `GET /api/cart` - Get user's cart\n- `POST /api/cart` - Add item to cart\n- `DELETE /api/cart/:id` - Remove item from cart\n- `DELETE /api/cart/clear` - Clear entire cart\n\n### Order Endpoints\n- `POST /api/orders` - Create order from cart\n- `GET /api/orders` - Get user's orders\n- `GET /api/orders/:id` - Get single order\n- `PATCH /api/orders/:id/cancel` - Cancel order\n- `GET /api/admin/orders` - Get all orders (Admin)\n- `PATCH /api/admin/orders/:id/status` - Update order status (Admin)\n\n### Review Endpoints\n- `POST /api/reviews` - Add product review\n- `GET /api/products/:productId/reviews` - Get product reviews\n- `GET /api/users/me/reviews` - Get user's reviews\n- `PUT /api/reviews/:id` - Update review\n- `DELETE /api/reviews/:id` - Delete review\n\n### Analytics Endpoints\n- `GET /api/product-stats/stats` - General product statistics\n- `GET /api/product-stats/top` - Top 10 most expensive products\n- `GET /api/product-stats/low-stock` - Low stock alerts\n- `GET /api/product-stats/price-distribution` - Price distribution analysis\n\n## 👥 User Roles & Permissions\n\n### Admin\n- Full system access\n- Manage all users, products, categories, and orders\n- Access to analytics and system statistics\n- Can update order statuses\n\n### Vendor\n- Create and manage own products\n- Upload product images\n- View categories and other products\n- Cannot manage users or categories\n\n### Customer\n- Browse products and categories\n- Manage shopping cart\n- Place and track orders\n- Write product reviews\n- Manage own profile\n\n## 🗄️ Database Schema\n\n### User Schema\n```javascript\n{\n  username: String (unique, indexed),\n  email: String (unique, indexed),\n  password: String (hashed),\n  role: String (Customer/Vendor/Admin),\n  profileImage: String,\n  phoneNumber: String,\n  resetPasswordToken: String,\n  resetPasswordExpires: Date,\n  timestamps: true\n}\n```\n\n### Product Schema\n```javascript\n{\n  name: String (indexed, searchable),\n  description: String (searchable),\n  price: Number (indexed),\n  category: ObjectId (ref: Category, indexed),\n  vendorId: ObjectId (ref: User, indexed),\n  stock: Number,\n  inStock: Boolean,\n  images: [String],\n  timestamps: true\n}\n```\n\n## 🔒 Security Features\n\n- **JWT Authentication** - Secure token-based authentication\n- **Password Hashing** - bcrypt for secure password storage\n- **Role-Based Access Control** - Granular permissions system\n- **Input Validation** - Comprehensive request validation\n- **File Upload Security** - Type and size validation\n- **Rate Limiting** - Protection against abuse\n- **CORS Configuration** - Cross-origin request handling\n\n## 📧 Email Notifications\n\nThe system sends automated emails for:\n- Welcome message on registration\n- Password reset instructions\n- Password change confirmation\n- Order placement confirmation\n- Order status updates\n\n## 🚀 Deployment\n\n### Environment Variables for Production\n```env\nNODE_ENV=production\nMONGO_URI=your_production_mongodb_uri\nJWT_SECRET=your_production_jwt_secret\nSMTP_HOST=your_smtp_host\nSMTP_USER=your_smtp_user\nSMTP_PASS=your_smtp_password\n```\n\n### Build for Production\n```bash\nnpm run build\nnpm start\n```\n\n## 🧪 Testing\n\n### Test Credentials (After Seeding)\n```\nAdmin: admin@example.com / Admin123!\nVendor: john@vendor.com / Vendor123!\nCustomer: alice@customer.com / Customer123!\n```\n\n### API Testing\nUse the Swagger UI at `/api-docs` or tools like Postman to test the API endpoints.\n\n## 📊 Database Seeding\n\n```bash\n# Seed all data\nnpm run seed\n\n# Seed specific data types\nnpm run seed:users\nnpm run seed:products\nnpm run seed:reviews\n```\n\n## 🔧 Available Scripts\n\n- `npm run dev` - Start development server with hot reload\n- `npm run build` - Build for production\n- `npm start` - Start production server\n- `npm run seed` - Seed database with sample data\n\n## 📈 Performance Optimizations\n\n- **Database Indexing** - Optimized queries with strategic indexes\n- **Pagination** - Efficient data loading\n- **Aggregation Pipelines** - Complex analytics queries\n- **Connection Pooling** - Optimized database connections\n- **Caching Headers** - Static file caching\n\n## 🤝 Contributing\n\n1. Fork the repository\n2. Create a feature branch\n3. Make your changes\n4. Add tests if applicable\n5. Submit a pull request\n\n## 📄 License\n\nThis project is licensed under the MIT License.\n\n## 🆘 Support\n\nFor support and questions:\n- Check the API documentation at `/api-docs`\n- Review the health check endpoint at `/health`\n- Check server logs for detailed error information\n\n## 🔄 API Versioning\n\nThe API follows semantic versioning. Current version: v1.0.0\n\n---\n\n**Built with ❤️ using Node.js, TypeScript, and MongoDB**