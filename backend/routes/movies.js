import express from 'express';
import {
  getMovies,
  getMovie,
  createMovie,
  updateMovie,
  deleteMovie,
  getGenres,
  getFeaturedMovies,
  getMovieStats
} from '../controllers/movieController.js';
import { protect, admin } from '../middleware/auth.js';
import { validateMovie } from '../middleware/validation.js';

const router = express.Router();

// Public routes
router.get('/', getMovies);
router.get('/genres', getGenres);
router.get('/featured', getFeaturedMovies);
// Protected routes (Admin only) - place before param routes to avoid shadowing
router.post('/', protect, admin, validateMovie, createMovie);
router.put('/:id', protect, admin, validateMovie, updateMovie);
router.delete('/:id', protect, admin, deleteMovie);
router.get('/admin/stats', protect, admin, getMovieStats);

// Public param route (should be after admin routes)
router.get('/:id', getMovie);

export default router;