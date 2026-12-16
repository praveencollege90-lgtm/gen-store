import { Star } from 'lucide-react';

/** Star rating. Read out as text; the drawn stars are decoration. */
export function Stars({ rating, count, size = 14 }: { rating: number; count?: number; size?: number }) {
  return (
    <span className="rg-stars">
      <span className="rg-stars-icons" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} size={size} className={n <= Math.round(rating) ? 'is-on' : ''} />
        ))}
      </span>
      <span className="rg-sr-only">Rated {rating} out of 5</span>
      {count !== undefined && (
        <span className="rg-stars-count">
          <span aria-hidden="true">{rating.toFixed(1)} </span>({count}
          <span className="rg-sr-only"> {count === 1 ? 'review' : 'reviews'}</span>)
        </span>
      )}
    </span>
  );
}
