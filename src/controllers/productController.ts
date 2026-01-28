/**
 * @swagger
 * tags:
 *   - name: Product
 *     description: Product management
 */
import { Request, Response } from 'express';
import mongoose, { Model } from 'mongoose';
import Product, { IProduct } from '../models/Product';

const ProductModel = Product as Model<IProduct>;

/**
 * @swagger
 * /api/products:
 *   post:
 *     summary: Create a new product
 *     tags: [Product]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - price
 *               - category
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Laptop"
 *               description:
 *                 type: string
 *                 example: "High performance laptop"
 *               price:
 *                 type: number
 *                 example: 1200
 *               category:
 *                 type: string
 *                 description: "Valid MongoDB ObjectId"
 *                 example: "696dc79c288a7dee75fea400"
 *               inStock:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: Product created successfully
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
export const createProduct = async (req: any, res: Response) => {
  try {
    const { name, price, category, description, inStock } = req.body;

    // Validate required fields
    if (!name || !price || !category) {
      return res.status(400).json({
        error: "Missing required fields: name, price, category"
      });
    }

    // Validate category is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(category as string)) {
      return res.status(400).json({
        error: "Invalid category ID format. Category must be a valid MongoDB ObjectId"
      });
    }

    // Validate price
    if (typeof price !== 'number' || price <= 0) {
      return res.status(400).json({
        error: "Price must be a positive number"
      });
    }

    // Create product with vendorId from authenticated user
    const product = new ProductModel({
      name,
      description: description || "",
      price,
      category,
      vendorId: req.user,
      inStock: inStock !== undefined ? inStock : true
    });

    await product.save();

    return res.status(201).json({
      message: "Product created successfully",
      product
    });
  } catch (error: any) {
    console.error("Create product error:", error);
    return res.status(500).json({
      error: error.message || "Internal server error"
    });
  }
};

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Get all products with pagination, filtering, sorting, and search
 *     tags: [Product]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of products per page
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category ID
 *       - in: query
 *         name: inStock
 *         schema:
 *           type: boolean
 *         description: Filter by stock status
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *         description: Minimum price filter
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *         description: Maximum price filter
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [name, price, createdAt]
 *           default: createdAt
 *         description: Sort field
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Sort order
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search in product name and description
 *     responses:
 *       200:
 *         description: Products retrieved successfully
 *       500:
 *         description: Server error
 */
export const getAllProducts = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    
    const { category, inStock, minPrice, maxPrice, sortBy = 'createdAt', sortOrder = 'desc', search } = req.query;

    // Build filter object
    const filter: any = {};
    
    if (category) filter.category = category;
    if (inStock !== undefined) filter.inStock = inStock === 'true';
    
    // Price range filter
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice as string);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice as string);
    }
    
    // Search filter
    if (search) {
      filter.$text = { $search: search };
    }

    // Build sort object
    const sortObj: any = {};
    sortObj[sortBy as string] = sortOrder === 'asc' ? 1 : -1;

    const products = await ProductModel.find(filter)
      .populate('category', 'name')
      .populate('vendorId', 'username email')
      .sort(sortObj)
      .skip(skip)
      .limit(limit);

    const total = await ProductModel.countDocuments(filter);

    return res.status(200).json({
      message: "Products retrieved successfully",
      products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error: any) {
    console.error("Get all products error:", error);
    return res.status(500).json({
      error: error.message || "Internal server error"
    });
  }
};

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     summary: Get a single product by ID
 *     tags: [Product]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
 *     responses:
 *       200:
 *         description: Product retrieved successfully
 *       400:
 *         description: Invalid product ID
 *       404:
 *         description: Product not found
 *       500:
 *         description: Server error
 */
export const getProductById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Check if id exists
    if (!id) {
      return res.status(400).json({
        error: "Product ID is required"
      });
    }

    // Validate MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(id as string)) {
      return res.status(400).json({
        error: "Invalid product ID format"
      });
    }

    const product = await ProductModel.findById(id)
      .populate('category', 'name')
      .populate('vendorId', 'username email');

    if (!product) {
      return res.status(404).json({
        error: "Product not found"
      });
    }

    return res.status(200).json({
      message: "Product retrieved successfully",
      product
    });
  } catch (error: any) {
    console.error("Get product error:", error);
    return res.status(500).json({
      error: error.message || "Internal server error"
    });
  }
};

/**
 * @swagger
 * /api/products/{id}:
 *   put:
 *     summary: Update a product (Vendor can only update own products)
 *     tags: [Product]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               category:
 *                 type: string
 *               stock:
 *                 type: number
 *               inStock:
 *                 type: boolean
 *             example:
 *               name: "Updated Laptop"
 *               description: "Updated description"
 *               price: 1300
 *               stock: 25
 *               inStock: true
 *     responses:
 *       200:
 *         description: Product updated successfully
 *       400:
 *         description: Invalid input
 *       403:
 *         description: Forbidden - Not your product
 *       404:
 *         description: Product not found
 *       500:
 *         description: Server error
 */
