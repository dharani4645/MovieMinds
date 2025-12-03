import { useNavigate } from 'react-router-dom';
import { User as UserIcon, Film, Star, ArrowLeft } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { ReviewCard } from '@/components/ReviewCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { reviewStorage, movieStorage } from '@/lib/storage';
import { toast } from 'sonner';

const Profile = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  if (!user) {
    navigate('/auth');
    return null;
  }

  const userReviews = reviewStorage.getByUserId(user.id);
  const averageRating = userReviews.length > 0
    ? userReviews.reduce((sum, r) => sum + r.rating, 0) / userReviews.length
    : 0;

  const handleDeleteReview = (reviewId: string) => {
    reviewStorage.delete(reviewId);
    toast.success('Review deleted');
    window.location.reload();
  };

  const handleEditReview = (reviewId: string) => {
    const review = reviewStorage.getAll().find(r => r.id === reviewId);
    if (review) {
      navigate(`/review/${review.movieId}?edit=${reviewId}`);
    }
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

        <div className="grid lg:grid-cols-[300px_1fr] gap-8">
          <aside className="space-y-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center">
                  <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <UserIcon className="h-10 w-10 text-primary" />
                  </div>
                  <h2 className="text-xl font-bold mb-1">{user.username}</h2>
                  <p className="text-sm text-muted-foreground mb-4">{user.email}</p>
                  <div className="w-full space-y-2 text-sm">
                    <div className="flex items-center justify-between p-2 bg-secondary/50 rounded">
                      <span className="flex items-center gap-2">
                        <Film className="h-4 w-4" />
                        Reviews
                      </span>
                      <span className="font-semibold">{userReviews.length}</span>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-secondary/50 rounded">
                      <span className="flex items-center gap-2">
                        <Star className="h-4 w-4" />
                        Avg Rating
                      </span>
                      <span className="font-semibold">{averageRating.toFixed(1)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </aside>

          <div>
            <h1 className="text-3xl font-bold mb-6">Your Reviews</h1>
            
            {userReviews.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">You haven't written any reviews yet</p>
                <Button onClick={() => navigate('/')}>
                  Browse Movies
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                {userReviews.map((review) => {
                  const movie = movieStorage.getById(review.movieId);
                  return (
                    <div key={review.id} className="space-y-2">
                      {movie && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Film className="h-4 w-4" />
                          <button
                            onClick={() => navigate(`/movie/${movie.id}`)}
                            className="hover:text-primary transition-colors"
                          >
                            {movie.title}
                          </button>
                        </div>
                      )}
                      <ReviewCard
                        review={review}
                        onDelete={handleDeleteReview}
                        onEdit={handleEditReview}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Profile;
