import { Product } from '../../data/mockData';
import { useAddToCart } from '../../hooks/useAddToCart';
import { ProductCard } from '../shared/ProductCard';

const NEW_ARRIVAL_MIN_ID = 17; // the newest few products get a "New" tag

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
          isNew={Number(product.id) >= NEW_ARRIVAL_MIN_ID}
          isAdding={pendingId === product.id}
          onAddToCart={() => add(product)}
        />
      ))}
    </div>
  );
}
