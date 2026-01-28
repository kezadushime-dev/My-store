import { 
  createProduct, 
  getAllProducts,
  getProductById, 
  updateProduct, 
  deleteProduct,
  deleteAllProducts,
  uploadProductImages
} from '../controllers/productController';
import { authMiddleware } from '../middleware/authMiddleware';
import { roleMiddleware } from '../middleware/roleMiddleware';
import { upload } from '../middleware/uploadMiddleware';

const router = require('express').Router();

// Public routes
router.get('/', getAllProducts);
router.get('/:id', getProductById);

// Protected routes (require authentication)
router.post('/', authMiddleware, roleMiddleware(['Admin', 'Vendor']), createProduct);
router.put('/:id', authMiddleware, roleMiddleware(['Admin', 'Vendor']), updateProduct);
router.delete('/:id', authMiddleware, roleMiddleware(['Admin', 'Vendor']), deleteProduct);
router.post('/:id/upload-images', authMiddleware, roleMiddleware(['Admin', 'Vendor']), upload.array('images', 5), uploadProductImages);

// Admin only routes
router.delete('/', authMiddleware, roleMiddleware(['Admin']), deleteAllProducts);

export default router;