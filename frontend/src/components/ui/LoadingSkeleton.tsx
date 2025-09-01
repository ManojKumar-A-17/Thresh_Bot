import { cn } from '@/lib/utils';

interface LoadingSkeletonProps {
  variant?: 'default' | 'card' | 'table' | 'page' | 'chart';
  className?: string;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({ 
  variant = 'default', 
  className 
}) => {
  if (variant === 'page') {
    return (
      <div className="glass rounded-xl p-8 max-w-md mx-auto animate-scale-in">
        <div className="space-y-6">
          <div className="h-8 bg-muted rounded-lg shimmer"></div>
          <div className="space-y-4">
            <div className="h-4 bg-muted rounded shimmer"></div>
            <div className="h-4 bg-muted rounded w-3/4 shimmer"></div>
            <div className="h-4 bg-muted rounded w-1/2 shimmer"></div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <div className={cn("glass rounded-xl p-6 space-y-4", className)}>
        <div className="h-6 bg-muted rounded shimmer"></div>
        <div className="space-y-2">
          <div className="h-4 bg-muted rounded shimmer"></div>
          <div className="h-4 bg-muted rounded w-2/3 shimmer"></div>
        </div>
      </div>
    );
  }

  if (variant === 'table') {
    return (
      <div className={cn("glass rounded-xl overflow-hidden", className)}>
        <div className="p-4 border-b border-border">
          <div className="h-6 bg-muted rounded w-1/3 shimmer"></div>
        </div>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="p-4 border-b border-border last:border-0 flex items-center space-x-4">
            <div className="h-4 bg-muted rounded w-1/4 shimmer"></div>
            <div className="h-4 bg-muted rounded w-1/4 shimmer"></div>
            <div className="h-4 bg-muted rounded w-1/4 shimmer"></div>
            <div className="h-4 bg-muted rounded w-1/4 shimmer"></div>
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'chart') {
    return (
      <div className={cn("glass rounded-xl p-6", className)}>
        <div className="h-4 bg-muted rounded w-1/3 mb-4 shimmer"></div>
        <div className="h-32 bg-muted rounded shimmer"></div>
      </div>
    );
  }

  return (
    <div className={cn("h-4 bg-muted rounded shimmer", className)}></div>
  );
};