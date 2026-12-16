import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useCatalogue } from '../../context/CatalogueContext';
import { api, errorMessage } from '../../lib/api';
import { Category } from '../../types';

export function CategoriesSection() {
  const { categories, reloadCategories } = useCatalogue();
  const [newName, setNewName] = useState('');
  const [editing, setEditing] = useState<{ id: number; name: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async (path: string, method: string, body: unknown, done: string) => {
    setBusy(true);
    try {
      await api(path, { method, body });
      await reloadCategories();
      toast.success(done);
      return true;
    } catch (err) {
      toast.error(errorMessage(err));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newName.trim();
    if (name && (await save('/categories/create', 'POST', { name }, `${name} added`))) setNewName('');
  };
  const handleRename = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = editing?.name.trim();
    if (editing && name && (await save(`/categories/update/${editing.id}`, 'PUT', { name }, 'Category renamed'))) setEditing(null);
  };
  const handleDelete = (category: Category) => {
    if (window.confirm(`Delete the category "${category.name}"?`))
      save(`/categories/delete/${category.id}`, 'DELETE', undefined, `${category.name} deleted`);
  };

  return (
    <>
      <header className="rg-adm-head">
        <div>
          <h1>Categories</h1>
          <p className="rg-muted">A category can be deleted once it has no products.</p>
        </div>
        <form onSubmit={handleAdd} className="rg-promo-code">
          <input className="rg-input" aria-label="New category name" placeholder="New category" maxLength={100} value={newName} onChange={(e) => setNewName(e.target.value)} />
          <button type="submit" className="rg-btn rg-btn--primary" disabled={busy || !newName.trim()}><Plus /> Add</button>
        </form>
      </header>
      <section className="rg-card" aria-label="Categories">
        <ul className="rg-adm-list">
          {categories.map((category) => (
            <li key={category.id}>
              {editing?.id === category.id ? (
                <form onSubmit={handleRename} className="rg-promo-code" style={{ flex: 1 }}>
                  <input className="rg-input" aria-label="Category name" maxLength={100} autoFocus value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                  <button type="submit" className="rg-btn rg-btn--primary" disabled={busy}>Save</button>
                  <button type="button" className="rg-btn rg-btn--ghost" onClick={() => setEditing(null)}>Cancel</button>
                </form>
              ) : (
                <>
                  <div>
                    <strong>{category.name}</strong>
                    <span className="rg-muted rg-small">{category.count} {category.count === 1 ? 'product' : 'products'}</span>
                  </div>
                  <div className="rg-adm-actions">
                    <button type="button" className="rg-btn rg-btn--ghost rg-btn--sm rg-btn--icon" aria-label={`Rename ${category.name}`} onClick={() => setEditing({ id: category.id, name: category.name })}><Pencil /></button>
                    <button type="button" className="rg-btn rg-btn--danger rg-btn--sm rg-btn--icon" aria-label={`Delete ${category.name}`} disabled={busy || category.count > 0} onClick={() => handleDelete(category)}><Trash2 /></button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
