import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';
import { Category } from '../types';

interface CatalogueContextType {
  categories: Category[];
  reloadCategories: () => Promise<void>;
}

const CatalogueContext = createContext<CatalogueContextType | undefined>(undefined);

/** The categories, which the header, footer and several pages share. */
export function CatalogueProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<Category[]>([]);

  const reloadCategories = useCallback(async () => {
    try {
      const data = await api('/categories');
      setCategories(data.categories.map((c: any) => ({ id: c.id, name: c.name, count: c.product_count })));
    } catch {
      // Each page shows its own message when the server can't be reached.
    }
  }, []);

  useEffect(() => {
    reloadCategories();
  }, [reloadCategories]);

  return (
    <CatalogueContext.Provider value={{ categories, reloadCategories }}>{children}</CatalogueContext.Provider>
  );
}

export function useCatalogue() {
  const context = useContext(CatalogueContext);
  if (!context) throw new Error('useCatalogue must be used within a CatalogueProvider');
  return context;
}
