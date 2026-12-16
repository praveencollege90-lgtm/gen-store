import { useEffect } from 'react';
import { Link, Navigate, NavLink, useNavigate, useParams } from 'react-router-dom';
import { BarChart3, LayoutDashboard, LogOut, Package, ShoppingBag, Store, Tags } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Logo } from '../store/Logo';
import { CategoriesSection } from './CategoriesSection';
import { OrdersSection } from './OrdersSection';
import { OverviewSection } from './OverviewSection';
import { ProductsSection } from './ProductsSection';
import { ReportsSection } from './ReportsSection';

const SECTIONS = [
  { slug: '', label: 'Dashboard', icon: LayoutDashboard, element: <OverviewSection /> },
  { slug: 'products', label: 'Products', icon: Package, element: <ProductsSection /> },
  { slug: 'orders', label: 'Orders', icon: ShoppingBag, element: <OrdersSection /> },
  { slug: 'categories', label: 'Categories', icon: Tags, element: <CategoriesSection /> },
  { slug: 'reports', label: 'Reports', icon: BarChart3, element: <ReportsSection /> },
];

/** Frame for the admin pages, at /admin, /admin/products and so on. */
export default function AdminDashboard() {
  const { section = '' } = useParams();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const current = SECTIONS.find((s) => s.slug === section);

  // Braces matter: newer browsers return a promise from scrollTo, and React
  // would take that for a clean-up function.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [section]);

  if (!current) return <Navigate to="/admin" replace />;
  return (
    <div className="rg-admin rg-adm">
      <aside className="rg-adm-side">
        <Logo showTagline={false} />
        <nav aria-label="Admin">
          {SECTIONS.map(({ slug, label, icon: Icon }) => (
            <NavLink
              key={slug}
              to={slug ? `/admin/${slug}` : '/admin'}
              end
              className={({ isActive }) => `rg-adm-link ${isActive ? 'is-active' : ''}`}
            >
              <Icon aria-hidden="true" /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="rg-adm-side-foot">
          <Link to="/" className="rg-adm-link"><Store aria-hidden="true" /> View store</Link>
          <button
            type="button"
            className="rg-adm-link"
            onClick={() => {
              navigate('/');
              logout();
            }}
          >
            <LogOut aria-hidden="true" /> Log out
          </button>
        </div>
      </aside>
      <main className="rg-adm-main">{current.element}</main>
    </div>
  );
}
