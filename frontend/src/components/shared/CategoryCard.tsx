import { Link } from 'react-router-dom';
import { Card, CardContent } from '../ui/card';
import { LucideIcon } from 'lucide-react';

interface CategoryCardProps {
  name: string;
  icon?: LucideIcon;
  productCount?: number;
  href: string;
}

export function CategoryCard({ name, icon: Icon, productCount, href }: CategoryCardProps) {
  return (
    <Link to={href} className="category-card-link">
      <Card className="category-card hover:shadow-lg transition-shadow cursor-pointer h-full">
        <CardContent className="category-card-content p-6 text-center">
          {/* Category Icon */}
          {Icon && (
            <div className="category-card-icon-wrapper w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Icon className="category-card-icon w-6 h-6 text-blue-600" />
            </div>
          )}

          {/* Category Name */}
          <h3 className="category-card-title text-gray-900 mb-1">{name}</h3>

          {/* Product Count */}
          {productCount !== undefined && (
            <p className="category-card-count text-sm text-gray-500">
              {productCount} {productCount === 1 ? 'product' : 'products'}
            </p>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
