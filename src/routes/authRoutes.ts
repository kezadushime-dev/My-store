import { 
  register, 
  login, 
  getProfile, 
  changePassword, 
  createTestUser,
  forgotPassword,
  resetPassword,
  uploadProfileImage,
  getAllUsers,
  deleteUser
} from '../controllers/authController';
import { authMiddleware } from '../middleware/authMiddleware';
import { roleMiddleware } from '../middleware/roleMiddleware';
import { upload } from '../middleware/uploadMiddleware';

const router = require('express').Router();

// Public routes
router.post('/register', upload.single('profileImage'), register);
router.post('/login', login);
router.post('/test-user', createTestUser);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

// Protected routes
router.get('/profile', authMiddleware, getProfile);
router.put('/change-password', authMiddleware, changePassword);
router.post('/upload-profile-image', authMiddleware, upload.single('profileImage'), uploadProfileImage);

// Admin only routes
router.get('/users', authMiddleware, roleMiddleware(['Admin']), getAllUsers);
router.delete('/users/:id', authMiddleware, roleMiddleware(['Admin']), deleteUser);

export default router;