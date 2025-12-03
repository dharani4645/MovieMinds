# MovieMinds - Complete MERN Movie Review System

## 🎬 Project Overview

MovieMinds is a comprehensive movie review platform built with the MERN stack (MongoDB, Express.js, React.js, Node.js). The system includes user authentication, role-based access control, movie management, review/rating functionality, and an admin dashboard.

## ✨ Features Implemented

### 🔐 Authentication & Authorization
- JWT-based authentication
- Role-based access control (User/Admin)
- Secure password hashing with bcrypt
- Token-based session management
- Protected routes and middleware

### 🎭 Movie Management
- Complete CRUD operations for movies
- Movie search and filtering
- Genre-based categorization
- Featured movies section
- Average rating calculation
- Movie poster and metadata management

### 📝 Review System
- Create, read, update, delete reviews
- Star rating system (1-5 stars)
- Review likes/reactions
- One review per user per movie constraint
- Review moderation capabilities

### 👨‍💼 Admin Dashboard
- User management
- Movie management (add/edit/delete)
- Review moderation
- System statistics and analytics
- Admin-only access controls

### 🎨 Frontend Features
- Modern, responsive UI with Tailwind CSS
- Dark/light theme support
- Interactive movie cards and carousels
- Real-time search and filtering
- Toast notifications
- Loading states and error handling

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB (running locally or MongoDB Atlas)
- npm or yarn package manager

### Installation & Setup

1. **Clone and navigate to the project:**
   ```bash
   cd /Users/kaminenidharanisree/Documents/movieminds-spot-main
   ```

2. **Install frontend dependencies:**
   ```bash
   npm install
   ```

3. **Install backend dependencies:**
   ```bash
   cd backend
   npm install
   ```

4. **Set up environment variables:**
   
   Backend (`.env` in backend folder):
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/movieminds
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRE=7d
   NODE_ENV=development
   PORT=3001
   FRONTEND_URL=http://localhost:8081
   ```

   Frontend (`.env` in root folder):
   ```env
   VITE_API_URL=http://localhost:3001/api
   ```

5. **Start MongoDB:**
   Make sure MongoDB is running on your system.

6. **Seed the database:**
   ```bash
   cd backend
   node seeders/movieSeeder.js --seed
   ```

7. **Start the backend server:**
   ```bash
   cd backend
   node server.js
   ```

8. **Start the frontend development server:**
   ```bash
   # From the root directory
   npm run dev
   ```

## 🔑 Demo Credentials

### Admin Account
- **Email:** admin@movieminds.com
- **Password:** Admin123!

### Sample User Account
- **Email:** john@example.com
- **Password:** User123!

## 📂 Project Structure

```
movieminds-spot-main/
├── frontend/
│   ├── src/
│   │   ├── api/           # API service layer
│   │   ├── components/    # Reusable UI components
│   │   ├── contexts/      # React contexts (Auth)
│   │   ├── pages/         # Application pages
│   │   └── types/         # TypeScript type definitions
│   └── ...
├── backend/
│   ├── config/           # Database configuration
│   ├── controllers/      # Route controllers
│   ├── middleware/       # Authentication & validation
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API routes
│   ├── seeders/         # Database seeders
│   └── server.js        # Main server file
└── README.md
```

## 🛠 API Endpoints

### Authentication (`/api/auth`)
- `POST /register` - User registration
- `POST /login` - User login
- `POST /logout` - User logout
- `GET /profile` - Get user profile
- `PUT /profile` - Update user profile
- `PUT /change-password` - Change password

### Movies (`/api/movies`)
- `GET /` - Get all movies (with pagination/filtering)
- `GET /:id` - Get single movie
- `GET /search` - Search movies
- `GET /featured` - Get featured movies
- `GET /top-rated` - Get top rated movies
- `POST /` - Create movie (Admin only)
- `PUT /:id` - Update movie (Admin only)
- `DELETE /:id` - Delete movie (Admin only)

### Reviews (`/api/reviews`)
- `GET /movie/:movieId` - Get movie reviews
- `GET /user/:userId` - Get user reviews
- `POST /` - Create review
- `PUT /:id` - Update review
- `DELETE /:id` - Delete review
- `PUT /:id/like` - Like/unlike review

### Users (`/api/users`) - Admin only
- `GET /` - Get all users
- `GET /:id` - Get single user
- `PUT /:id` - Update user
- `DELETE /:id` - Delete user

## 🔧 Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **cors** - Cross-origin resource sharing
- **helmet** - Security headers
- **express-rate-limit** - Rate limiting

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **React Router** - Routing
- **Axios** - HTTP client
- **React Query** - Data fetching
- **Sonner** - Toast notifications
- **Radix UI** - Accessible components

## 🌟 Key Features Walkthrough

1. **Authentication Flow:**
   - Users can register/login with email and password
   - JWT tokens are stored in localStorage
   - Automatic token validation on app startup
   - Role-based route protection

2. **Movie Browsing:**
   - Browse movies with pagination
   - Search by title, genre, or year
   - Filter by genre and rating
   - View detailed movie information

3. **Review System:**
   - Authenticated users can write reviews
   - Rate movies from 1-5 stars
   - Like/unlike other reviews
   - Edit/delete own reviews

4. **Admin Panel:**
   - Manage movies (add/edit/delete)
   - Moderate reviews
   - User management
   - System analytics

## 🚦 Running the Application

1. **Backend Server:** http://localhost:3001
   - API Health Check: http://localhost:3001/api/health

2. **Frontend Application:** http://localhost:8081
   - Main app interface with movie browsing and reviews

## 📱 Usage Guide

1. **Browse Movies:** Visit the homepage to see featured and popular movies
2. **Search:** Use the search bar to find specific movies
3. **Authentication:** Click "Login" to access your account or register
4. **Review Movies:** Click on any movie to view details and write reviews
5. **Admin Features:** Login as admin to access management features

## 🔐 Security Features

- Password hashing with bcrypt (salt rounds: 12)
- JWT token-based authentication
- Input validation and sanitization
- CORS configuration
- Rate limiting on API endpoints
- Helmet.js for security headers
- Protected routes and middleware

## 📊 Database Schema

The system uses MongoDB with the following collections:
- **users** - User accounts and profiles
- **movies** - Movie information and metadata
- **reviews** - User reviews and ratings

## 🎯 Future Enhancements

- Image upload for movie posters
- Advanced search with filters
- User watchlists
- Movie recommendations
- Social features (follow users)
- Email notifications
- Advanced analytics dashboard

## 🤝 Contributing

The codebase is well-structured and documented for easy contribution and extension.

---

**MovieMinds** - Your ultimate movie review platform! 🎬✨