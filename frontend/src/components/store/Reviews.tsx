import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Star } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import { useLoad } from '../../hooks/useLoad';
import { api, errorMessage } from '../../lib/api';
import { formatDate } from '../../lib/format';
import { Product, Review } from '../../types';
import { LoadError } from './Feedback';
import { Stars } from './Stars';

interface ReviewData {
  reviews: Review[];
  my_review: { rating: number; comment: string | null } | null;
  can_review: boolean;
}

function ReviewForm({ productId, existing, onSaved }: {
  productId: string;
  existing: ReviewData['my_review'];
  onSaved: () => void;
}) {
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [comment, setComment] = useState(existing?.comment ?? '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating) {
      toast.error('Choose a star rating first');
      return;
    }
    setSaving(true);
    try {
      await api(`/products/${productId}/reviews`, { method: 'POST', body: { rating, comment } });
      toast.success(existing ? 'Your review was updated' : 'Thanks for your review!');
      onSaved();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="rg-card rg-card-pad rg-review-form">
      <h3 className="rg-h3">{existing ? 'Edit your review' : 'Rate this product'}</h3>
      <fieldset className="rg-rate">
        <legend className="rg-sr-only">Your rating</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className={n <= rating ? 'is-on' : ''}>
            <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} />
            <Star aria-hidden="true" />
            <span className="rg-sr-only">{n} {n === 1 ? 'star' : 'stars'}</span>
          </label>
        ))}
      </fieldset>
      <div className="rg-field">
        <label htmlFor="rg-review-text" className="rg-label">Your review (optional)</label>
        <textarea
          id="rg-review-text"
          className="rg-input rg-textarea"
          rows={3}
          maxLength={1000}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </div>
      <button type="submit" className="rg-btn rg-btn--primary" disabled={saving}>
        {saving ? 'Saving…' : existing ? 'Update review' : 'Post review'}
      </button>
    </form>
  );
}

/** Reviews on the product page, with a form for people who received it. */
export function Reviews({ product, onChange }: { product: Product; onChange: () => void }) {
  const { user, isLoggedIn } = useAuth();
  const location = useLocation();
  const [showAll, setShowAll] = useState(false);
  const { data, error, reload } = useLoad<ReviewData>(
    () => api(`/products/${product.id}/reviews`),
    [product.id, user?.id]
  );

  // "Review" links on a receipt point here, but this appears only after the
  // product has loaded, too late for the normal jump to #reviews.
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    if (location.hash === '#reviews') section.current?.scrollIntoView({ block: 'start' });
  }, [product.id, location.hash]);

  const shown = showAll ? data?.reviews : data?.reviews.slice(0, 5);

  return (
    <section ref={section} className="rg-section" style={{ paddingBottom: 0, scrollMarginTop: 160 }} id="reviews" aria-labelledby="rg-reviews-title">
      <div className="rg-section-head">
        <h2 id="rg-reviews-title" className="rg-h2">Customer reviews</h2>
        {product.ratingCount > 0 && <Stars rating={product.rating} count={product.ratingCount} size={18} />}
      </div>
      {error && <LoadError message={error} onRetry={reload} />}
      {data && (
        <div className="rg-reviews">
          <div>
            {data.can_review ? (
              <ReviewForm
                key={`${product.id}-${user?.id}`}
                productId={product.id}
                existing={data.my_review}
                onSaved={() => {
                  reload();
                  onChange();
                }}
              />
            ) : (
              <p className="rg-note rg-note--info" style={{ margin: 0, display: 'block' }}>
                {isLoggedIn ? (
                  'You can review this product once an order with it has been delivered to you.'
                ) : (
                  <>
                    Bought this before?{' '}
                    <Link to="/login" state={{ from: location.pathname }} className="rg-link">Log in</Link> to review it.
                  </>
                )}
              </p>
            )}
          </div>
          <div>
            {data.reviews.length === 0 && <p className="rg-muted" style={{ margin: 0 }}>No reviews yet.</p>}
            <ul className="rg-review-list">
              {shown?.map((review) => (
                <li key={review.id}>
                  <div className="rg-review-head">
                    <strong>{review.author}</strong>
                    <span className="rg-muted rg-small">{formatDate(review.created_at)}</span>
                  </div>
                  <Stars rating={review.rating} />
                  {review.comment && <p>{review.comment}</p>}
                </li>
              ))}
            </ul>
            {!showAll && data.reviews.length > 5 && (
              <button type="button" className="rg-btn rg-btn--outline rg-btn--sm" onClick={() => setShowAll(true)}>
                Show all {data.reviews.length} reviews
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
