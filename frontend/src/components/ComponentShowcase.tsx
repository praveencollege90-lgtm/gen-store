import { useState } from 'react';
import { useCatalogue } from '../context/CatalogueContext';
import { useLoad } from '../hooks/useLoad';
import { fetchProducts } from '../lib/api';
import {
  ProductCard,
  CategoryCard,
  Footer,
  AdminSidebar,
  DashboardCard,
  StatsCard,
  FormField,
  FormTextarea,
  FormSelect,
  DataTable,
  PageHeader,
  SearchBar,
  Badge,
  EmptyState,
  LoadingSpinner,
  Breadcrumb,
} from './shared';
import {
  Package,
  IndianRupee,
  Heart,
  ShoppingBasket,
  Search,
  ShoppingBag,
  TrendingUp,
  LayoutDashboard,
  Settings,
  BarChart3,
  Users,
  AlertCircle,
  Plus,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Logo } from './store/Logo';
import { formatPrice } from '../lib/format';

export function ComponentShowcase() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
    category: 'Grocery',
  });

  const [currentView, setCurrentView] = useState('dashboard');
  const { categories: categoryList } = useCatalogue();
  const categories = categoryList.map((c) => c.name);
  const products = useLoad(() => fetchProducts({ limit: 5 }), []).data?.products ?? [];

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, onClick: () => setCurrentView('dashboard'), isActive: currentView === 'dashboard' },
    { id: 'products', label: 'Products', icon: Package, onClick: () => setCurrentView('products'), isActive: currentView === 'products' },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, onClick: () => setCurrentView('orders'), isActive: currentView === 'orders' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, onClick: () => setCurrentView('analytics'), isActive: currentView === 'analytics' },
    { id: 'settings', label: 'Settings', icon: Settings, onClick: () => setCurrentView('settings'), isActive: currentView === 'settings' },
  ];

  const tableColumns = [
    { key: 'id', label: 'Product ID', width: '120px' },
    { key: 'name', label: 'Product Name' },
    { key: 'category', label: 'Category' },
    { key: 'price', label: 'Price', align: 'right' as const },
    { key: 'stock', label: 'Stock', align: 'center' as const },
  ];

  const tableData = products.slice(0, 5);

  const renderTableCell = (row: any, column: any) => {
    switch (column.key) {
      case 'price':
        return formatPrice(row.price);
      case 'stock':
        return (
          <Badge variant={row.stock > 20 ? 'success' : row.stock > 0 ? 'warning' : 'danger'}>
            {row.stock} units
          </Badge>
        );
      default:
        return row[column.key];
    }
  };

  return (
    <div className="component-showcase rg-admin min-h-screen">
      {/* Page Header */}
      <header className="rg-showcase-hero">
        <div className="rg-container">
          <Logo variant="light" />
          <h1>Design system &amp; components</h1>
          <p>
            The building blocks of the Rangar GenStore storefront: colours, type, controls and the
            reusable components used across the store and admin.
          </p>
          <nav className="rg-showcase-nav" aria-label="Sections">
            <a href="#sc-colors">Colours</a>
            <a href="#sc-type">Typography</a>
            <a href="#sc-controls">Buttons &amp; controls</a>
            <a href="#sc-products">Product cards</a>
            <a href="#sc-shared">Shared components</a>
          </nav>
        </div>
      </header>

      <div className="rg-container">
        <section id="sc-colors" className="rg-showcase-section">
          <h2 className="rg-h2">Colour palette</h2>
          <p className="rg-lead">Forest green for trust and freshness, warm amber for offers, on a calm cream canvas.</p>
          <div className="rg-swatches">
            {[
              ['Forest 900', '--rg-green-900', '#14352a'],
              ['Forest 700 · Primary', '--rg-green-700', '#1f5c45'],
              ['Forest 500', '--rg-green-500', '#3a8a67'],
              ['Mint 100', '--rg-green-100', '#e1efe5'],
              ['Amber 400 · Accent', '--rg-amber-400', '#f3c76b'],
              ['Sale red', '--rg-red-600', '#b93a26'],
              ['Cream · Page', '--rg-cream', '#faf7f0'],
              ['Ink · Text', '--rg-ink', '#18201c'],
            ].map(([name, token, hex]) => (
              <div key={token} className="rg-swatch">
                <div className="rg-swatch-color" style={{ background: `var(${token})` }} />
                <div className="rg-swatch-info">
                  <strong>{name}</strong>
                  <code>{hex}</code>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="sc-type" className="rg-showcase-section">
          <h2 className="rg-h2">Typography</h2>
          <p className="rg-lead">Plus Jakarta Sans throughout, with tight tracking on headings.</p>
          <div className="rg-type-row"><small>Display</small><span className="rg-hero-title" style={{ color: 'var(--rg-ink)', margin: 0, fontSize: '2.5rem' }}>Fresh every day</span></div>
          <div className="rg-type-row"><small>H1</small><span className="rg-h1">Shop by category</span></div>
          <div className="rg-type-row"><small>H2</small><span className="rg-h2">Special offers</span></div>
          <div className="rg-type-row"><small>H3</small><span className="rg-h3">Order summary</span></div>
          <div className="rg-type-row"><small>Body</small><span className="rg-lead">Groceries, snacks and household essentials delivered to your door.</span></div>
          <div className="rg-type-row"><small>Eyebrow</small><span className="rg-eyebrow">Popular right now</span></div>
        </section>

        <section id="sc-controls" className="rg-showcase-section">
          <h2 className="rg-h2">Buttons &amp; controls</h2>
          <p className="rg-lead">Pill-shaped buttons with clear hierarchy; inputs with a visible focus ring.</p>
          <div style={{ display: 'grid', gap: 20 }}>
            <div className="rg-demo-row">
              <button className="rg-btn rg-btn--primary"><ShoppingBasket /> Add to cart</button>
              <button className="rg-btn rg-btn--accent">Start shopping</button>
              <button className="rg-btn rg-btn--outline">View all</button>
              <button className="rg-btn rg-btn--soft">Apply</button>
              <button className="rg-btn rg-btn--ghost">Cancel</button>
              <button className="rg-btn rg-btn--primary" disabled>Disabled</button>
              <button className="rg-btn rg-btn--outline rg-btn--icon" aria-label="Wishlist"><Heart /></button>
            </div>
            <div className="rg-demo-row">
              <button className="rg-btn rg-btn--primary rg-btn--sm">Small</button>
              <button className="rg-btn rg-btn--primary">Default</button>
              <button className="rg-btn rg-btn--primary rg-btn--lg">Large</button>
            </div>
            <div className="rg-demo-row">
              <span className="rg-tag rg-tag--sale">20% OFF</span>
              <span className="rg-tag rg-tag--green">New</span>
              <span className="rg-tag rg-tag--amber">Weekly offer</span>
              <span className="rg-tag rg-tag--muted">Sold out</span>
              <span className="rg-stock rg-stock--in">In stock</span>
              <span className="rg-stock rg-stock--low">Only 5 left</span>
              <span className="rg-stock rg-stock--out">Out of stock</span>
            </div>
            <div className="rg-chip-row">
              <span className="rg-chip is-active">All</span>
              {categories.slice(0, 4).map((c) => <span key={c} className="rg-chip">{c}</span>)}
            </div>
            <div className="rg-form-grid rg-form-grid--2" style={{ maxWidth: 720 }}>
              <div className="rg-field">
                <label className="rg-label" htmlFor="sc-input">Text input<span className="rg-req">*</span></label>
                <div className="rg-input-icon">
                  <Search />
                  <input id="sc-input" className="rg-input" placeholder="Search products…" />
                </div>
              </div>
              <div className="rg-field">
                <label className="rg-label" htmlFor="sc-select">Select</label>
                <select id="sc-select" className="rg-select"><option>Price: Low to High</option></select>
              </div>
            </div>
          </div>
        </section>

        <section id="sc-products" className="rg-showcase-section">
          <h2 className="rg-h2">Product cards</h2>
          <p className="rg-lead">Square image, discount and stock badges, wishlist heart and a full-width add button.</p>
          <div className="rg-grid">
            {products.slice(0, 4).map((p, i) => (i === 3 ? { ...p, stock: 0 } : p)).map((product) => (
              <ProductCard
                key={product.id}
                {...product}
                onAddToCart={() => alert(`Added ${product.name} to cart`)}
              />
            ))}
          </div>
        </section>
      </div>

      <div id="sc-shared" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        <div>
          <PageHeader
            title="Shared components"
            subtitle="Used by the admin dashboard and other pages"
            actionButton={{
              label: 'View Documentation',
              onClick: () => alert('Documentation clicked'),
              icon: <Package className="w-4 h-4" />,
            }}
          />

          {/* Breadcrumb */}
          <Breadcrumb
            items={[
              { label: 'Components', href: '/showcase' },
              { label: 'UI Library' },
            ]}
          />
        </div>

        {/* Category Cards Section */}
        <section className="showcase-section">
          <h2 className="mb-6">Category Cards</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categoryList.map(({ name: category, count }) => (
              <CategoryCard
                key={category}
                name={category}
                icon={Package}
                productCount={count}
                href={`/products?category=${category}`}
              />
            ))}
          </div>
        </section>

        {/* Dashboard Cards Section */}
        <section className="showcase-section">
          <h2 className="mb-6">Dashboard & Stats Cards</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <DashboardCard
              title="Total Sales"
              value="₹45,231"
              icon={IndianRupee}
              iconColor="green"
              trend="+12.5%"
              trendDirection="up"
            />
            <DashboardCard
              title="Total Orders"
              value="1,234"
              icon={ShoppingBag}
              iconColor="blue"
              trend="+8.2%"
              trendDirection="up"
            />
            <DashboardCard
              title="Products"
              value="567"
              icon={Package}
              iconColor="purple"
              trend="-2.1%"
              trendDirection="down"
            />
            <DashboardCard
              title="Customers"
              value="8,456"
              icon={Users}
              iconColor="orange"
              trend="+15.3%"
              trendDirection="up"
            />
          </div>

          <div className="grid md:grid-cols-3 gap-6 mt-6">
            <StatsCard
              title="Monthly Revenue"
              value="₹1,28,450"
              icon={TrendingUp}
              iconBgColor="bg-green-100"
              iconColor="text-green-600"
              change={12.5}
              changeLabel="vs last month"
            />
            <StatsCard
              title="Active Orders"
              value="342"
              icon={ShoppingBag}
              iconBgColor="bg-blue-100"
              iconColor="text-blue-600"
              change={-3.2}
              changeLabel="vs last week"
            />
            <StatsCard
              title="Low Stock Items"
              value="23"
              icon={AlertCircle}
              iconBgColor="bg-orange-100"
              iconColor="text-orange-600"
              subtitle="Requires attention"
            />
          </div>
        </section>

        {/* Badges Section */}
        <section className="showcase-section">
          <h2 className="mb-6">Badges</h2>
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-wrap gap-3">
                <Badge variant="default">Default</Badge>
                <Badge variant="primary">Primary</Badge>
                <Badge variant="success">Success</Badge>
                <Badge variant="warning">Warning</Badge>
                <Badge variant="danger">Danger</Badge>
                <Badge variant="info">Info</Badge>
              </div>
              <div className="flex flex-wrap gap-3 mt-4">
                <Badge size="sm" variant="primary">Small</Badge>
                <Badge size="md" variant="primary">Medium</Badge>
                <Badge size="lg" variant="primary">Large</Badge>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Forms Section */}
        <section className="showcase-section">
          <h2 className="mb-6">Form Components</h2>
          <Card>
            <CardHeader>
              <CardTitle>Contact Form Example</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <FormField
                  id="name"
                  label="Full Name"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={(value) => setFormData({ ...formData, name: value })}
                  required
                  icon={Users}
                />
                <FormField
                  id="email"
                  label="Email Address"
                  type="email"
                  placeholder="john@example.com"
                  value={formData.email}
                  onChange={(value) => setFormData({ ...formData, email: value })}
                  required
                />
              </div>

              <FormSelect
                id="category"
                label="Category"
                value={formData.category}
                onChange={(value) => setFormData({ ...formData, category: value })}
                options={categories.map(cat => ({ value: cat, label: cat }))}
                required
              />

              <FormTextarea
                id="message"
                label="Message"
                placeholder="Enter your message..."
                value={formData.message}
                onChange={(value) => setFormData({ ...formData, message: value })}
                rows={4}
                required
              />

              <Button>Submit Form</Button>
            </CardContent>
          </Card>
        </section>

        {/* Search Bar Section */}
        <section className="showcase-section">
          <h2 className="mb-6">Search Bar</h2>
          <Card>
            <CardContent className="p-6">
              <SearchBar
                placeholder="Search products, categories, or brands..."
                onSearch={(query) => alert(`Searching for: ${query}`)}
              />
            </CardContent>
          </Card>
        </section>

        {/* Data Table Section */}
        <section className="showcase-section">
          <h2 className="mb-6">Data Table</h2>
          <DataTable
            columns={tableColumns}
            data={tableData}
            renderCell={renderTableCell}
            emptyMessage="No products found"
          />
        </section>

        {/* Sidebar Section */}
        <section className="showcase-section">
          <h2 className="mb-6">Admin Sidebar</h2>
          <div className="bg-white rounded-lg border overflow-hidden" style={{ height: '400px' }}>
            <div className="flex h-full">
              <AdminSidebar title="Admin Panel" items={sidebarItems} />
              <div className="flex-1 p-6 bg-gray-50">
                <h3 className="mb-2">Current View: {currentView}</h3>
                <p className="text-gray-600">Click on sidebar items to navigate</p>
              </div>
            </div>
          </div>
        </section>

        {/* Empty State Section */}
        <section className="showcase-section">
          <h2 className="mb-6">Empty States</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardContent className="p-6">
                <EmptyState
                  icon={ShoppingBag}
                  title="No Orders Yet"
                  description="Start browsing products to place your first order"
                  actionButton={{
                    label: 'Browse Products',
                    onClick: () => alert('Browse clicked'),
                  }}
                />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <EmptyState
                  icon={Package}
                  title="No Products Found"
                  description="Try adjusting your search or filters"
                />
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Loading Spinner Section */}
        <section className="showcase-section">
          <h2 className="mb-6">Loading Spinners</h2>
          <Card>
            <CardContent className="p-6">
              <div className="grid grid-cols-3 gap-8">
                <div className="text-center">
                  <LoadingSpinner size="sm" />
                  <p className="mt-4 text-sm text-gray-600">Small</p>
                </div>
                <div className="text-center">
                  <LoadingSpinner size="md" text="Loading..." />
                  <p className="mt-4 text-sm text-gray-600">Medium</p>
                </div>
                <div className="text-center">
                  <LoadingSpinner size="lg" />
                  <p className="mt-4 text-sm text-gray-600">Large</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
}
