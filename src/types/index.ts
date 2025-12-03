export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  avatar?: string;
  bio?: string;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Movie {
  _id: string;
  title: string;
  description: string;
  year: number;
  genres: string[];
  director: string;
  cast: Array<{
    name: string;
    character?: string;
  }>;
  poster: string;
  runtime: number;
  averageRating: number;
  totalReviews: number;
  featured?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Review {
  _id: string;
  movieId: string;
  userId: string;
  title: string;
  content: string;
  rating: number;
  likes: string[];
  user?: {
    name: string;
    avatar?: string;
  };
  movie?: {
    title: string;
    poster: string;
  };
  createdAt: string;
  updatedAt?: string;
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (email: string, username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (profileData: Record<string, unknown>) => Promise<User>;
  changePassword: (passwordData: { currentPassword: string; newPassword: string }) => Promise<void>;
  isAdmin: boolean;
  isAuthenticated: boolean;
  loading: boolean;
}
