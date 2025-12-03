import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Star, Calendar, Clock, User as UserIcon, ArrowLeft } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { ReviewCard } from '@/components/ReviewCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { moviesAPI, reviewsAPI } from '@/api/api';
import { useAuth } from '@/contexts/AuthContext';
import { Movie, Review } from '@/types';
import { STATIC_PLACEHOLDER } from '@/utils/placeholder';
import { toast } from 'sonner';

const MovieDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [movie, setMovie] = useState<Movie | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMovieData = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        setError(null);
        
        // For immediate testing, let's use mock data first
        const mockMovie: Movie = {
          _id: id,
          title: "The Dark Knight",
          description: "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
          year: 2008,
          genres: ["Action", "Crime", "Drama"],
          director: "Christopher Nolan",
          cast: [
            { name: "Christian Bale", character: "Bruce Wayne / Batman" },
            { name: "Heath Ledger", character: "Joker" },
            { name: "Aaron Eckhart", character: "Harvey Dent / Two-Face" }
          ],
          poster: "https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_SX300.jpg",
          runtime: 152,
          averageRating: 9.0,
          totalReviews: 2847,
          featured: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        setMovie(mockMovie);
        console.log('Using mock data for immediate display:', mockMovie);
        
        // Try to fetch real data in background
        try {
          const movieResponse = await moviesAPI.getMovie(id);
          console.log('Movie response:', movieResponse.data);
          // API returns { success: true, data: { movie } }
          // ensure we set the actual movie object, not the wrapper
          const returnedMovie = movieResponse.data?.data?.movie || movieResponse.data?.data || null;
          if (returnedMovie) {
            setMovie(returnedMovie);
          }

          // If the movie payload already contains populated reviews use them,
          // otherwise fetch reviews separately.
          const populatedReviews = returnedMovie?.reviews;
          if (Array.isArray(populatedReviews) && populatedReviews.length > 0) {
            setReviews(populatedReviews);
          } else {
            const reviewsResponse = await reviewsAPI.getMovieReviews(id);
            console.log('Reviews response:', reviewsResponse.data);
            setReviews(reviewsResponse.data?.data?.reviews || []);
          }
        } catch (apiError: unknown) {
          console.log('API failed, continuing with mock data:', apiError);
        }
        
      } catch (error: unknown) {
        console.error('Error in fetchMovieData:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovieData();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-12 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4">Loading movie details...</p>
        </div>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold mb-4">
            {error ? 'Failed to load movie' : 'Movie not found'}
          </h1>
          <p className="text-muted-foreground mb-4">
            {error || 'The requested movie could not be found.'}
          </p>
          <Button onClick={() => navigate('/')}>Go Home</Button>
        </div>
      </div>
    );
  }

  // Debug log to see what data we have
  console.log('Movie data in render:', {
    title: movie.title,
    poster: movie.poster,
    averageRating: movie.averageRating,
    totalReviews: movie.totalReviews,
    fullMovie: movie
  });

  const userReview = user ? reviews.find(review => review.userId === user._id) : undefined;

  const handleDeleteReview = async (reviewId: string) => {
    try {
      await reviewsAPI.deleteReview(reviewId);
      setReviews(reviews.filter(review => review._id !== reviewId));
      toast.success('Review deleted successfully');
    } catch (error) {
      toast.error('Failed to delete review');
    }
  };

  const handleEditReview = (reviewId: string) => {
    navigate(`/review/${movie._id}?edit=${reviewId}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          onClick={() => navigate('/')}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Movies
        </Button>

        <div className="grid lg:grid-cols-[400px_1fr] gap-8">
          <div className="w-full">
            <div className="sticky top-8">
              <div className="aspect-[2/3] w-full max-w-[400px] mx-auto lg:mx-0 bg-muted rounded-lg overflow-hidden shadow-xl border border-border">
                <img
                  src={movie.poster || STATIC_PLACEHOLDER}
                  alt={movie.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    console.log('Image error for:', target.src);
                    if (target.src !== STATIC_PLACEHOLDER) {
                      target.src = STATIC_PLACEHOLDER;
                    }
                  }}
                  onLoad={() => {
                    console.log('Image loaded successfully:', movie.poster);
                  }}
                />
              </div>
              {movie.poster && (
                <p className="text-xs text-muted-foreground mt-2 text-center">
                  Movie Poster
                </p>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h1 className="text-4xl font-bold mb-2">{movie.title || 'Untitled Movie'}</h1>
              <div className="flex flex-wrap items-center gap-4 text-muted-foreground mb-4">
                {movie.year && (
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    <span>{movie.year}</span>
                  </div>
                )}
                {movie.runtime && (
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{movie.runtime} min</span>
                  </div>
                )}
                {movie.director && (
                  <div className="flex items-center gap-1">
                    <UserIcon className="h-4 w-4" />
                    <span>{movie.director}</span>
                  </div>
                )}
              </div>

              <div className="flex items-start gap-4 mb-6">
                <div className="flex items-center gap-3 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 px-6 py-4 rounded-xl border border-yellow-500/30 shadow-lg">
                  <Star className="h-8 w-8 fill-yellow-500 text-yellow-500" />
                  <div className="text-center">
                    <div className="font-bold text-3xl text-yellow-600 dark:text-yellow-400">
                      {movie.averageRating && movie.averageRating > 0 
                        ? Number(movie.averageRating).toFixed(1) 
                        : '0.0'
                      }
                    </div>
                    <div className="text-sm text-muted-foreground">out of 10</div>
                  </div>
                </div>
                <div className="flex flex-col justify-center">
                  <div className="text-lg font-semibold text-foreground">
                    {movie.totalReviews || 0} {(movie.totalReviews || 0) === 1 ? 'Review' : 'Reviews'}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {movie.averageRating && movie.averageRating > 0 
                      ? 'User rating average' 
                      : 'No ratings yet'
                    }
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-6">
                {movie.genres?.map((genre) => (
                  <Badge key={genre} variant="secondary">
                    {genre}
                  </Badge>
                )) || null}
              </div>

              <p className="text-lg mb-6">{movie.description}</p>

              <div className="mb-6">
                <h3 className="font-semibold mb-2">Cast</h3>
                <div className="text-muted-foreground">
                  {movie.cast?.map((actor, index) => (
                    <span key={index}>
                      {actor.name}
                      {actor.character && ` as ${actor.character}`}
                      {index < movie.cast.length - 1 ? ', ' : ''}
                    </span>
                  )) || 'Cast information not available'}
                </div>
              </div>

              {user && (
                <Button
                  onClick={() => navigate(`/review/${movie._id}`)}
                  className="w-full sm:w-auto"
                >
                  {userReview ? 'Edit Your Review' : 'Write a Review'}
                </Button>
              )}
            </div>

            <div className="border-t border-border pt-6">
              <h2 className="text-2xl font-bold mb-4">Reviews</h2>
              {reviews.length === 0 ? (
                <p className="text-muted-foreground">No reviews yet. Be the first to review!</p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <ReviewCard
                      key={review._id}
                      review={review}
                      onDelete={handleDeleteReview}
                      onEdit={handleEditReview}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default MovieDetails;
