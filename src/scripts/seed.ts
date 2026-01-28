import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import Product from '../models/Product';
import Category from '../models/Categories';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || '';

const seedDatabase = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    await Category.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create users
    const hashedPassword = await bcrypt.hash('Password123!', 10);
    
    const users = await User.insertMany([
      {
        username: 'admin',
        email: 'admin@example.com',
        password: hashedPassword,
        role: 'Admin'
      },
      {
        username: 'vendor1',
        email: 'vendor1@example.com',
        password: hashedPassword,
        role: 'Vendor'
      },
      {
        username: 'customer1',
        email: 'customer1@example.com',
        password: hashedPassword,
        role: 'Customer'
      }
    ]);
    console.log(`✅ Created ${users.length} users`);

    // Create categories
    const categories = await Category.insertMany([
      { name: 'Electronics' },
      { name: 'Clothing' },
      { name: 'Books' },
      { name: 'Home & Garden' },
      { name: 'Sports' }
    ]);
    console.log(`✅ Created ${categories.length} categories`);

    // Create products
    const vendor = users.find(u => u.role === 'Vendor');
    if (!vendor) {
      throw new Error('Vendor not found');
    }
    
    const products = [];

    for (let i = 0; i < 50; i++) {
      const category = categories[i % categories.length];
      if (!category) continue;
      
      products.push({
        name: `Product ${i + 1}`,
        description: `Description for product ${i + 1}`,
        price: Math.floor(Math.random() * 1000) + 10,
        category: category._id,
        vendorId: vendor._id,
        stock: Math.floor(Math.random() * 100),
        inStock: true,
        images: [
          'https://mmi-global.com/wp-content/uploads/2020/05/default-product-image.jpg',
        ]
      });
    }

    await Product.insertMany(products);
    console.log(`✅ Created ${products.length} products`);

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📝 Test credentials:');
    console.log('Admin: admin@example.com / Password123!');
    console.log('Vendor: vendor1@example.com / Password123!');
    console.log('Customer: customer1@example.com / Password123!');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();
