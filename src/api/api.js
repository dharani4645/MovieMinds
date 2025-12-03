import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002/api';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (userData) => api.put('/auth/profile', userData),
  changePassword: (passwordData) => api.put('/auth/change-password', passwordData),
  refreshToken: () => api.post('/auth/refresh'),
};

// Movies API calls
export const moviesAPI = {
  getMovies: (params = {}) => api.get('/movies', { params }),
  getMovie: (id) => api.get(`/movies/${id}`),
  searchMovies: (query, params = {}) => api.get('/movies/search', { params: { query, ...params } }),
  createMovie: (movieData) => api.post('/movies', movieData),
  updateMovie: (id, movieData) => api.put(`/movies/${id}`, movieData),
  deleteMovie: (id) => api.delete(`/movies/${id}`),
  getGenres: () => api.get('/movies/genres'),
  getFeaturedMovies: () => api.get('/movies/featured'),
  getTopRatedMovies: () => api.get('/movies/top-rated'),
  getRecentMovies: () => api.get('/movies/recent'),
};

// Reviews API calls
export const reviewsAPI = {
  getMovieReviews: (movieId, params = {}) => api.get(`/reviews/movie/${movieId}`, { params }),
  getUserReviews: (userId, params = {}) => api.get(`/reviews/user/${userId}`, { params }),
  getAllReviews: (params = {}) => api.get('/reviews/admin/all', { params }),
  createReview: (reviewData) => {
    // backend expects POST /reviews/movie/:movieId for creating a review
    const movieId = reviewData?.movieId;
    if (movieId) {
      return api.post(`/reviews/movie/${movieId}`, reviewData);
    }
    return api.post('/reviews', reviewData);
  },
  updateReview: (id, reviewData) => api.put(`/reviews/${id}`, reviewData),
  deleteReview: (id) => api.delete(`/reviews/${id}`),
  likeReview: (id) => api.put(`/reviews/${id}/like`),
  getReview: (id) => api.get(`/reviews/${id}`),
};

// Users API calls (Admin)
export const usersAPI = {
  getUsers: (params = {}) => api.get('/users', { params }),
  getAllUsers: (params = {}) => api.get('/users', { params }),
  getUser: (id) => api.get(`/users/${id}`),
  updateUser: (id, userData) => api.put(`/users/${id}`, userData),
  deleteUser: (id) => api.delete(`/users/${id}`),
  getUserStats: () => api.get('/users/stats'),
};

// Admin API calls
export const adminAPI = {
  getDashboardStats: () => api.get('/admin/stats'),
  getSystemHealth: () => api.get('/admin/health'),
  getActivityLogs: (params = {}) => api.get('/admin/activity', { params }),
};

export default api;

// Utility: unwrap response -> prefer response.data.data if present, otherwise response.data
export const unwrap = (response) => {
  if (!response) return null;
  return response.data?.data ?? response.data ?? null;
};