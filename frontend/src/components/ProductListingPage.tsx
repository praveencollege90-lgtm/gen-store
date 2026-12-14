import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronRight, SearchX, SlidersHorizontal, X } from "lucide-react";
import { products, categories, countInCategory } from "../data/mockData";
import { discountPercent } from "../lib/format";
import { ProductGrid } from "./store/ProductGrid";
import { LOW_STOCK_LIMIT } from "./shared/ProductCard";

type SortKey = "featured" | "price-asc" | "price-desc" | "name" | "discount";

const SORT_LABELS: Record<SortKey, string> = {
  featured: "Featured",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  name: "Name: A to Z",
  discount: "Biggest discount",
};

export function ProductListingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "");
  const [sort, setSort] = useState<SortKey>((searchParams.get("sort") as SortKey) || "featured");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [onOfferOnly, setOnOfferOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Follow the URL when the header search or category links change it.
  useEffect(() => {
    setSelectedCategory(searchParams.get("category") || "");
    setSearchQuery(searchParams.get("search") || "");
    const s = searchParams.get("sort") as SortKey | null;
    if (s && s in SORT_LABELS) setSort(s);
  }, [searchParams]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const chooseCategory = (category: string) => {
    setSelectedCategory(category);
    updateParam("category", category);
    setShowFilters(false);
  };

  const clearSearch = () => {
    setSearchQuery("");
    updateParam("search", "");
  };

  const clearAll = () => {
    setSelectedCategory("");
    setSearchQuery("");
    setInStockOnly(false);
    setLowStockOnly(false);
    setOnOfferOnly(false);
    setSearchParams({}, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    let filtered = products;

    // Filter by category
    if (selectedCategory) {
      filtered = filtered.filter((p) => p.category === selectedCategory);
    }

    // Filter by search query
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
      );
    }

    if (inStockOnly) filtered = filtered.filter((p) => p.stock > 0);
    if (lowStockOnly) filtered = filtered.filter((p) => p.stock > 0 && p.stock <= LOW_STOCK_LIMIT);
    if (onOfferOnly) filtered = filtered.filter((p) => discountPercent(p.price, p.originalPrice) > 0);

    const sorted = [...filtered];
    switch (sort) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "name":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "discount":
        sorted.sort(
          (a, b) => discountPercent(b.price, b.originalPrice) - discountPercent(a.price, a.originalPrice)
        );
        break;
      default:
        sorted.sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
    }
    return sorted;
  }, [selectedCategory, searchQuery, inStockOnly, lowStockOnly, onOfferOnly, sort]);

  const activeFilterCount =
    (selectedCategory ? 1 : 0) + (inStockOnly ? 1 : 0) + (lowStockOnly ? 1 : 0) + (onOfferOnly ? 1 : 0);
  const hasAnyFilter = activeFilterCount > 0 || !!searchQuery;
  const title = searchQuery
    ? `Results for “${searchQuery}”`
    : selectedCategory || "All products";

  return (
    <div className="rg-page">
      <div className="rg-container">
        <nav aria-label="Breadcrumb">
          <ol className="rg-crumbs">
            <li><Link to="/">Home</Link></li>
            <li aria-hidden="true"><ChevronRight /></li>
            {selectedCategory ? (
              <>
                <li><Link to="/products">Products</Link></li>
                <li aria-hidden="true"><ChevronRight /></li>
                <li aria-current="page">{selectedCategory}</li>
              </>
            ) : (
              <li aria-current="page">Products</li>
            )}
          </ol>
        </nav>

        <header className="rg-listing-head">
          <h1 className="rg-h1">{title}</h1>
          <p className="rg-lead">
            {selectedCategory
              ? `Fresh picks from our ${selectedCategory.toLowerCase()} shelf.`
              : "Browse our wide selection of quality products."}
          </p>
        </header>

        {/* Category chips (scrollable on small screens) */}
        <div className="rg-chip-row" style={{ marginBottom: 24 }} role="group" aria-label="Categories">
          <button
            type="button"
            className={`rg-chip ${selectedCategory === "" ? "is-active" : ""}`}
            onClick={() => chooseCategory("")}
            aria-pressed={selectedCategory === ""}
          >
            All
          </button>
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={`rg-chip ${selectedCategory === category ? "is-active" : ""}`}
              onClick={() => chooseCategory(category)}
              aria-pressed={selectedCategory === category}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="rg-listing">
          {/* Filters: sidebar on desktop, bottom sheet on mobile */}
          {showFilters && (
            <div className="rg-drawer-backdrop" onClick={() => setShowFilters(false)} aria-hidden="true" />
          )}
          <aside className={`rg-filters ${showFilters ? "is-open" : ""}`} aria-label="Filters">
            <div className="rg-filters-sheet-head">
              <strong>Filters</strong>
              <button type="button" className="rg-icon-btn" onClick={() => setShowFilters(false)} aria-label="Close filters">
                <X />
              </button>
            </div>

            <div className="rg-filter-group">
              <h2 className="rg-filter-title">Categories</h2>
              <div className="rg-filter-list">
                <button
                  type="button"
                  onClick={() => chooseCategory("")}
                  className={`rg-filter-opt ${selectedCategory === "" ? "is-active" : ""}`}
                >
                  All Products <small>{products.length}</small>
                </button>
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => chooseCategory(category)}
                    className={`rg-filter-opt ${selectedCategory === category ? "is-active" : ""}`}
                  >
                    {category} <small>{countInCategory(category)}</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="rg-filter-group">
              <h2 className="rg-filter-title">Availability</h2>
              <div style={{ display: "grid", gap: 12 }}>
                <label className="rg-check">
                  <input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} />
                  In Stock Only
                </label>
                <label className="rg-check">
                  <input type="checkbox" checked={lowStockOnly} onChange={(e) => setLowStockOnly(e.target.checked)} />
                  Low Stock
                </label>
                <label className="rg-check">
                  <input type="checkbox" checked={onOfferOnly} onChange={(e) => setOnOfferOnly(e.target.checked)} />
                  On offer
                </label>
              </div>
            </div>

            {hasAnyFilter && (
              <div style={{ paddingTop: 18 }}>
                <button type="button" className="rg-btn rg-btn--ghost rg-btn--sm" onClick={clearAll}>
                  Clear all filters
                </button>
              </div>
            )}
          </aside>

          {/* Product Grid */}
          <div>
            <div className="rg-toolbar">
              <div className="rg-toolbar-left">
                <button
                  type="button"
                  className="rg-btn rg-btn--outline rg-btn--sm rg-filter-toggle"
                  onClick={() => setShowFilters(true)}
                  aria-expanded={showFilters}
                >
                  <SlidersHorizontal /> Filters{activeFilterCount ? ` (${activeFilterCount})` : ""}
                </button>
                <p className="rg-muted rg-small" style={{ margin: 0 }} aria-live="polite">
                  <strong style={{ color: "var(--rg-ink)" }}>{filteredProducts.length}</strong> product
                  {filteredProducts.length !== 1 ? "s" : ""} found
                </p>
              </div>
              <label>
                <span className="rg-sr-only">Sort products</span>
                <select
                  className="rg-select rg-select--sm"
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value as SortKey);
                    updateParam("sort", e.target.value === "featured" ? "" : e.target.value);
                  }}
                >
                  {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
                    <option key={key} value={key}>
                      Sort: {SORT_LABELS[key]}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {hasAnyFilter && (
              <div className="rg-active-filters">
                {searchQuery && (
                  <button type="button" className="rg-active-filter" onClick={clearSearch}>
                    “{searchQuery}” <X aria-label="Remove" />
                  </button>
                )}
                {selectedCategory && (
                  <button type="button" className="rg-active-filter" onClick={() => chooseCategory("")}>
                    {selectedCategory} <X aria-label="Remove" />
                  </button>
                )}
                {inStockOnly && (
                  <button type="button" className="rg-active-filter" onClick={() => setInStockOnly(false)}>
                    In stock <X aria-label="Remove" />
                  </button>
                )}
                {lowStockOnly && (
                  <button type="button" className="rg-active-filter" onClick={() => setLowStockOnly(false)}>
                    Low stock <X aria-label="Remove" />
                  </button>
                )}
                {onOfferOnly && (
                  <button type="button" className="rg-active-filter" onClick={() => setOnOfferOnly(false)}>
                    On offer <X aria-label="Remove" />
                  </button>
                )}
              </div>
            )}

            {filteredProducts.length === 0 ? (
              <div className="rg-card rg-empty" style={{ maxWidth: "none" }}>
                <div className="rg-empty-icon"><SearchX /></div>
                <h2>No products found</h2>
                <p>No products found matching your criteria. Try a different search or clear the filters.</p>
                <div className="rg-empty-actions">
                  <button type="button" className="rg-btn rg-btn--primary" onClick={clearAll}>
                    Clear filters
                  </button>
                </div>
              </div>
            ) : (
              <ProductGrid products={filteredProducts} className="rg-grid rg-grid--3" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
