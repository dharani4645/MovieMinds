import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Star } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { moviesAPI, reviewsAPI } from '@/api/api';
import { useAuth } from '@/contexts/AuthContext';
import { Movie, Review } from '@/types';
import { toast } from 'sonner';
import { getErrorMessage } from '@/lib/utils';

const ReviewForm = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const editReviewId = searchParams.get('edit');
  const [movie, setMovie] = useState<Movie | null>(null);
  const [existingReview, setExistingReview] = useState<Review | null>(null);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    rating: 5,
  });

  const [errors, setErrors] = useState({
    title: '',
    content: '',
    rating: '',
  });

  // Validate form in real-time
  const validateField = (name: string, value: any) => {
    let error = '';
    
    switch (name) {
      case 'title':
        if (!value.trim()) {
          error = 'Title is required';
        } else if (value.length > 100) {
          error = 'Title cannot exceed 100 characters';
        }
        break;
      case 'content':
        if (!value.trim()) {
          error = 'Content is required';
        } else if (value.length < 10) {
          error = 'Content must be at least 10 characters';
        } else if (value.length > 2000) {
          error = 'Content cannot exceed 2000 characters';
        }
        break;
      case 'rating':
        if (value < 1 || value > 10) {
          error = 'Rating must be between 1 and 10';
        }
        break;
    }
    
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  useEffect(() => {
    if (!user) {
      toast.error('Please login to write a review');
      navigate('/auth');
      return;
    }

    const fetchData = async () => {
      if (!id || id === 'undefined') {
        console.log('Invalid movie ID, redirecting to home');
        navigate('/');
        return;
      }

      try {
        setLoading(true);
        
        // Fetch movie details
          const movieResponse = await moviesAPI.getMovie(id);
          setMovie(movieResponse.data?.data?.movie || movieResponse.data?.data || null);

        // If editing, fetch existing review
        if (editReviewId) {
          const reviewResponse = await reviewsAPI.getReview(editReviewId);
          const review = reviewResponse.data.data;
          setExistingReview(review);
          setFormData({
            title: review.title,
            content: review.content,
            rating: review.rating,
          });
        }
      } catch (error: unknown) {
        console.error('Error fetching data:', error);
        toast.error(getErrorMessage(error, 'Failed to load data'));
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, editReviewId, navigate, user]);

  // Remove the separate user effect since it's now handled above

  if (!user) {
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-12 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4">Loading...</p>
        </div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold mb-4">Movie not found</h1>
          <Button onClick={() => navigate('/')}>Go Home</Button>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!movie || !user) return;

    // Frontend validation
    const validationErrors = [];
    
    if (!formData.title.trim()) {
      validationErrors.push('Review title is required');
    } else if (formData.title.length > 100) {
      validationErrors.push('Title cannot exceed 100 characters');
    }
    
    if (!formData.content.trim()) {
      validationErrors.push('Review content is required');
    } else if (formData.content.length < 10) {
      validationErrors.push('Review content must be at least 10 characters');
    } else if (formData.content.length > 2000) {
      validationErrors.push('Review content cannot exceed 2000 characters');
    }
    
    if (formData.rating < 1 || formData.rating > 10) {
      validationErrors.push('Rating must be between 1 and 10');
    }

    if (validationErrors.length > 0) {
      toast.error(validationErrors[0]);
      return;
    }

    try {
      setLoading(true);
      
      if (existingReview) {
        // Update existing review
        await reviewsAPI.updateReview(existingReview._id, formData);
        toast.success('Review updated successfully!');
      } else {
        // Create new review
        await reviewsAPI.createReview({
          ...formData,
          movieId: movie._id,
        });
        toast.success('Review added successfully!');
      }
      
      navigate(`/movie/${movie._id}`);
    } catch (error: any) {
      console.error('Error submitting review:', error);
      
      // Show specific backend validation errors if available
      if (error.response?.data?.errors) {
        const backendErrors = error.response.data.errors;
        const errorMessage = backendErrors.map((err: any) => err.message).join(', ');
        toast.error(`Validation failed: ${errorMessage}`);
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error(getErrorMessage(error, 'Failed to submit review'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <Button
          variant="ghost"
          onClick={() => navigate(`/movie/${movie._id}`)}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Movie
        </Button>

        <Card>
          <CardHeader>
            <CardTitle>
              {existingReview ? 'Edit Review' : 'Write a Review'} for {movie.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Review Title</Label>
                <Input
                  id="title"
                  placeholder="Sum up your review in one line"
                  value={formData.title}
                  onChange={(e) => {
                    const value = e.target.value;
                    setFormData({ ...formData, title: value });
                    validateField('title', value);
                  }}
                  className={errors.title ? 'border-destructive' : ''}
                  required
                />
                <div className="flex justify-between text-sm">
                  {errors.title && (
                    <span className="text-destructive">{errors.title}</span>
                  )}
                  <span className={`ml-auto ${formData.title.length > 100 ? 'text-destructive' : 'text-muted-foreground'}`}>
                    {formData.title.length}/100
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">Review</Label>
                <Textarea
                  id="content"
                  placeholder="Share your thoughts about the movie..."
                  value={formData.content}
                  onChange={(e) => {
                    const value = e.target.value;
                    setFormData({ ...formData, content: value });
                    validateField('content', value);
                  }}
                  rows={6}
                  className={errors.content ? 'border-destructive' : ''}
                  required
                />
                <div className="flex justify-between text-sm">
                  {errors.content && (
                    <span className="text-destructive">{errors.content}</span>
                  )}
                  <span className={`ml-auto ${
                    formData.content.length < 10 || formData.content.length > 2000 
                      ? 'text-destructive' 
                      : 'text-muted-foreground'
                  }`}>
                    {formData.content.length}/2000 (min: 10)
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <Label>Rating: {formData.rating}/10</Label>
                <div className="flex items-center gap-4">
                  <Slider
                    value={[formData.rating]}
                    onValueChange={([value]) => {
                      setFormData({ ...formData, rating: value });
                      validateField('rating', value);
                    }}
                    min={1}
                    max={10}
                    step={1}
                    className="flex-1"
                  />
                  <div className="flex items-center gap-1 bg-primary/10 px-3 py-1 rounded-full min-w-[80px] justify-center">
                    <Star className="h-4 w-4 fill-primary text-primary" />
                    <span className="font-bold text-primary">{formData.rating}</span>
                  </div>
                </div>
                {errors.rating && (
                  <span className="text-sm text-destructive">{errors.rating}</span>
                )}
              </div>

              <div className="flex gap-3">
                <Button 
                  type="submit" 
                  className="flex-1"
                  disabled={loading || Object.values(errors).some(error => error !== '')}
                >
                  {loading ? 'Submitting...' : existingReview ? 'Update Review' : 'Submit Review'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(`/movie/${movie._id}`)}
                  disabled={loading}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default ReviewForm;
