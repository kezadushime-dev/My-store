# Advanced Features Testing Guide

## Setup

1. **Seed the database with test data:**
```bash
npm run seed
```

This will create:
- 3 users (Admin, Vendor, Customer)
- 5 categories
- 50 products with random prices and stock

Test credentials:
- Admin: `admin@example.com` / `Password123!`
- Vendor: `vendor1@example.com` / `Password123!`
- Customer: `customer1@example.com` / `Password123!`

---

## Part A: Database Indexing (Already Implemented)

Indexes improve query performance automatically. Test by:

```bash
# Get all products (uses indexes)
GET http://localhost:3000/api/products

# Search products (uses text index)
GET http://localhost:3000/api/products?search=laptop
```

---

## Part B: Transactions (Already Implemented in Orders)

### Test Order Creation with Stock Reduction

```bash
# 1. Login as customer
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "customer1@example.com",
  "password": "Password123!"
}

# 2. Add products to cart
POST http://localhost:3000/api/cart
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "productId": "PRODUCT_ID",
  "quantity": 2
}

# 3. Create order (reduces stock atomically)
POST http://localhost:3000/api/orders
Authorization: Bearer YOUR_TOKEN

# 4. Cancel order (restores stock atomically)
PATCH http://localhost:3000/api/orders/ORDER_ID/cancel
Authorization: Bearer YOUR_TOKEN
```

---

## Part C: Aggregation - Product Statistics

### 1. Get Product Stats by Category

```bash
GET http://localhost:3000/api/product-stats
```

**Response:**
```json
{
  "success": true,
  "message": "Product statistics retrieved successfully",
  "stats": [
    {
      "_id": "category_id",
      "categoryName": "Electronics",
      "totalProducts": 10,
      "avgPrice": 450.50,
      "minPrice": 50,
      "maxPrice": 1200,
      "totalStock": 250
    }
  ]
}
```

### 2. Get Top 10 Most Expensive Products

```bash
GET http://localhost:3000/api/product-stats/top
```

### 3. Get Low Stock Products

```bash
# Default threshold: 10
GET http://localhost:3000/api/product-stats/low-stock

# Custom threshold
GET http://localhost:3000/api/product-stats/low-stock?threshold=20
```

### 4. Get Price Distribution

```bash
GET http://localhost:3000/api/product-stats/price-distribution
```

**Response:**
```json
{
  "success": true,
  "distribution": [
    {
      "_id": 0,
      "count": 5,
      "products": ["Product 1", "Product 2"]
    },
    {
      "_id": 100,
      "count": 15,
      "products": ["Product 3", "Product 4"]
    }
  ]
}
```

---

## Part D: Population & References (Already Implemented)

### Test Product Population

```bash
# Get product with populated category and vendor
GET http://localhost:3000/api/products/PRODUCT_ID
```

**Response includes populated data:**
```json
{
  "product": {
    "_id": "...",
    "name": "Laptop",
    "category": {
      "_id": "...",
      "name": "Electronics"
    },
    "vendorId": {
      "_id": "...",
      "username": "vendor1",
      "email": "vendor1@example.com"
    }
  }
}
```

---

## Part F: API Best Practices - Pagination, Filtering, Sorting & Search

### 1. Pagination

```bash
# Page 1, 10 items per page (default)
GET http://localhost:3000/api/products

# Page 2, 20 items per page
GET http://localhost:3000/api/products?page=2&limit=20
```

**Response:**
```json
{
  "products": [...],
  "pagination": {
    "page": 2,
    "limit": 20,
    "total": 50,
    "pages": 3
  }
}
```

### 2. Filtering

```bash
# Filter by category
GET http://localhost:3000/api/products?category=CATEGORY_ID

# Filter by stock status
GET http://localhost:3000/api/products?inStock=true

# Filter by price range
GET http://localhost:3000/api/products?minPrice=100&maxPrice=500

# Combine filters
GET http://localhost:3000/api/products?category=CATEGORY_ID&minPrice=100&maxPrice=500&inStock=true
```

### 3. Sorting

```bash
# Sort by price (ascending)
GET http://localhost:3000/api/products?sortBy=price&sortOrder=asc

# Sort by price (descending)
GET http://localhost:3000/api/products?sortBy=price&sortOrder=desc

# Sort by name
GET http://localhost:3000/api/products?sortBy=name&sortOrder=asc

# Sort by creation date (newest first)
GET http://localhost:3000/api/products?sortBy=createdAt&sortOrder=desc
```

### 4. Search

```bash
# Search in product name and description
GET http://localhost:3000/api/products?search=laptop

# Search with pagination
GET http://localhost:3000/api/products?search=phone&page=1&limit=10
```

### 5. Combined Query (All Features Together)

```bash
# Search for "laptop" in Electronics category, price 500-2000, sort by price ascending, page 1
GET http://localhost:3000/api/products?search=laptop&category=CATEGORY_ID&minPrice=500&maxPrice=2000&sortBy=price&sortOrder=asc&page=1&limit=10
```

---

## User Pagination & Sorting (Admin Only)

```bash
# Login as admin first
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "Password123!"
}

# Get users with pagination
GET http://localhost:3000/api/auth/users?page=1&limit=10
Authorization: Bearer ADMIN_TOKEN

# Filter by role
GET http://localhost:3000/api/auth/users?role=Customer
Authorization: Bearer ADMIN_TOKEN

# Search users
GET http://localhost:3000/api/auth/users?search=john
Authorization: Bearer ADMIN_TOKEN
```

---

## Testing Workflow Example

### Complete E-Commerce Flow:

1. **Seed database:**
```bash
npm run seed
```

2. **Login as customer:**
```bash
POST http://localhost:3000/api/auth/login
{
  "email": "customer1@example.com",
  "password": "Password123!"
}
```

3. **Browse products with filters:**
```bash
GET http://localhost:3000/api/products?category=ELECTRONICS_ID&minPrice=100&maxPrice=1000&sortBy=price&sortOrder=asc
```

4. **Search for specific product:**
```bash
GET http://localhost:3000/api/products?search=laptop
```

5. **Add to cart:**
```bash
POST http://localhost:3000/api/cart
Authorization: Bearer TOKEN
{
  "productId": "PRODUCT_ID",
  "quantity": 2
}
```

6. **Create order (transaction):**
```bash
POST http://localhost:3000/api/orders
Authorization: Bearer TOKEN
```

7. **Check low stock (Admin):**
```bash
GET http://localhost:3000/api/product-stats/low-stock
```

8. **View statistics:**
```bash
GET http://localhost:3000/api/product-stats
```

---

## Swagger UI Testing

All endpoints are documented in Swagger UI:

```
http://localhost:3000/api-docs
```

Use the "Try it out" button to test each endpoint directly from the browser.

---

## Performance Testing

Test index performance:

```bash
# Without index (slow on large datasets)
# With index (fast)
GET http://localhost:3000/api/products?search=laptop

# Measure response time difference
```

---

## Summary of Features

✅ **Indexing**: Automatic performance optimization
✅ **Transactions**: Order creation/cancellation with stock management
✅ **Aggregation**: Statistics, top products, low stock, price distribution
✅ **Population**: Related data (category, vendor) automatically loaded
✅ **Seeding**: Test data generation
✅ **Pagination**: Page-based results
✅ **Filtering**: By category, price, stock
✅ **Sorting**: By name, price, date
✅ **Search**: Full-text search in name and description
