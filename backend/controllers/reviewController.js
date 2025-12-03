import Review from '../models/Review.js';
import Movie from '../models/Movie.js';

// @desc    Get reviews for a movie
// @route   GET /api/reviews/movie/:movieId
// @access  Public
export const getMovieReviews = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const movie = await Movie.findOne({ _id: req.params.movieId, isActive: true });
    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found'
      });
    }

    const reviews = await Review.findByMovie(req.params.movieId, {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: sortOrder === 'asc' ? sortBy : `-${sortBy}`
    });

    const totalReviews = await Review.countDocuments({
      movie: req.params.movieId,
      isActive: true,
      moderationStatus: 'approved'
    });

    const totalPages = Math.ceil(totalReviews / parseInt(limit));

    res.json({
      success: true,
      data: {
        reviews,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalReviews,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      }
    });

  } catch (error) {
    console.error('Get movie reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching reviews',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get reviews by user
// @route   GET /api/reviews/user/:userId
// @access  Public
export const getUserReviews = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const reviews = await Review.findByUser(req.params.userId, {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: sortOrder === 'asc' ? sortBy : `-${sortBy}`
    });

    const totalReviews = await Review.countDocuments({
      user: req.params.userId,
      isActive: true
    });

    const totalPages = Math.ceil(totalReviews / parseInt(limit));

    res.json({
      success: true,
      data: {
        reviews,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalReviews,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      }
    });

  } catch (error) {
    console.error('Get user reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user reviews',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Create or update review
// @route   POST /api/reviews/movie/:movieId
// @access  Private
export const createOrUpdateReview = async (req, res) => {
  try {
    const { title, content, rating } = req.body;
    const movieId = req.params.movieId;
    const userId = req.user._id;

    // Check if movie exists
    const movie = await Movie.findOne({ _id: movieId, isActive: true });
    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found'
      });
    }

    // Check if user already reviewed this movie
    let review = await Review.findOne({ user: userId, movie: movieId });

    if (review) {
      // Update existing review
      review.title = title;
      review.content = content;
      review.rating = rating;
      review.moderationStatus = 'approved'; // Reset moderation status
      await review.save();

      await review.populate('user', 'name avatar');

      res.json({
        success: true,
        message: 'Review updated successfully',
        data: {
          review
        }
      });
    } else {
      // Create new review
      review = await Review.create({
        title,
        content,
        rating,
        user: userId,
        movie: movieId
      });

      await review.populate('user', 'name avatar');

      res.status(201).json({
        success: true,
        message: 'Review created successfully',
        data: {
          review
        }
      });
    }

  } catch (error) {
    console.error('Create/Update review error:', error);
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this movie'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error saving review',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get single review
// @route   GET /api/reviews/:id
// @access  Public
export const getReview = async (req, res) => {
  try {
    const review = await Review.findOne({ _id: req.params.id, isActive: true })
      .populate('user', 'name avatar')
      .populate('movie', 'title poster year');

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    res.json({
      success: true,
      data: {
        review
      }
    });

  } catch (error) {
    console.error('Get review error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching review',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update review
// @route   PUT /api/reviews/:id
// @access  Private (Owner or Admin)
export const updateReview = async (req, res) => {
  try {
    const { title, content, rating } = req.body;

    const review = await Review.findOne({ _id: req.params.id, isActive: true });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    // Check ownership or admin role
    if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only edit your own reviews.'
      });
    }

    // Keep original content to detect changes
    const originalContent = review.content;

    // Update review
    review.title = title || review.title;
    review.content = content !== undefined ? content : review.content;
    review.rating = rating || review.rating;

    // Reset moderation status if content changed
    if (content && content !== originalContent) {
      review.moderationStatus = 'approved';
    }

    await review.save();
    await review.populate('user', 'name avatar');

    res.json({
      success: true,
      message: 'Review updated successfully',
      data: {
        review
      }
    });

  } catch (error) {
    console.error('Update review error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating review',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private (Owner or Admin)
export const deleteReview = async (req, res) => {
  try {
    const review = await Review.findOne({ _id: req.params.id, isActive: true });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    // Check ownership or admin role
    if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only delete your own reviews.'
      });
    }

    // Soft delete
    review.isActive = false;
    await review.save();

    res.json({
      success: true,
      message: 'Review deleted successfully'
    });

  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting review',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Toggle like on review
// @route   POST /api/reviews/:id/like
// @access  Private
export const toggleLike = async (req, res) => {
  try {
    const review = await Review.findOne({ _id: req.params.id, isActive: true });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    await review.toggleLike(req.user._id);

    res.json({
      success: true,
      message: review.isLikedBy(req.user._id) ? 'Review liked' : 'Review unliked',
      data: {
        totalLikes: review.totalLikes,
        isLiked: review.isLikedBy(req.user._id)
      }
    });

  } catch (error) {
    console.error('Toggle like error:', error);
    res.status(500).json({
      success: false,
      message: 'Error toggling like',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get all reviews (Admin only)
// @route   GET /api/reviews/admin/all
// @access  Private (Admin only)
export const getAllReviews = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status = 'all',
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    let query = {};
    
    if (status !== 'all') {
      if (status === 'active') {
        query.isActive = true;
      } else if (status === 'inactive') {
        query.isActive = false;
      } else {
        query.moderationStatus = status;
      }
    }

    const reviews = await Review.find(query)
      .populate('user', 'name email avatar')
      .populate('movie', 'title poster')
      .sort({ [sortBy]: sortOrder === 'asc' ? 1 : -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    const totalReviews = await Review.countDocuments(query);
    const totalPages = Math.ceil(totalReviews / parseInt(limit));

    res.json({
      success: true,
      data: {
        reviews,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalReviews,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      }
    });

  } catch (error) {
    console.error('Get all reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching reviews',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Moderate review (Admin only)
// @route   PUT /api/reviews/:id/moderate
// @access  Private (Admin only)
export const moderateReview = async (req, res) => {
  try {
    const { status } = req.body; // 'approved', 'rejected'

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid moderation status'
      });
    }

    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    review.moderationStatus = status;
    review.moderatedBy = req.user._id;
    review.moderatedAt = new Date();

    await review.save();
    await review.populate('user', 'name avatar');

    res.json({
      success: true,
      message: `Review ${status} successfully`,
      data: {
        review
      }
    });

  } catch (error) {
    console.error('Moderate review error:', error);
    res.status(500).json({
      success: false,
      message: 'Error moderating review',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};