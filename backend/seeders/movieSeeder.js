import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Movie from '../models/Movie.js';
import Review from '../models/Review.js';
import connectDB from '../config/database.js';

// Load environment variables
dotenv.config();

// Sample data
const sampleUsers = [
  {
    name: 'Admin User',
    email: 'admin@movieminds.com',
    password: 'Admin123!',
    role: 'admin'
  },
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'Password123!',
    role: 'user',
    bio: 'Movie enthusiast and critic'
  },
  {
    name: 'Jane Smith',
    email: 'jane@example.com',
    password: 'Password123!',
    role: 'user',
    bio: 'Love watching movies in my free time'
  },
  {
    name: 'Bob Wilson',
    email: 'bob@example.com',
    password: 'Password123!',
    role: 'user',
    bio: 'Film student and aspiring director'
  }
];

const sampleMovies = [
  {
    title: 'The Shawshank Redemption',
    description: 'Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.',
    year: 1994,
    genres: ['Drama'],
    director: 'Frank Darabont',
    cast: [
      { name: 'Tim Robbins', character: 'Andy Dufresne' },
      { name: 'Morgan Freeman', character: 'Ellis Boyd Redding' }
    ],
    poster: 'https://image.tmdb.org/t/p/w500/q6y0Go1P0oYm4tB8YL3aJQLQYpX.jpg',
    runtime: 142,
    language: 'English',
    country: 'USA'
  },
  {
    title: 'The Godfather',
    description: 'The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son.',
    year: 1972,
    genres: ['Crime', 'Drama'],
    director: 'Francis Ford Coppola',
    cast: [
      { name: 'Marlon Brando', character: 'Don Vito Corleone' },
      { name: 'Al Pacino', character: 'Michael Corleone' }
    ],
    poster: 'https://image.tmdb.org/t/p/w500/3bhkrj58Vtu7enYsRolD1fZdja1.jpg',
    runtime: 175,
    language: 'English',
    country: 'USA'
  },
  {
    title: 'The Dark Knight',
    description: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests.',
    year: 2008,
    genres: ['Action', 'Crime', 'Drama'],
    director: 'Christopher Nolan',
    cast: [
      { name: 'Christian Bale', character: 'Bruce Wayne' },
      { name: 'Heath Ledger', character: 'Joker' }
    ],
    poster: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    runtime: 152,
    language: 'English',
    country: 'USA'
  },
  {
    title: 'Pulp Fiction',
    description: 'The lives of two mob hitmen, a boxer, a gangster and his wife intertwine in four tales of violence and redemption.',
    year: 1994,
    genres: ['Crime', 'Drama'],
    director: 'Quentin Tarantino',
    cast: [
      { name: 'John Travolta', character: 'Vincent Vega' },
      { name: 'Samuel L. Jackson', character: 'Jules Winnfield' }
    ],
    poster: 'https://image.tmdb.org/t/p/w500/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg',
    runtime: 154,
    language: 'English',
    country: 'USA'
  },
  {
    title: 'Forrest Gump',
    description: 'The presidencies of Kennedy and Johnson, the Vietnam War, the Watergate scandal and other historical events unfold from the perspective of an Alabama man.',
    year: 1994,
    genres: ['Drama', 'Romance'],
    director: 'Robert Zemeckis',
    cast: [
      { name: 'Tom Hanks', character: 'Forrest Gump' },
      { name: 'Robin Wright', character: 'Jenny Curran' }
    ],
    poster: 'https://image.tmdb.org/t/p/w500/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg',
    runtime: 142,
    language: 'English',
    country: 'USA'
  },
  {
    title: 'Inception',
    description: 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.',
    year: 2010,
    genres: ['Action', 'Sci-Fi', 'Thriller'],
    director: 'Christopher Nolan',
    cast: [
      { name: 'Leonardo DiCaprio', character: 'Dom Cobb' },
      { name: 'Marion Cotillard', character: 'Mal' }
    ],
    poster: 'https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg',
    runtime: 148,
    language: 'English',
    country: 'USA'
  },
  {
    title: 'The Matrix',
    description: 'A computer programmer is led to fight an underground war against powerful computers who have constructed his entire reality with a system called the Matrix.',
    year: 1999,
    genres: ['Action', 'Sci-Fi'],
    director: 'The Wachowskis',
    cast: [
      { name: 'Keanu Reeves', character: 'Neo' },
      { name: 'Laurence Fishburne', character: 'Morpheus' }
    ],
    poster: 'https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg',
    runtime: 136,
    language: 'English',
    country: 'USA'
  },
  {
    title: 'Goodfellas',
    description: 'The story of Henry Hill and his life in the mob, covering his relationship with his wife Karen Hill and his mob partners.',
    year: 1990,
    genres: ['Biography', 'Crime', 'Drama'],
    director: 'Martin Scorsese',
    cast: [
      { name: 'Robert De Niro', character: 'James Conway' },
      { name: 'Ray Liotta', character: 'Henry Hill' }
    ],
    poster: 'https://image.tmdb.org/t/p/w500/aKuFiU82s5ISJpGZp7YkIr3kCUd.jpg',
    runtime: 146,
    language: 'English',
    country: 'USA'
  }
];

