import express from 'express';
import { getDashboardStats, getUsers, updateUserRole } from '../controllers/adminController.js';
import { authMiddleware } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';

const router = express.Router();

// Get all users (admin only)
router.get('/users', authMiddleware, requireRole('admin'), getUsers);

// Update user role (admin only)
router.put('/users/:id/role', authMiddleware, requireRole('admin'), updateUserRole);

// Admin dashboard stats (admin only)
router.get('/dashboard/stats', authMiddleware, requireRole('admin'), getDashboardStats);

export default router;
