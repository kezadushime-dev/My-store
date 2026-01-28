/**
 * @swagger
 * tags:
 *   name: Product Stats
 *   description: Product statistics and analytics
 */

import { Request, Response } from 'express';
import Product from '../models/Product';

/**
 * @swagger
 * /api/product-stats:
 *   get:
 *     summary: Get product statistics
 *     tags: [Product Stats]
 *     responses:
 *       200:
 *         description: Statistics retrieved successfully
 */
export const getProductStats = async (req: Request, res: Response) => {
  try {
    const stats = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          totalProducts: { $sum: 1 },
          avgPrice: { $avg: '$price' },
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' },
          totalStock: { $sum: '$stock' }
        }
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'categoryInfo'
        }
      },
      {
        $unwind: '$categoryInfo'
      },
      {
        $project: {
          _id: 1,
          categoryName: '$categoryInfo.name',
          totalProducts: 1,
          avgPrice: { $round: ['$avgPrice', 2] },
          minPrice: 1,
          maxPrice: 1,
          totalStock: 1
        }
      }
    ]);

    return res.status(200).json({
      success: true,
      message: 'Product statistics retrieved successfully',
      stats
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @swagger
 * /api/product-stats/top:
 *   get:
 *     summary: Get top 10 most expensive products
 *     tags: [Product Stats]
 *     responses:
 *       200:
 *         description: Top products retrieved successfully
 */
export const getTopProducts = async (req: Request, res: Response) => {
  try {
    const topProducts = await Product.find()
      .sort({ price: -1 })
      .limit(10)
      .populate('category', 'name')
      .populate('vendorId', 'username');

    return res.status(200).json({
      success: true,
      message: 'Top 10 most expensive products',
      products: topProducts
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @swagger
 * /api/product-stats/low-stock:
 *   get:
 *     summary: Get products with low stock (stock <= 10)
 *     tags: [Product Stats]
 *     parameters:
 *       - in: query
 *         name: threshold
 *         schema:
 *           type: number
 *           default: 10
 *         description: Stock threshold
 *     responses:
 *       200:
 *         description: Low stock products retrieved successfully
 */
export const getLowStockProducts = async (req: Request, res: Response) => {
  try {
    const threshold = parseInt(req.query.threshold as string) || 10;

    const lowStockProducts = await Product.find({ stock: { $lte: threshold } })
      .sort({ stock: 1 })
      .populate('category', 'name')
      .populate('vendorId', 'username email');

    return res.status(200).json({
      success: true,
      message: `Products with stock <= ${threshold}`,
      count: lowStockProducts.length,
      products: lowStockProducts
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @swagger
 * /api/product-stats/price-distribution:
 *   get:
 *     summary: Get price distribution of products
 *     tags: [Product Stats]
 *     responses:
 *       200:
 *         description: Price distribution retrieved successfully
 */
export const getPriceDistribution = async (req: Request, res: Response) => {
  try {
    const distribution = await Product.aggregate([
      {
        $bucket: {
          groupBy: '$price',
          boundaries: [0, 100, 500, 1000, 5000, 10000],
          default: '10000+',
          output: {
            count: { $sum: 1 },
            products: { $push: '$name' }
          }
        }
      }
    ]);

    return res.status(200).json({
      success: true,
      message: 'Price distribution retrieved successfully',
      distribution
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
