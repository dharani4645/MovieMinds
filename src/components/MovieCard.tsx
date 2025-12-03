import { Link } from 'react-router-dom';
import { Star, Calendar, Clock } from 'lucide-react';
import { Movie } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { STATIC_PLACEHOLDER } from '@/utils/placeholder';

interface MovieCardProps {
  movie: Movie;
}

export const MovieCard = ({ movie }: MovieCardProps) => {
  return (
    <Link to={`/movie/${movie._id}`}>
      <Card className="overflow-hidden hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/20 group">
        <div className="relative aspect-[2/3] overflow-hidden">
                    <img
            src={movie.poster || STATIC_PLACEHOLDER}
            alt={movie.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              if (target.src !== STATIC_PLACEHOLDER) {
                target.src = STATIC_PLACEHOLDER;
              }
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent opacity-60" />
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-3 w-3" />
              <span>{movie.year}</span>
              <Clock className="h-3 w-3 ml-2" />
              <span>{movie.runtime} min</span>
            </div>
          </div>
        </div>
        
        <CardContent className="p-4">
          <h3 className="font-semibold text-lg mb-2 line-clamp-1">{movie.title}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {movie.description}
          </p>
          
          <div className="flex flex-wrap gap-2 mb-3">
            {movie.genres.slice(0, 2).map((genre) => (
              <Badge key={genre} variant="secondary" className="text-xs">
                {genre}
              </Badge>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-primary text-primary" />
              <span className="font-semibold text-primary">
                {movie.averageRating > 0 ? movie.averageRating.toFixed(1) : 'N/A'}
              </span>
              <span className="text-xs text-muted-foreground ml-1">
                ({movie.totalReviews})
              </span>
            </div>
            <span className="text-xs text-muted-foreground">
              {movie.director}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};
