import express from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import { 
  addReview, 
  getProductReviews, 
  getUserReviews, 
  updateReview, 
  deleteReview 
} from '../controllers/reviewController';

const router = express.Router();

// Protected routes (require authentication)
router.post('/', authMiddleware, addReview);
router.put('/:id', authMiddleware, updateReview);
router.delete('/:id', authMiddleware, deleteReview);

// Public routes
router.get('/products/:productId/reviews', getProductReviews);

// User-specific routes
router.get('/users/me/reviews', authMiddleware, getUserReviews);

export default router;