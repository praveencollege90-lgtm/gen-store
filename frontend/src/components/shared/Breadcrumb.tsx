import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  showHome?: boolean;
}

export function Breadcrumb({ items, showHome = true }: BreadcrumbProps) {
  return (
    <nav className="breadcrumb" aria-label="Breadcrumb">
      <ol className="breadcrumb-list flex items-center gap-2 text-sm">
        {/* Home Link */}
        {showHome && (
          <>
            <li className="breadcrumb-item">
              <Link to="/" className="breadcrumb-link flex items-center text-gray-600 hover:text-blue-600 transition-colors">
                <Home className="breadcrumb-home-icon w-4 h-4" />
              </Link>
            </li>
            {items.length > 0 && (
              <li className="breadcrumb-separator">
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </li>
            )}
          </>
        )}

        {/* Breadcrumb Items */}
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li key={index} className="breadcrumb-item flex items-center gap-2">
              {item.href && !isLast ? (
                <Link to={item.href} className="breadcrumb-link text-gray-600 hover:text-blue-600 transition-colors">
                  {item.label}
                </Link>
              ) : (
                <span className={`breadcrumb-current ${isLast ? 'text-gray-900' : 'text-gray-600'}`}>
                  {item.label}
                </span>
              )}

              {!isLast && (
                <ChevronRight className="breadcrumb-separator w-4 h-4 text-gray-400" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
