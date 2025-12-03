import mongoose from 'mongoose';

const movieSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Movie title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Movie description is required'],
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  year: {
    type: Number,
    required: [true, 'Release year is required'],
    min: [1888, 'Year must be 1888 or later'], // First motion picture
    max: [new Date().getFullYear() + 5, 'Year cannot be more than 5 years in the future']
  },
  genres: [{
    type: String,
    required: true,
    enum: [
      'Action', 'Adventure', 'Animation', 'Biography', 'Comedy', 'Crime',
      'Documentary', 'Drama', 'Family', 'Fantasy', 'Film-Noir', 'History',
      'Horror', 'Music', 'Musical', 'Mystery', 'Romance', 'Sci-Fi',
      'Sport', 'Thriller', 'War', 'Western'
    ]
  }],
  director: {
    type: String,
    required: [true, 'Director is required'],
    trim: true,
    maxlength: [100, 'Director name cannot exceed 100 characters']
  },
  cast: [{
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: [100, 'Actor name cannot exceed 100 characters']
    },
    character: {
      type: String,
      trim: true,
      maxlength: [100, 'Character name cannot exceed 100 characters']
    }
  }],
  poster: {
    type: String,
    default: ''
  },
  runtime: {
    type: Number,
    required: [true, 'Runtime is required'],
    min: [1, 'Runtime must be at least 1 minute'],
    max: [600, 'Runtime cannot exceed 600 minutes'] // 10 hours max
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 10
  },
  totalReviews: {
    type: Number,
    default: 0,
    min: 0
  },
  imdbId: {
    type: String,
    trim: true,
    unique: true,
    sparse: true // Allow multiple null values
  },
  language: {
    type: String,
    default: 'English',
    trim: true
  },
  country: {
    type: String,
    default: 'USA',
    trim: true
  },
  budget: {
    type: Number,
    min: 0
  },
  boxOffice: {
    type: Number,
    min: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for reviews
movieSchema.virtual('reviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'movie'
});

// Indexes for performance
movieSchema.index({ title: 'text', description: 'text' }); // Text search
movieSchema.index({ genres: 1 });
movieSchema.index({ year: 1 });
movieSchema.index({ averageRating: -1 });
movieSchema.index({ createdAt: -1 });
movieSchema.index({ isActive: 1 });

// Instance method to calculate average rating
movieSchema.methods.calculateAverageRating = async function() {
  const Review = mongoose.model('Review');
  
  const stats = await Review.aggregate([
    { $match: { movie: this._id, isActive: true } },
    {
      $group: {
        _id: '$movie',
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 }
      }
    }
  ]);

  if (stats.length > 0) {
    this.averageRating = Math.round(stats[0].averageRating * 10) / 10; // Round to 1 decimal
    this.totalReviews = stats[0].totalReviews;
  } else {
    this.averageRating = 0;
    this.totalReviews = 0;
  }

  await this.save();
  return { averageRating: this.averageRating, totalReviews: this.totalReviews };
};

// Static method to find movies by genre
movieSchema.statics.findByGenre = function(genre) {
  return this.find({ genres: { $in: [genre] }, isActive: true });
};

// Static method to search movies
movieSchema.statics.searchMovies = function(query) {
  return this.find({
    $text: { $search: query },
    isActive: true
  }, {
    score: { $meta: 'textScore' }
  }).sort({ score: { $meta: 'textScore' } });
};

export default mongoose.model('Movie', movieSchema);