import { Product } from '../../types';
import { useAddToCart } from '../../hooks/useAddToCart';
import { ProductCard } from '../shared/ProductCard';
import { LoadError } from './Feedback';

interface ProductGridProps {
  products: Product[];
  className?: string;
}

/** A responsive grid of product cards wired to the cart. */
export function ProductGrid({ products, className = 'rg-grid' }: ProductGridProps) {
  const { add, pendingId } = useAddToCart();

  return (
    <div className={className}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          {...product}
          isAdding={pendingId === product.id}
          onAddToCart={() => add(product)}
        />
      ))}
    </div>
  );
}

interface LoadedGridProps {
  /** What useLoad(() => fetchProducts(...)) returned. */
  result: { data: { products: Product[] } | null; error: string; loading: boolean; reload: () => void };
  placeholders: number;
  className?: string;
}

/** ProductGrid for a list that is still loading: shows grey cards or an error. */
export function LoadedGrid({ result, placeholders, className = 'rg-grid' }: LoadedGridProps) {
  if (result.error) return <LoadError message={result.error} onRetry={result.reload} />;
  if (!result.data)
    return (
      <div className={className} aria-busy="true" aria-label="Loading products">
        {Array.from({ length: placeholders }, (_, i) => (
          <div key={i} className="rg-skel" style={{ height: 430, borderRadius: 18 }} />
        ))}
      </div>
    );
  return (
    <div style={{ opacity: result.loading ? 0.55 : 1, transition: 'opacity .15s' }} aria-busy={result.loading}>
      <ProductGrid products={result.data.products} className={className} />
    </div>
  );
}
