/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: User authentication and profile management   
 */
import { Request, Response } from 'express';
import User from '../models/User';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { sendEmail, emailTemplates } from '../services/emailService';
import { deleteFile } from '../middleware/uploadMiddleware';

const JWT_SECRET = process.env.JWT_SECRET || 'ijambo_ryihariye_321';

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user with optional profile picture
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - email
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *                 example: keza_kevin
 *               email:
 *                 type: string
 *                 example: kevin@gmail.com
 *               password:
 *                 type: string
 *                 example: Password123!
 *               role:
 *                 type: string
 *                 enum: [Customer, Admin, Vendor]
 *                 example: Customer
 *               profileImage:
 *                 type: string
 *                 format: binary
 *                 description: Optional profile picture
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Bad request - Email already in use or missing fields
 *       500:
 *         description: Server error
 */
export const register = async (req: any, res: Response) => {
  try {
    const { username, email, password, role } = req.body;

    // Validate required fields
    if (!username || !email || !password) {
      return res.status(400).json({ 
        error: "Missing required fields: username, email, password" 
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: "Invalid email format" });
    }

    // Validate password strength
    if (password.length < 8) {
      return res.status(400).json({ 
        error: "Password must be at least 8 characters long" 
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "Email already in use" });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user
    const newUser = new User({
      username,
      email,
      password: hashedPassword,
      role: role || 'Customer',
      profileImage: req.file ? req.file.filename : null
    });

    await newUser.save();

    // Send welcome email
    let emailSent = false;
    try {
      const welcomeEmail = emailTemplates.welcome(username);
      emailSent = await sendEmail({
        to: email,
        subject: welcomeEmail.subject,
        html: welcomeEmail.html
      });
      console.log(`Welcome email ${emailSent ? 'sent successfully' : 'failed to send'} to ${email}`);
    } catch (emailError) {
      console.error('Email sending error:', emailError);
      emailSent = false;
    }

    return res.status(201).json({
      message: "User registered successfully",
      emailSent: emailSent,
      user: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
        profileImage: newUser.profileImage ? `/uploads/${newUser.profileImage}` : null
      }
    });
  } catch (error: any) {
    console.error("Register error:", error);
    return res.status(500).json({ 
      error: "Registration failed",
      message: error.message || "Internal server error",
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login user and generate JWT token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: kevin@gmail.com
 *               password:
 *                 type: string
 *                 example: Password123!
 *     responses:
 *       200:
 *         description: Login successful
 *       400:
 *         description: Bad request - Missing email or password
 *       401:
 *         description: Invalid email or password
 *       500:
 *         description: Server error
 */
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        error: "Missing required fields: email, password" 
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Send login notification email
    let emailSent = false;
    console.log('About to send login notification email...');
    try {
      const loginEmail = emailTemplates.loginNotification(user.username, new Date().toLocaleString());
      console.log('Email template created, calling sendEmail...');
      emailSent = await sendEmail({
        to: user.email,
        subject: loginEmail.subject,
        html: loginEmail.html
      });
      console.log(`Login notification email ${emailSent ? 'sent successfully' : 'failed to send'} to ${user.email}`);
    } catch (emailError) {
      console.error('Login notification email failed:', emailError);
      emailSent = false;
    }

    return res.status(200).json({
      message: "Login successful",
      emailSent: emailSent,
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (error: any) {
    console.error("Login error:", error);
    return res.status(500).json({ 
      error: error.message || "Internal server error" 
    });
  }
};

export const getProfile = async (req: any, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized - No token provided" });
    }

    const user = await User.findById(req.user).select('-password');
    
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.status(200).json({
      message: "Profile retrieved successfully",
      user
    });
  } catch (error: any) {
    console.error("Get profile error:", error);
    return res.status(500).json({ 
      error: error.message || "Internal server error" 
    });
  }
};

/**
 * @swagger
 * /auth/forgot-password:
 *   post:
 *     summary: Request password reset
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 example: kevin@gmail.com
 *     responses:
 *       200:
 *         description: Password reset email sent
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour

    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = resetTokenExpiry;
    await user.save();

    // Send reset email
    try {
      const resetEmail = emailTemplates.passwordReset(user.username, resetToken);
      await sendEmail({
        to: email,
        subject: resetEmail.subject,
        html: resetEmail.html
      });
      console.log(`Password reset email sent to ${email}`);
    } catch (emailError) {
      console.error('Password reset email failed:', emailError);
    }

    return res.status(200).json({
      message: "Password reset email sent successfully"
    });
  } catch (error: any) {
    console.error("Forgot password error:", error);
    return res.status(500).json({ 
      error: error.message || "Internal server error" 
    });
  }
};

/**
 * @swagger
 * /auth/reset-password:
 *   post:
 *     summary: Reset password using token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *               - newPassword
 *             properties:
 *               token:
 *                 type: string
 *                 example: abc123def456
 *               newPassword:
 *                 type: string
 *                 example: NewPassword123!
 *     responses:
 *       200:
 *         description: Password reset successfully
 *       400:
 *         description: Invalid or expired token
 *       500:
 *         description: Server error
 */
export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ 
        error: "Token and new password are required" 
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ 
        error: "Password must be at least 8 characters long" 
      });
    }

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: new Date() }
    });

    if (!user) {
      return res.status(400).json({ 
        error: "Invalid or expired reset token" 
      });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password and clear reset token
    user.password = hashedPassword;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    // Send confirmation email
    const confirmEmail = emailTemplates.passwordChanged(user.username);
    await sendEmail({
      to: user.email,
      subject: confirmEmail.subject,
      html: confirmEmail.html
    });

    return res.status(200).json({
      message: "Password reset successfully"
    });
  } catch (error: any) {
    console.error("Reset password error:", error);
    return res.status(500).json({ 
      error: error.message || "Internal server error" 
    });
  }
};

