import { Star, Trash2, Edit } from 'lucide-react';
import { Review } from '@/types';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

interface ReviewCardProps {
  review: Review;
  onDelete?: (id: string) => void;
  onEdit?: (id: string) => void;
}

export const ReviewCard = ({ review, onDelete, onEdit }: ReviewCardProps) => {
  const { user, isAdmin } = useAuth();
  const canModify = user?.id === review.userId || isAdmin;

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h4 className="font-semibold text-lg mb-1">{review.title}</h4>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>{review.username}</span>
              <span>•</span>
              <span>{new Date(review.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 bg-primary/10 px-3 py-1 rounded-full">
              <Star className="h-4 w-4 fill-primary text-primary" />
              <span className="font-bold text-primary">{review.rating}</span>
              <span className="text-xs text-muted-foreground">/10</span>
            </div>
            
            {canModify && (
              <div className="flex gap-1">
                {user?.id === review.userId && onEdit && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onEdit(review.id)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                )}
                {onDelete && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onDelete(review.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <p className="text-foreground/90">{review.description}</p>
      </CardContent>
    </Card>
  );
};
