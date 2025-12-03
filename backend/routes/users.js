import express from 'express';
import {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  getUserStats,
  toggleUserStatus
} from '../controllers/userController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// Admin routes (place before param routes to avoid shadowing)
router.get('/', protect, admin, getUsers);
router.put('/:id', protect, admin, updateUser);
router.delete('/:id', protect, admin, deleteUser);
router.get('/admin/stats', protect, admin, getUserStats);
router.put('/:id/toggle-status', protect, admin, toggleUserStatus);

// Public routes
router.get('/:id', getUser);

export default router;