import { useState, useMemo, useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import { MovieCard } from '@/components/MovieCard';
import { SearchFilter } from '@/components/SearchFilter';
import { moviesAPI } from '@/api/api';
import { Movie } from '@/types';
import { toast } from 'sonner';
import { getErrorMessage } from '@/lib/utils';

const Home = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [sortBy, setSortBy] = useState('rating-desc');
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        const response = await moviesAPI.getMovies({
          sort: sortBy === 'rating-desc' ? '-averageRating' : 
                sortBy === 'rating-asc' ? 'averageRating' :
                sortBy === 'year-desc' ? '-year' :
                sortBy === 'year-asc' ? 'year' :
                sortBy === 'title-asc' ? 'title' : '-averageRating'
        });
        setMovies(response.data.data.movies);
      } catch (error: unknown) {
        console.error('Error fetching movies:', error);
        toast.error(getErrorMessage(error, 'Failed to load movies'));
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [sortBy]);

  const filteredMovies = useMemo(() => {
    let filtered = movies;

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter((movie) =>
        movie.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Genre filter
    if (selectedGenre !== 'all') {
      filtered = filtered.filter((movie) =>
        movie.genres.includes(selectedGenre)
      );
    }

    return filtered;
  }, [movies, searchQuery, selectedGenre]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
            Discover Movies
          </h1>
          <p className="text-muted-foreground">
            Browse, search, and review your favorite films
          </p>
        </div>

        <div className="grid lg:grid-cols-[300px_1fr] gap-8">
          <aside className="space-y-4">
            <SearchFilter
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedGenre={selectedGenre}
              onGenreChange={setSelectedGenre}
              sortBy={sortBy}
              onSortChange={setSortBy}
            />
          </aside>

          <div>
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
                <p className="text-muted-foreground text-lg mt-4">Loading movies...</p>
              </div>
            ) : filteredMovies.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground text-lg">No movies found</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredMovies.map((movie) => (
                  <MovieCard key={movie._id} movie={movie} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Home;