const sampleReviews = [
  {
    title: 'A Masterpiece of Cinema',
    content: 'The Shawshank Redemption is undoubtedly one of the greatest films ever made. The storytelling, acting, and emotional depth are simply phenomenal. Tim Robbins and Morgan Freeman deliver performances that will stay with you long after the credits roll.',
    rating: 10
  },
  {
    title: 'Timeless Classic',
    content: 'The Godfather set the standard for crime dramas. Brando\'s performance is legendary, and the film\'s influence on cinema cannot be overstated. A must-watch for any film enthusiast.',
    rating: 9
  },
  {
    title: 'Heath Ledger\'s Joker is Unforgettable',
    content: 'The Dark Knight transcends the superhero genre with its complex themes and outstanding performances. Heath Ledger\'s Joker is one of the most compelling villains in cinema history.',
    rating: 9
  },
  {
    title: 'Tarantino at His Best',
    content: 'Pulp Fiction is a wild ride from start to finish. The nonlinear narrative and memorable dialogue make this film a true original. Tarantino\'s direction is masterful.',
    rating: 8
  }
];

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Connect to database
    await connectDB();

    // Clear existing data
    console.log('🗑️ Clearing existing data...');
    await Review.deleteMany({});
    await Movie.deleteMany({});
    await User.deleteMany({});

    // Create users
    console.log('👥 Creating users...');
    const createdUsers = await User.create(sampleUsers);
    console.log(`✅ Created ${createdUsers.length} users`);

    // Find admin user for movie creation
    const adminUser = createdUsers.find(user => user.role === 'admin');
    const regularUsers = createdUsers.filter(user => user.role === 'user');

    // Create movies
    console.log('🎬 Creating movies...');
    const moviesWithAdmin = sampleMovies.map(movie => ({
      ...movie,
      addedBy: adminUser._id
    }));
    
    const createdMovies = await Movie.create(moviesWithAdmin);
    console.log(`✅ Created ${createdMovies.length} movies`);

    // Create reviews
    console.log('📝 Creating reviews...');
    const reviewsToCreate = [];
    
    // Add reviews for first few movies
    for (let i = 0; i < Math.min(sampleReviews.length, createdMovies.length); i++) {
      const movie = createdMovies[i];
      const review = sampleReviews[i];
      const user = regularUsers[i % regularUsers.length];

      reviewsToCreate.push({
        ...review,
        user: user._id,
        movie: movie._id
      });
    }

    // Add some additional random reviews
    for (let i = 0; i < createdMovies.length; i++) {
      const movie = createdMovies[i];
      const user = regularUsers[(i + 1) % regularUsers.length];

      if (!reviewsToCreate.find(r => r.movie.toString() === movie._id.toString() && r.user.toString() === user._id.toString())) {
        reviewsToCreate.push({
          title: 'Great Movie!',
          content: 'Really enjoyed watching this film. The acting was great and the story kept me engaged throughout.',
          rating: Math.floor(Math.random() * 3) + 7, // Random rating between 7-9
          user: user._id,
          movie: movie._id
        });
      }
    }

    const createdReviews = await Review.create(reviewsToCreate);
    console.log(`✅ Created ${createdReviews.length} reviews`);

    // Update movie ratings
    console.log('🔄 Updating movie ratings...');
    for (const movie of createdMovies) {
      await movie.calculateAverageRating();
    }

    console.log('🎉 Database seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`👥 Users: ${createdUsers.length}`);
    console.log(`🎬 Movies: ${createdMovies.length}`);
    console.log(`📝 Reviews: ${createdReviews.length}`);
    console.log('\n🔐 Admin credentials:');
    console.log('Email: admin@movieminds.com');
    console.log('Password: Admin123!');
    console.log('\n👤 Sample user credentials:');
    console.log('Email: john@example.com');
    console.log('Password: Password123!');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
    process.exit(0);
  }
};

// Run seeder if this file is executed directly
if (process.argv[2] === '--seed') {
  seedDatabase();
} else {
  console.log('Run with --seed flag to seed the database');
  console.log('Example: node seeders/movieSeeder.js --seed');
}

export default seedDatabase;