/**
 * @swagger
 * tags:
 *   name: Reviews
 *   description: Product review management
 */

import { Response } from 'express';
import Review from '../models/Review';
import Product from '../models/Product';
import { AuthRequest } from '../type';

/**
 * @swagger
 * /api/reviews:
 *   post:
 *     summary: Add a review for a product
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *               - rating
 *             properties:
 *               productId:
 *                 type: string
 *                 example: 65a12f9e8c9b123456789012
 *               rating:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 5
 *                 example: 4
 *               comment:
 *                 type: string
 *                 example: Great product, highly recommended!
 *     responses:
 *       201:
 *         description: Review added successfully
 *       400:
 *         description: Invalid input or user already reviewed this product
 *       404:
 *         description: Product not found
 *       500:
 *         description: Server error
 */
export const addReview = async (req: AuthRequest, res: Response) => {
  try {
    const { productId, rating, comment } = req.body;
    const userId = req.user;

    if (!productId || !rating) {
      return res.status(400).json({
        error: "Product ID and rating are required"
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        error: "Rating must be between 1 and 5"
      });
    }

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        error: "Product not found"
      });
    }

    // Check if user already reviewed this product
    const existingReview = await Review.findOne({ userId, productId });
    if (existingReview) {
      return res.status(400).json({
        error: "You have already reviewed this product"
      });
    }

    const review = new Review({
      userId,
      productId,
      rating,
      comment: comment || ""
    });

    await review.save();

    const populatedReview = await Review.findById(review._id)
      .populate('userId', 'username')
      .populate('productId', 'name');

    return res.status(201).json({
      message: "Review added successfully",
      review: populatedReview
    });
  } catch (error: any) {
    console.error("Add review error:", error);
    return res.status(500).json({
      error: error.message || "Internal server error"
    });
  }
};

/**
 * @swagger
 * /api/products/{productId}/reviews:
 *   get:
 *     summary: Get all reviews for a product
 *     tags: [Reviews]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Reviews retrieved successfully
 *       404:
 *         description: Product not found
 *       500:
 *         description: Server error
 */
export const getProductReviews = async (req: any, res: Response) => {
  try {
    const { productId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        error: "Product not found"
      });
    }

    const reviews = await Review.find({ productId })
      .populate('userId', 'username profileImage')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Review.countDocuments({ productId });

    // Calculate average rating
    const avgRating = await Review.aggregate([
      { $match: { productId: product._id } },
      { $group: { _id: null, avgRating: { $avg: "$rating" } } }
    ]);

    return res.status(200).json({
      message: "Reviews retrieved successfully",
      reviews,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      averageRating: avgRating.length > 0 ? avgRating[0].avgRating : 0
    });
  } catch (error: any) {
    console.error("Get product reviews error:", error);
    return res.status(500).json({
      error: error.message || "Internal server error"
    });
  }
};

/**
 * @swagger
 * /api/users/me/reviews:
 *   get:
 *     summary: Get current user's reviews
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: User reviews retrieved successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
export const getUserReviews = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const reviews = await Review.find({ userId })
      .populate('productId', 'name price images')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Review.countDocuments({ userId });

    return res.status(200).json({
      message: "Your reviews retrieved successfully",
      reviews,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error: any) {
    console.error("Get user reviews error:", error);
    return res.status(500).json({
      error: error.message || "Internal server error"
    });
  }
};

/**
 * @swagger
 * /api/reviews/{id}:
 *   put:
 *     summary: Update a review (own review only)
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Review ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               rating:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 5
 *                 example: 5
 *               comment:
 *                 type: string
 *                 example: Updated review comment
 *     responses:
 *       200:
 *         description: Review updated successfully
 *       400:
 *         description: Invalid input
 *       403:
 *         description: Forbidden - Not your review
 *       404:
 *         description: Review not found
 *       500:
 *         description: Server error
 */
export const updateReview = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user;

    const review = await Review.findById(id);
    if (!review) {
      return res.status(404).json({
        error: "Review not found"
      });
    }

    // Check if user owns this review
    if (review.userId.toString() !== userId) {
      return res.status(403).json({
        error: "You can only update your own reviews"
      });
    }

    if (rating && (rating < 1 || rating > 5)) {
      return res.status(400).json({
        error: "Rating must be between 1 and 5"
      });
    }

    if (rating) review.rating = rating;
    if (comment !== undefined) review.comment = comment;

    await review.save();

    const updatedReview = await Review.findById(id)
      .populate('userId', 'username')
      .populate('productId', 'name');

    return res.status(200).json({
      message: "Review updated successfully",
      review: updatedReview
    });
  } catch (error: any) {
    console.error("Update review error:", error);
    return res.status(500).json({
      error: error.message || "Internal server error"
    });
  }
};

/**
 * @swagger
 * /api/reviews/{id}:
 *   delete:
 *     summary: Delete a review (own review only)
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Review ID
 *     responses:
 *       200:
 *         description: Review deleted successfully
 *       403:
 *         description: Forbidden - Not your review
 *       404:
 *         description: Review not found
 *       500:
 *         description: Server error
 */
export const deleteReview = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user;

    const review = await Review.findById(id);
    if (!review) {
      return res.status(404).json({
        error: "Review not found"
      });
    }

    // Check if user owns this review
    if (review.userId.toString() !== userId) {
      return res.status(403).json({
        error: "You can only delete your own reviews"
      });
    }

    await Review.findByIdAndDelete(id);

    return res.status(200).json({
      message: "Review deleted successfully"
    });
  } catch (error: any) {
    console.error("Delete review error:", error);
    return res.status(500).json({
      error: error.message || "Internal server error"
    });
  }
};