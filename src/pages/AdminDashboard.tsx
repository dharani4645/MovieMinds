import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Film, Users, MessageSquare, Plus, Edit, Trash2, ArrowLeft } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAuth } from '@/contexts/AuthContext';
import { moviesAPI, usersAPI, reviewsAPI } from '@/api/api';
import { Movie, User, Review } from '@/types';
import { toast } from 'sonner';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  type MovieFormState = {
    title: string;
    description: string;
    year: number | string;
    genres: string;
    director: string;
    cast: string;
    poster: string;
    runtime: number | string;
  };

  const [movieForm, setMovieForm] = useState<MovieFormState>({
    title: '',
    description: '',
    year: new Date().getFullYear(),
    genres: '',
    director: '',
    cast: '',
    poster: '',
    runtime: 0,
  });

  useEffect(() => {
    if (!user || !isAdmin) {
      navigate('/');
      return;
    }
    fetchData();
  }, [user, isAdmin, navigate]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [moviesRes, usersRes, reviewsRes] = await Promise.all([
        moviesAPI.getMovies(),
        usersAPI.getAllUsers(),
        reviewsAPI.getAllReviews()
      ]);

      setMovies(moviesRes.data.data.movies || []);
      setUsers(usersRes.data.data.users || []);
      setReviews(reviewsRes.data.data.reviews || []);
    } catch (error) {
      console.error('Error fetching admin data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (!user || !isAdmin) {
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-12 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const handleOpenDialog = (movie?: Movie) => {
    if (movie) {
      setEditingMovie(movie);
      setMovieForm({
        title: movie.title,
        description: movie.description,
        year: movie.year,
        genres: movie.genres.join(', '),
        director: movie.director,
        cast: Array.isArray(movie.cast) ? movie.cast.map(c => typeof c === 'object' ? c.name : c).join(', ') : '',
        poster: movie.poster,
        runtime: movie.runtime,
      });
    } else {
      setEditingMovie(null);
      setMovieForm({
        title: '',
        description: '',
        year: new Date().getFullYear(),
        genres: '',
        director: '',
        cast: '',
        poster: '',
        runtime: 0,
      });
    }
    setDialogOpen(true);
  };

  const handleSubmitMovie = async (e: React.FormEvent) => {
    e.preventDefault();

    // Ensure numeric fields are numbers (coerce if necessary)
    const safeYear = typeof movieForm.year === 'string' ? parseInt(movieForm.year || '', 10) : movieForm.year;
    const safeRuntime = typeof movieForm.runtime === 'string' ? parseInt(movieForm.runtime || '', 10) : movieForm.runtime;

    // sanitize arrays: remove empty genres/cast entries
    const rawGenres = movieForm.genres
      .split(',')
      .map((g) => g.trim())
      .filter((g) => g.length > 0);

    // Normalize genres to backend canonical values (case-insensitive match)
    const validGenres = [
      'Action', 'Adventure', 'Animation', 'Biography', 'Comedy', 'Crime',
      'Documentary', 'Drama', 'Family', 'Fantasy', 'Film-Noir', 'History',
      'Horror', 'Music', 'Musical', 'Mystery', 'Romance', 'Sci-Fi',
      'Sport', 'Thriller', 'War', 'Western'
    ];

    const genresArray = rawGenres.map((g) => {
      const match = validGenres.find((vg) => vg.toLowerCase() === g.toLowerCase());
      return match ?? g;
    });

    const castArray = movieForm.cast
      .split(',')
      .map((c) => c.trim())
      .filter((c) => c.length > 0)
      .map((name) => ({ name, character: '' }));

    // Client-side validation to match backend rules and avoid 400s
    const currentYearPlusFive = new Date().getFullYear() + 5;
    if (genresArray.length === 0) {
      toast.error('Please provide at least one genre (comma separated)');
      return;
    }

    // Ensure all genres are valid (map to canonical names where possible)
    const invalidGenres = genresArray.filter((g) => !validGenres.includes(g));
    if (invalidGenres.length > 0) {
      toast.error(`Invalid genre(s): ${invalidGenres.join(', ')}. Use canonical names like: ${validGenres.slice(0,5).join(', ')}...`);
      return;
    }

    if (Number.isNaN(safeRuntime) || safeRuntime < 1 || safeRuntime > 600) {
      toast.error('Runtime must be a number between 1 and 600 minutes');
      return;
    }

    if (Number.isNaN(safeYear) || safeYear < 1888 || safeYear > currentYearPlusFive) {
      toast.error(`Year must be between 1888 and ${currentYearPlusFive}`);
      return;
    }

    const movieData = {
      title: movieForm.title,
      description: movieForm.description,
      year: safeYear,
      genres: genresArray,
      director: movieForm.director,
      cast: castArray,
      poster: movieForm.poster || 'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?w=500',
      runtime: safeRuntime,
    };

    try {
  // Log a JSON snapshot (stringified) so it can be copied easily from DevTools
  console.log('Submitting movie payload:', movieData);
  console.log('Submitting movie payload JSON:', JSON.stringify(movieData, null, 2));
      if (editingMovie) {
        await moviesAPI.updateMovie(editingMovie._id, movieData);
        toast.success('Movie updated successfully');
      } else {
        await moviesAPI.createMovie(movieData);
        toast.success('Movie added successfully');
      }
      setDialogOpen(false);
      fetchData(); // Refresh data
    } catch (error: any) {
      // Surface backend validation error if present
      const serverResp = error?.response?.data;
      const serverMsg = serverResp?.message;
      const serverErrors = serverResp?.errors;

      // Normalize and extract messages from different validation shapes
      let msgs = '';
      if (Array.isArray(serverErrors)) {
        // e.g., express-validator: [{ msg, param, ... }]
        msgs = serverErrors
          .map((e: any) => e.msg || e.message || (e?.properties && e.properties.message))
          .filter(Boolean)
          .join('; ');
      } else if (serverErrors && typeof serverErrors === 'object') {
        // e.g., mongoose validation: { field: { message } }
        msgs = Object.keys(serverErrors)
          .map((k) => serverErrors[k]?.message || serverErrors[k]?.msg)
          .filter(Boolean)
          .join('; ');
      }

      if (serverMsg && !msgs) msgs = serverMsg;

      if (msgs) {
        toast.error(msgs);
      } else {
        toast.error('Failed to save movie');
      }

      // Helpful console output for debugging (full response) and JSON snapshot for easy copy
      console.error('Error saving movie response:', serverResp ?? error);
      try {
        console.error('Error saving movie response JSON:', JSON.stringify(serverResp ?? error, null, 2));
      } catch (e) {
        // ignore stringify errors
      }
    }
  };

  const handleDeleteMovie = async (id: string) => {
    if (confirm('Are you sure you want to delete this movie?')) {
      try {
        await moviesAPI.deleteMovie(id);
        toast.success('Movie deleted');
        fetchData(); // Refresh data
      } catch (error) {
        toast.error('Failed to delete movie');
        console.error('Error deleting movie:', error);
      }
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (id === user._id) {
      toast.error("You can't delete yourself!");
      return;
    }
    if (confirm('Are you sure you want to delete this user?')) {
      try {
        await usersAPI.deleteUser(id);
        toast.success('User deleted');
        fetchData(); // Refresh data
      } catch (error) {
        toast.error('Failed to delete user');
        console.error('Error deleting user:', error);
      }
    }
  };

  const handleDeleteReview = async (id: string) => {
    if (confirm('Are you sure you want to delete this review?')) {
      try {
        await reviewsAPI.deleteReview(id);
        toast.success('Review deleted');
        fetchData(); // Refresh data
      } catch (error) {
        toast.error('Failed to delete review');
        console.error('Error deleting review:', error);
      }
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

        <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Movies</CardTitle>
              <Film className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{movies.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Reviews</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{reviews.length}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="movies" className="space-y-4">
          <TabsList>
            <TabsTrigger value="movies">Movies</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
          </TabsList>

          <TabsContent value="movies" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Manage Movies</h2>
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={() => handleOpenDialog()}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Movie
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{editingMovie ? 'Edit Movie' : 'Add New Movie'}</DialogTitle>
                    {/* Provide an accessible description for the dialog content */}
                    <DialogDescription>
                      {editingMovie ? 'Edit movie details and save changes.' : 'Fill out the form to add a new movie.'}
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSubmitMovie} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Title</Label>
                      <Input
                        id="title"
                        value={movieForm.title}
                        onChange={(e) => setMovieForm({ ...movieForm, title: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={movieForm.description}
                        onChange={(e) => setMovieForm({ ...movieForm, description: e.target.value })}
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="year">Year</Label>
                        <Input
                          id="year"
                          type="number"
                          value={movieForm.year}
                          onChange={(e) => {
                            const v = e.target.value;
                            setMovieForm({ ...movieForm, year: v === '' ? '' : parseInt(v, 10) });
                          }}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="runtime">Runtime (minutes)</Label>
                        <Input
                          id="runtime"
                          type="number"
                          value={movieForm.runtime}
                          onChange={(e) => {
                            const v = e.target.value;
                            setMovieForm({ ...movieForm, runtime: v === '' ? '' : parseInt(v, 10) });
                          }}
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="genres">Genres (comma separated)</Label>
                      <Input
                        id="genres"
                        value={movieForm.genres}
                        onChange={(e) => setMovieForm({ ...movieForm, genres: e.target.value })}
                        placeholder="Action, Drama, Thriller"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="director">Director</Label>
                      <Input
                        id="director"
                        value={movieForm.director}
                        onChange={(e) => setMovieForm({ ...movieForm, director: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cast">Cast (comma separated)</Label>
                      <Input
                        id="cast"
                        value={movieForm.cast}
                        onChange={(e) => setMovieForm({ ...movieForm, cast: e.target.value })}
                        placeholder="Actor 1, Actor 2, Actor 3"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="poster">Poster URL</Label>
                      <Input
                        id="poster"
                        type="url"
                        value={movieForm.poster}
                        onChange={(e) => setMovieForm({ ...movieForm, poster: e.target.value })}
                        placeholder="https://..."
                      />
                    </div>
                    <Button type="submit" className="w-full">
                      {editingMovie ? 'Update Movie' : 'Add Movie'}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Year</TableHead>
                    <TableHead>Director</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {movies.map((movie) => (
                    <TableRow key={movie._id}>
                      <TableCell className="font-medium">{movie.title}</TableCell>
                      <TableCell>{movie.year}</TableCell>
                      <TableCell>{movie.director}</TableCell>
                      <TableCell>{movie.averageRating?.toFixed(1) || '0.0'}/10</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenDialog(movie)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteMovie(movie._id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="space-y-4">
            <h2 className="text-xl font-semibold">Manage Users</h2>
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Username</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((u) => (
                    <TableRow key={u._id}>
                      <TableCell className="font-medium">{u.name}</TableCell>
                      <TableCell>{u.email}</TableCell>
                      <TableCell>
                        <span className={u.role === 'admin' ? 'text-primary' : ''}>
                          {u.role}
                        </span>
                      </TableCell>
                      <TableCell>{new Date(u.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteUser(u._id)}
                          disabled={u._id === user?._id}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          <TabsContent value="reviews" className="space-y-4">
            <h2 className="text-xl font-semibold">Manage Reviews</h2>
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Movie</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reviews.map((review) => {
                    const movie = movies.find(m => m._id === review.movieId);
                    return (
                      <TableRow key={review._id}>
                        <TableCell className="font-medium">
                          {movie?.title || 'Unknown'}
                        </TableCell>
                        <TableCell>{review.user?.name || 'Unknown User'}</TableCell>
                        <TableCell>{review.rating}/10</TableCell>
                        <TableCell>{review.title}</TableCell>
                        <TableCell>{new Date(review.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteReview(review._id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AdminDashboard;