export const changePassword = async (req: any, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized - No token provided" });
    }

    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ 
        error: "Missing required fields: oldPassword, newPassword" 
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ 
        error: "New password must be at least 8 characters long" 
      });
    }

    if (oldPassword === newPassword) {
      return res.status(400).json({ 
        error: "New password must be different from old password" 
      });
    }

    const user = await User.findById(req.user);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ 
        error: "Current password is incorrect" 
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    user.password = hashedPassword;
    await user.save();

    // Send confirmation email
    const confirmEmail = emailTemplates.passwordChanged(user.username);
    await sendEmail({
      to: user.email,
      subject: confirmEmail.subject,
      html: confirmEmail.html
    });

    return res.status(200).json({ 
      message: "Password updated successfully" 
    });
  } catch (error: any) {
    console.error("Change password error:", error);
    return res.status(500).json({ 
      error: error.message || "Internal server error" 
    });
  }
};

/**
 * @swagger
 * /auth/upload-profile-image:
 *   post:
 *     summary: Upload profile image
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               profileImage:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Profile image uploaded successfully
 *       400:
 *         description: No file uploaded or invalid file
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
export const uploadProfileImage = async (req: any, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const user = await User.findById(req.user);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Delete old profile image if exists
    if (user.profileImage) {
      deleteFile(user.profileImage);
    }

    // Update user with new image filename
    user.profileImage = req.file.filename;
    await user.save();

    // Send profile update notification
    try {
      const profileEmail = emailTemplates.profileImageUploaded(user.username);
      await sendEmail({
        to: user.email,
        subject: profileEmail.subject,
        html: profileEmail.html
      });
    } catch (emailError) {
      console.error('Profile update email failed:', emailError);
    }

    return res.status(200).json({
      message: "Profile image uploaded successfully",
      imageUrl: `/uploads/${req.file.filename}`
    });
  } catch (error: any) {
    console.error("Upload profile image error:", error);
    return res.status(500).json({ 
      error: error.message || "Internal server error" 
    });
  }
};

/**
 * @swagger
 * /auth/users:
 *   get:
 *     summary: Get all users (Admin only)
 *     tags: [Auth]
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
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [Customer, Admin, Vendor]
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Users retrieved successfully
 *       403:
 *         description: Forbidden - Admin only
 *       500:
 *         description: Server error
 */
export const getAllUsers = async (req: any, res: Response) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { role, search } = req.query;

    let filter: any = {};
    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(filter)
      .select('-password -resetPasswordToken')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(filter);

    return res.status(200).json({
      message: "Users retrieved successfully",
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error: any) {
    console.error("Get all users error:", error);
    return res.status(500).json({ 
      error: error.message || "Internal server error" 
    });
  }
};

/**
 * @swagger
 * /auth/users/{id}:
 *   delete:
 *     summary: Delete user (Admin only)
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User deleted successfully
 *       403:
 *         description: Forbidden - Admin only
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
export const deleteUser = async (req: any, res: Response) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Delete profile image if exists
    if (user.profileImage) {
      deleteFile(user.profileImage);
    }

    await User.findByIdAndDelete(id);

    return res.status(200).json({
      message: "User deleted successfully"
    });
  } catch (error: any) {
    console.error("Delete user error:", error);
    return res.status(500).json({ 
      error: error.message || "Internal server error" 
    });
  }
};

export const createTestUser = async (req: Request, res: Response) => {
  try {
    const testEmail = "test@gmail.com";
    const testPassword = "Password123!";

    const existingUser = await User.findOne({ email: testEmail });
    if (existingUser) {
      return res.status(200).json({ 
        message: "Test user already exists",
        credentials: {
          email: testEmail,
          password: testPassword
        }
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(testPassword, salt);

    const testUser = new User({
      username: "test_user",
      email: testEmail,
      password: hashedPassword,
      role: "Customer"
    });

    await testUser.save();

    console.log("✅ Test user created:", testEmail);

    return res.status(201).json({
      message: "Test user created successfully",
      credentials: {
        email: testEmail,
        password: testPassword
      },
      user: {
        id: testUser._id,
        username: testUser.username,
        email: testUser.email,
        role: testUser.role
      }
    });
  } catch (error: any) {
    console.error("Create test user error:", error);
    return res.status(500).json({ 
      error: error.message || "Internal server error" 
    });
  }
};