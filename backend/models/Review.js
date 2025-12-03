import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Review title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  content: {
    type: String,
    required: [true, 'Review content is required'],
    trim: true,
    minlength: [10, 'Review must be at least 10 characters'],
    maxlength: [2000, 'Review cannot exceed 2000 characters']
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [10, 'Rating cannot exceed 10']
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  movie: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Movie',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  likes: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  totalLikes: {
    type: Number,
    default: 0
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  moderationStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'approved'
  },
  moderatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  moderatedAt: {
    type: Date
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound index to ensure one review per user per movie
reviewSchema.index({ user: 1, movie: 1 }, { unique: true });

// Other indexes for performance
reviewSchema.index({ movie: 1, isActive: 1 });
reviewSchema.index({ user: 1, isActive: 1 });
reviewSchema.index({ rating: -1 });
reviewSchema.index({ createdAt: -1 });
reviewSchema.index({ moderationStatus: 1 });

// Virtual for like count
reviewSchema.virtual('likeCount').get(function() {
  return this.likes.length;
});

// Instance method to toggle like
reviewSchema.methods.toggleLike = async function(userId) {
  const existingLikeIndex = this.likes.findIndex(
    like => like.user.toString() === userId.toString()
  );

  if (existingLikeIndex > -1) {
    // Remove like
    this.likes.splice(existingLikeIndex, 1);
  } else {
    // Add like
    this.likes.push({ user: userId });
  }

  this.totalLikes = this.likes.length;
  await this.save();
  return this;
};

// Instance method to check if user liked this review
reviewSchema.methods.isLikedBy = function(userId) {
  return this.likes.some(like => like.user.toString() === userId.toString());
};

// Post-save middleware to update movie's average rating
reviewSchema.post('save', async function() {
  try {
    const Movie = mongoose.model('Movie');
    const movie = await Movie.findById(this.movie);
    if (movie) {
      await movie.calculateAverageRating();
    }
  } catch (error) {
    console.error('Error updating movie rating:', error);
  }
});

// Post-remove middleware to update movie's average rating
reviewSchema.post('findOneAndDelete', async function(doc) {
  if (doc) {
    try {
      const Movie = mongoose.model('Movie');
      const movie = await Movie.findById(doc.movie);
      if (movie) {
        await movie.calculateAverageRating();
      }
    } catch (error) {
      console.error('Error updating movie rating after review deletion:', error);
    }
  }
});

// Static method to find reviews by movie
reviewSchema.statics.findByMovie = function(movieId, options = {}) {
  const {
    page = 1,
    limit = 10,
    sort = '-createdAt',
    includeInactive = false
  } = options;

  const query = { movie: movieId };
  if (!includeInactive) {
    query.isActive = true;
    query.moderationStatus = 'approved';
  }

  return this.find(query)
    .populate('user', 'name avatar')
    .sort(sort)
    .skip((page - 1) * limit)
    .limit(limit);
};

// Static method to find reviews by user
reviewSchema.statics.findByUser = function(userId, options = {}) {
  const {
    page = 1,
    limit = 10,
    sort = '-createdAt',
    includeInactive = false
  } = options;

  const query = { user: userId };
  if (!includeInactive) {
    query.isActive = true;
  }

  return this.find(query)
    .populate('movie', 'title poster year')
    .sort(sort)
    .skip((page - 1) * limit)
    .limit(limit);
};

export default mongoose.model('Review', reviewSchema);