import { User, Movie, Review } from '@/types';

// Storage keys
const STORAGE_KEYS = {
  USERS: 'movie_review_users',
  MOVIES: 'movie_review_movies',
  REVIEWS: 'movie_review_reviews',
  CURRENT_USER: 'movie_review_current_user',
};

// Generic storage functions
export const storage = {
  get: <T>(key: string): T | null => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch {
      return null;
    }
  },
  
  set: <T>(key: string, value: T): void => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Storage error:', error);
    }
  },
  
  remove: (key: string): void => {
    localStorage.removeItem(key);
  },
};

// User storage
export const userStorage = {
  getAll: (): User[] => storage.get<User[]>(STORAGE_KEYS.USERS) || [],
  
  add: (user: User): void => {
    const users = userStorage.getAll();
    users.push(user);
    storage.set(STORAGE_KEYS.USERS, users);
  },
  
  update: (userId: string, updates: Partial<User>): void => {
    const users = userStorage.getAll();
    const index = users.findIndex(u => u.id === userId);
    if (index !== -1) {
      users[index] = { ...users[index], ...updates };
      storage.set(STORAGE_KEYS.USERS, users);
    }
  },
  
  delete: (userId: string): void => {
    const users = userStorage.getAll().filter(u => u.id !== userId);
    storage.set(STORAGE_KEYS.USERS, users);
  },
  
  findByEmail: (email: string): User | undefined => {
    return userStorage.getAll().find(u => u.email === email);
  },
  
  getCurrentUser: (): User | null => storage.get<User>(STORAGE_KEYS.CURRENT_USER),
  
  setCurrentUser: (user: User | null): void => {
    if (user) {
      storage.set(STORAGE_KEYS.CURRENT_USER, user);
    } else {
      storage.remove(STORAGE_KEYS.CURRENT_USER);
    }
  },
};

// Movie storage
export const movieStorage = {
  getAll: (): Movie[] => storage.get<Movie[]>(STORAGE_KEYS.MOVIES) || [],
  
  getById: (id: string): Movie | undefined => {
    return movieStorage.getAll().find(m => m.id === id);
  },
  
  add: (movie: Movie): void => {
    const movies = movieStorage.getAll();
    movies.push(movie);
    storage.set(STORAGE_KEYS.MOVIES, movies);
  },
  
  update: (movieId: string, updates: Partial<Movie>): void => {
    const movies = movieStorage.getAll();
    const index = movies.findIndex(m => m.id === movieId);
    if (index !== -1) {
      movies[index] = { ...movies[index], ...updates };
      storage.set(STORAGE_KEYS.MOVIES, movies);
    }
  },
  
  delete: (movieId: string): void => {
    const movies = movieStorage.getAll().filter(m => m.id !== movieId);
    storage.set(STORAGE_KEYS.MOVIES, movies);
  },
  
  updateRating: (movieId: string): void => {
    const reviews = reviewStorage.getByMovieId(movieId);
    const movie = movieStorage.getById(movieId);
    
    if (movie) {
      const totalReviews = reviews.length;
      const averageRating = totalReviews > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
        : 0;
      
      movieStorage.update(movieId, { averageRating, totalReviews });
    }
  },
};

// Review storage
export const reviewStorage = {
  getAll: (): Review[] => storage.get<Review[]>(STORAGE_KEYS.REVIEWS) || [],
  
  getByMovieId: (movieId: string): Review[] => {
    return reviewStorage.getAll().filter(r => r.movieId === movieId);
  },
  
  getByUserId: (userId: string): Review[] => {
    return reviewStorage.getAll().filter(r => r.userId === userId);
  },
  
  getUserReviewForMovie: (userId: string, movieId: string): Review | undefined => {
    return reviewStorage.getAll().find(r => r.userId === userId && r.movieId === movieId);
  },
  
  add: (review: Review): void => {
    const reviews = reviewStorage.getAll();
    reviews.push(review);
    storage.set(STORAGE_KEYS.REVIEWS, reviews);
    movieStorage.updateRating(review.movieId);
  },
  
  update: (reviewId: string, updates: Partial<Review>): void => {
    const reviews = reviewStorage.getAll();
    const index = reviews.findIndex(r => r.id === reviewId);
    if (index !== -1) {
      reviews[index] = { ...reviews[index], ...updates, updatedAt: new Date().toISOString() };
      storage.set(STORAGE_KEYS.REVIEWS, reviews);
      movieStorage.updateRating(reviews[index].movieId);
    }
  },
  
  delete: (reviewId: string): void => {
    const review = reviewStorage.getAll().find(r => r.id === reviewId);
    const reviews = reviewStorage.getAll().filter(r => r.id !== reviewId);
    storage.set(STORAGE_KEYS.REVIEWS, reviews);
    if (review) {
      movieStorage.updateRating(review.movieId);
    }
  },
};

// Initialize with mock data if empty
export const initializeMockData = (): void => {
  if (movieStorage.getAll().length === 0) {
    const mockMovies: Movie[] = [
      {
        id: '1',
        title: 'The Shawshank Redemption',
        description: 'Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.',
        year: 1994,
        genres: ['Drama'],
        director: 'Frank Darabont',
        cast: ['Tim Robbins', 'Morgan Freeman'],
        posterUrl: 'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?w=500',
        runtime: 142,
        averageRating: 0,
        totalReviews: 0,
        createdAt: new Date().toISOString(),
      },
      {
        id: '2',
        title: 'The Dark Knight',
        description: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests.',
        year: 2008,
        genres: ['Action', 'Crime', 'Drama'],
        director: 'Christopher Nolan',
        cast: ['Christian Bale', 'Heath Ledger', 'Aaron Eckhart'],
        posterUrl: 'https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?w=500',
        runtime: 152,
        averageRating: 0,
        totalReviews: 0,
        createdAt: new Date().toISOString(),
      },
    ];
    
    mockMovies.forEach(movie => movieStorage.add(movie));
  }
  
  // Add default admin if no users exist
  if (userStorage.getAll().length === 0) {
    const adminUser: User = {
      id: 'admin-1',
      email: 'admin@movie.com',
      username: 'Admin',
      role: 'admin',
      createdAt: new Date().toISOString(),
    };
    userStorage.add(adminUser);
  }
};
