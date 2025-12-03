import express from 'express';
import {
  getMovieReviews,
  getUserReviews,
  createOrUpdateReview,
  getReview,
  updateReview,
  deleteReview,
  toggleLike,
  getAllReviews,
  moderateReview
} from '../controllers/reviewController.js';
import { protect, admin } from '../middleware/auth.js';
import { validateReview } from '../middleware/validation.js';

const router = express.Router();

// Public routes
router.get('/movie/:movieId', getMovieReviews);
router.get('/user/:userId', getUserReviews);

// Admin routes (place before param routes to avoid shadowing)
router.get('/admin/all', protect, admin, getAllReviews);

// Public param and protected routes
router.get('/:id', getReview);

// Protected routes
router.post('/movie/:movieId', protect, validateReview, createOrUpdateReview);
router.put('/:id', protect, validateReview, updateReview);
router.delete('/:id', protect, deleteReview);
router.post('/:id/like', protect, toggleLike);

// Admin moderation route
router.put('/:id/moderate', protect, admin, moderateReview);

export default router;