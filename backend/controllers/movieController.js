import Movie from '../models/Movie.js';
import Review from '../models/Review.js';

// @desc    Get all movies with pagination, search, and filters
// @route   GET /api/movies
// @access  Public
export const getMovies = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      search,
      genre,
      year,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      minRating,
      maxRating
    } = req.query;

    // Build query
    let query = { isActive: true };

    // Text search
    if (search) {
      query.$text = { $search: search };
    }

    // Genre filter
    if (genre) {
      query.genres = { $in: [genre] };
    }

    // Year filter
    if (year) {
      query.year = parseInt(year);
    }

    // Rating filter
    if (minRating || maxRating) {
      query.averageRating = {};
      if (minRating) query.averageRating.$gte = parseFloat(minRating);
      if (maxRating) query.averageRating.$lte = parseFloat(maxRating);
    }

    // Sorting
    let sortObj = {};
    const validSortFields = ['createdAt', 'title', 'year', 'averageRating', 'totalReviews'];
    
    if (search && !validSortFields.includes(sortBy)) {
      sortObj = { score: { $meta: 'textScore' } };
    } else if (validSortFields.includes(sortBy)) {
      sortObj[sortBy] = sortOrder === 'asc' ? 1 : -1;
    } else {
      sortObj.createdAt = -1;
    }

    // Execute query with pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [movies, totalMovies] = await Promise.all([
      Movie.find(query)
        .populate('addedBy', 'name')
        .sort(sortObj)
        .skip(skip)
        .limit(parseInt(limit)),
      Movie.countDocuments(query)
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(totalMovies / parseInt(limit));
    const currentPage = parseInt(page);

    res.json({
      success: true,
      data: {
        movies,
        pagination: {
          currentPage,
          totalPages,
          totalMovies,
          hasNextPage: currentPage < totalPages,
          hasPrevPage: currentPage > 1
        }
      }
    });

  } catch (error) {
    console.error('Get movies error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching movies',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get single movie by ID
// @route   GET /api/movies/:id
// @access  Public
export const getMovie = async (req, res) => {
  try {
    const movie = await Movie.findOne({ _id: req.params.id, isActive: true })
      .populate('addedBy', 'name avatar')
      .populate({
        path: 'reviews',
        match: { isActive: true, moderationStatus: 'approved' },
        populate: {
          path: 'user',
          select: 'name avatar'
        },
        options: {
          sort: { createdAt: -1 },
          limit: 10
        }
      });

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found'
      });
    }

    res.json({
      success: true,
      data: {
        movie
      }
    });

  } catch (error) {
    console.error('Get movie error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching movie',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Create new movie
// @route   POST /api/movies
// @access  Private (Admin only)
export const createMovie = async (req, res) => {
  try {
    const movieData = {
      ...req.body,
      addedBy: req.user._id
    };

    const movie = await Movie.create(movieData);

    // Populate the addedBy field
    await movie.populate('addedBy', 'name');

    res.status(201).json({
      success: true,
      message: 'Movie created successfully',
      data: {
        movie
      }
    });

  } catch (error) {
    console.error('Create movie error:', error);
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Movie with this IMDB ID already exists'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error creating movie',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update movie
// @route   PUT /api/movies/:id
// @access  Private (Admin only)
export const updateMovie = async (req, res) => {
  try {
    const movie = await Movie.findOne({ _id: req.params.id, isActive: true });

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found'
      });
    }

    // Update movie
    const updatedMovie = await Movie.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    ).populate('addedBy', 'name');

    res.json({
      success: true,
      message: 'Movie updated successfully',
      data: {
        movie: updatedMovie
      }
    });

  } catch (error) {
    console.error('Update movie error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating movie',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Delete movie (soft delete)
// @route   DELETE /api/movies/:id
// @access  Private (Admin only)
export const deleteMovie = async (req, res) => {
  try {
    const movie = await Movie.findOne({ _id: req.params.id, isActive: true });

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found'
      });
    }

    // Soft delete the movie
    movie.isActive = false;
    await movie.save();

    // Also soft delete all reviews for this movie
    await Review.updateMany(
      { movie: req.params.id },
      { isActive: false }
    );

    // Recalculate movie ratings after reviews are marked inactive
    try {
      await movie.calculateAverageRating();
    } catch (calcErr) {
      console.error('Error recalculating ratings after deleting movie reviews:', calcErr);
    }

    res.json({
      success: true,
      message: 'Movie deleted successfully'
    });

  } catch (error) {
    console.error('Delete movie error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting movie',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get movie genres
// @route   GET /api/movies/genres
// @access  Public
export const getGenres = async (req, res) => {
  try {
    const genres = [
      'Action', 'Adventure', 'Animation', 'Biography', 'Comedy', 'Crime',
      'Documentary', 'Drama', 'Family', 'Fantasy', 'Film-Noir', 'History',
      'Horror', 'Music', 'Musical', 'Mystery', 'Romance', 'Sci-Fi',
      'Sport', 'Thriller', 'War', 'Western'
    ];

    res.json({
      success: true,
      data: {
        genres
      }
    });

  } catch (error) {
    console.error('Get genres error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching genres',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get featured movies (highest rated)
// @route   GET /api/movies/featured
// @access  Public
export const getFeaturedMovies = async (req, res) => {
  try {
    const { limit = 6 } = req.query;

    const movies = await Movie.find({
      isActive: true,
      totalReviews: { $gte: 3 } // At least 3 reviews to be featured
    })
      .populate('addedBy', 'name')
      .sort({ averageRating: -1, totalReviews: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: {
        movies
      }
    });

  } catch (error) {
    console.error('Get featured movies error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching featured movies',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get movie statistics
// @route   GET /api/movies/stats
// @access  Private (Admin only)
export const getMovieStats = async (req, res) => {
  try {
    const [
      totalMovies,
      totalActiveMovies,
      moviesByGenre,
      moviesByYear,
      topRatedMovies
    ] = await Promise.all([
      Movie.countDocuments(),
      Movie.countDocuments({ isActive: true }),
      Movie.aggregate([
        { $match: { isActive: true } },
        { $unwind: '$genres' },
        { $group: { _id: '$genres', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      Movie.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$year', count: { $sum: 1 } } },
        { $sort: { _id: -1 } },
        { $limit: 10 }
      ]),
      Movie.find({ isActive: true, totalReviews: { $gte: 1 } })
        .select('title averageRating totalReviews')
        .sort({ averageRating: -1, totalReviews: -1 })
        .limit(10)
    ]);

    res.json({
      success: true,
      data: {
        totalMovies,
        totalActiveMovies,
        moviesByGenre,
        moviesByYear,
        topRatedMovies
      }
    });

  } catch (error) {
    console.error('Get movie stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching movie statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};