export const updateProduct = async (req: any, res: Response) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        error: "Product ID is required"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id as string)) {
      return res.status(400).json({
        error: "Invalid product ID format"
      });
    }

    // Find the product first
    const existingProduct = await ProductModel.findById(id);
    if (!existingProduct) {
      return res.status(404).json({
        error: "Product not found"
      });
    }

    // Check ownership for vendors
    if (req.userRole === 'Vendor' && existingProduct.vendorId.toString() !== req.user) {
      return res.status(403).json({
        error: "Forbidden - You can only update your own products"
      });
    }

    // Validate category if provided
    if (req.body.category && !mongoose.Types.ObjectId.isValid(req.body.category as string)) {
      return res.status(400).json({
        error: "Invalid category ID format. Category must be a valid MongoDB ObjectId"
      });
    }

    // Validate price if provided
    if (req.body.price !== undefined) {
      if (typeof req.body.price !== 'number' || req.body.price <= 0) {
        return res.status(400).json({
          error: "Price must be a positive number"
        });
      }
    }

    // Validate stock if provided
    if (req.body.stock !== undefined) {
      if (typeof req.body.stock !== 'number' || req.body.stock < 0) {
        return res.status(400).json({
          error: "Stock must be a non-negative number"
        });
      }
      // Auto-update inStock based on stock
      req.body.inStock = req.body.stock > 0;
    }

    const product = await ProductModel.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('category', 'name')
      .populate('vendorId', 'username email');

    return res.status(200).json({
      message: "Product updated successfully",
      product
    });
  } catch (error: any) {
    console.error("Update product error:", error);
    return res.status(400).json({
      error: error.message || "Invalid input"
    });
  }
};

/**
 * @swagger
 * /api/products/{id}:
 *   delete:
 *     summary: Delete a product (Vendor can only delete own products)
 *     tags: [Product]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
 *     responses:
 *       200:
 *         description: Product deleted successfully
 *       400:
 *         description: Invalid product ID
 *       403:
 *         description: Forbidden - Not your product
 *       404:
 *         description: Product not found
 *       500:
 *         description: Server error
 */
export const deleteProduct = async (req: any, res: Response) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        error: "Product ID is required"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id as string)) {
      return res.status(400).json({
        error: "Invalid product ID format"
      });
    }

    // Find the product first
    const product = await ProductModel.findById(id);
    if (!product) {
      return res.status(404).json({
        error: "Product not found"
      });
    }

    // Check ownership for vendors
    if (req.userRole === 'Vendor' && product.vendorId.toString() !== req.user) {
      return res.status(403).json({
        error: "Forbidden - You can only delete your own products"
      });
    }

    // Delete product images if they exist
    if (product.images && product.images.length > 0) {
      const { deleteFile } = await import('../middleware/uploadMiddleware.js');
      product.images.forEach(image => {
        deleteFile(image);
      });
    }

    await ProductModel.findByIdAndDelete(id);

    return res.status(200).json({
      message: "Product deleted successfully",
      product
    });
  } catch (error: any) {
    console.error("Delete product error:", error);
    return res.status(500).json({
      error: error.message || "Internal server error"
    });
  }
};

/**
 * @swagger
 * /api/products/{id}/upload-images:
 *   post:
 *     summary: Upload product images (Vendor can only upload to own products)
 *     tags: [Product]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Images uploaded successfully
 *       400:
 *         description: No files uploaded or invalid files
 *       403:
 *         description: Forbidden - Not your product
 *       404:
 *         description: Product not found
 *       500:
 *         description: Server error
 */
export const uploadProductImages = async (req: any, res: Response) => {
  try {
    const { id } = req.params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid product ID" });
    }

    const product = await ProductModel.findById(id);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    // Check ownership for vendors
    if (req.userRole === 'Vendor' && product.vendorId.toString() !== req.user) {
      return res.status(403).json({
        error: "Forbidden - You can only upload images to your own products"
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "No files uploaded" });
    }

    // Delete old images
    if (product.images && product.images.length > 0) {
      const { deleteFile } = await import('../middleware/uploadMiddleware.js');
      product.images.forEach(image => {
        deleteFile(image);
      });
    }

    // Add new image filenames
    product.images = req.files.map((file: any) => file.filename);
    await product.save();

    return res.status(200).json({
      message: "Images uploaded successfully",
      images: product.images.map(img => `/uploads/${img}`)
    });
  } catch (error: any) {
    console.error("Upload product images error:", error);
    return res.status(500).json({
      error: error.message || "Internal server error"
    });
  }
};

export const deleteAllProducts = async (req: any, res: Response) => {
  try {
    // Check if user is Admin
    if (req.userRole !== 'Admin') {
      return res.status(403).json({
        error: "Forbidden - Only admins can delete all products"
      });
    }

    const result = await ProductModel.deleteMany({});

    return res.status(200).json({
      message: "All products deleted successfully",
      deletedCount: result.deletedCount
    });
  } catch (error: any) {
    console.error("Delete all products error:", error);
    return res.status(500).json({
      error: error.message || "Internal server error"
    });
  }
};
