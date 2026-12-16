import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useCatalogue } from '../../context/CatalogueContext';
import { useLoad } from '../../hooks/useLoad';
import { api, errorMessage, fetchProducts } from '../../lib/api';
import { formatPrice } from '../../lib/format';
import { Product } from '../../types';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { stockStatus } from '../shared/ProductCard';
import { LoadError, PageSkeleton } from '../store/Feedback';

const BLANK = {
  name: '', brand: '', unit: '', description: '', price: '', mrp: '', stock: '', category_id: '', image: '', featured: false,
};
type Form = typeof BLANK;

/** The API returns at most 100 products at a time. */
async function fetchAllProducts() {
  const first = await fetchProducts({ sort: 'name', limit: 100 });
  const rest = await Promise.all(
    Array.from({ length: first.pages - 1 }, (_, i) => fetchProducts({ sort: 'name', limit: 100, page: i + 2 }))
  );
  return [first, ...rest].flatMap((page) => page.products);
}

function ProductForm({ product, onClose, onSaved }: { product: Product | null; onClose: () => void; onSaved: () => void }) {
  const { categories } = useCatalogue();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Form>(
    product
      ? {
          name: product.name,
          brand: product.brand,
          unit: product.unit,
          description: product.description,
          price: String(product.price),
          mrp: product.originalPrice ? String(product.originalPrice) : '',
          stock: String(product.stock),
          category_id: String(categories.find((c) => c.name === product.category)?.id ?? ''),
          image: product.image,
          featured: product.featured,
        }
      : BLANK
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.mrp && Number(form.mrp) < Number(form.price)) {
      toast.error("MRP can't be lower than the selling price");
      return;
    }
    setSaving(true);
    try {
      await api(product ? `/products/update/${product.id}` : '/products/create', {
        method: product ? 'PUT' : 'POST',
        body: {
          ...form,
          price: Number(form.price),
          mrp: form.mrp ? Number(form.mrp) : null,
          stock: Number(form.stock),
          category_id: form.category_id ? Number(form.category_id) : null,
        },
      });
      toast.success(product ? `${form.name} updated` : `${form.name} added`);
      onSaved();
    } catch (err) {
      toast.error(errorMessage(err));
      setSaving(false);
    }
  };

  const input = (key: Exclude<keyof Form, 'featured'>, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="rg-field">
      <label htmlFor={`p-${key}`} className="rg-label">{label}{props.required && <span className="rg-req">*</span>}</label>
      <input id={`p-${key}`} className="rg-input" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...props} />
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="rg-card rg-card-pad rg-form-grid">
      <h2 className="rg-card-title" style={{ margin: 0 }}>{product ? `Edit ${product.name}` : 'Add a product'}</h2>
      <div className="rg-form-grid rg-form-grid--2">
        {input('name', 'Name', { required: true, maxLength: 255, autoFocus: true })}
        <div className="rg-field">
          <label htmlFor="p-category" className="rg-label">Category<span className="rg-req">*</span></label>
          <select id="p-category" className="rg-select" required value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
            <option value="">Choose a category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        {input('brand', 'Brand', { maxLength: 100 })}
        {input('unit', 'Pack size', { maxLength: 40, placeholder: '500 g' })}
        {input('price', 'Selling price (₹)', { required: true, type: 'number', min: 0, step: '0.01' })}
        {input('mrp', 'MRP (₹), if discounted', { type: 'number', min: 0, step: '0.01' })}
        {input('stock', 'Stock', { required: true, type: 'number', min: 0, step: 1 })}
        {input('image', 'Image address', { maxLength: 255, placeholder: 'https://… or /products/name.svg' })}
      </div>
      <div className="rg-field">
        <label htmlFor="p-description" className="rg-label">Description</label>
        <textarea id="p-description" className="rg-input rg-textarea" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      </div>
      <label className="rg-check">
        <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
        Feature on the home page
      </label>
      <div style={{ display: 'flex', gap: 10 }}>
        <button type="submit" className="rg-btn rg-btn--primary" disabled={saving}>{saving ? 'Saving…' : 'Save product'}</button>
        <button type="button" className="rg-btn rg-btn--ghost" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}

export function ProductsSection() {
  const { categories, reloadCategories } = useCatalogue();
  const [editing, setEditing] = useState<Product | 'new' | null>(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const { data: products, error, reload } = useLoad(fetchAllProducts, []);

  if (error) return <LoadError message={error} onRetry={reload} />;
  if (!products) return <PageSkeleton heights={[480]} />;

  const text = search.trim().toLowerCase();
  const matches = products.filter(
    (p) => (!category || p.category === category) && `${p.name} ${p.brand}`.toLowerCase().includes(text)
  );
  const refresh = () => {
    reload();
    reloadCategories();
  };

  const handleDelete = async (product: Product) => {
    if (!window.confirm(`Remove ${product.name} from the store? Past orders keep it.`)) return;
    try {
      await api(`/products/delete/${product.id}`, { method: 'DELETE' });
      toast.success(`${product.name} removed`);
    } catch (err) {
      toast.error(errorMessage(err));
    }
    refresh();
  };

  if (editing)
    return (
      <ProductForm
        product={editing === 'new' ? null : editing}
        onClose={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          refresh();
        }}
      />
    );
  return (
    <>
      <header className="rg-adm-head">
        <div>
          <h1>Products</h1>
          <p className="rg-muted">{matches.length} {matches.length === 1 ? 'product' : 'products'}</p>
        </div>
        <button type="button" className="rg-btn rg-btn--primary" onClick={() => setEditing('new')}><Plus /> Add product</button>
      </header>
      <div className="rg-adm-filters">
        <input type="search" className="rg-input" placeholder="Search name or brand" aria-label="Search products" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="rg-select" aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id}>{c.name}</option>)}
        </select>
      </div>
      <section className="rg-card" aria-label="Products">
        <div className="rg-adm-scroll">
          <table className="rg-table">
            <thead>
              <tr><th>Product</th><th>Category</th><th className="is-num">Price</th><th className="is-num">MRP</th><th className="is-num">Stock</th><th><span className="rg-sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {matches.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="rg-adm-product">
                      <ImageWithFallback src={product.image} alt="" />
                      <div>{product.name}<small>{[product.brand, product.unit].filter(Boolean).join(' · ')}</small></div>
                    </div>
                  </td>
                  <td>{product.category || 'None'}</td>
                  <td className="is-num">{formatPrice(product.price)}</td>
                  <td className="is-num">{product.originalPrice ? formatPrice(product.originalPrice) : '–'}</td>
                  <td className="is-num"><span className={`rg-stock rg-stock--${stockStatus(product.stock).tone}`}>{product.stock}</span></td>
                  <td>
                    <div className="rg-adm-actions">
                      <button type="button" className="rg-btn rg-btn--ghost rg-btn--sm rg-btn--icon" aria-label={`Edit ${product.name}`} onClick={() => setEditing(product)}><Pencil /></button>
                      <button type="button" className="rg-btn rg-btn--danger rg-btn--sm rg-btn--icon" aria-label={`Remove ${product.name}`} onClick={() => handleDelete(product)}><Trash2 /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {matches.length === 0 && <p className="rg-adm-none">No products match.</p>}
      </section>
    </>
  );
}
