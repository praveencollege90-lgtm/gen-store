import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, SearchX, SlidersHorizontal, X } from "lucide-react";
import { useCatalogue } from "../context/CatalogueContext";
import { useLoad } from "../hooks/useLoad";
import { fetchProducts } from "../lib/api";
import { LoadedGrid } from "./store/ProductGrid";

const SORT_LABELS = {
  featured: "Featured",
  bestselling: "Best sellers",
  rating: "Top rated",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  name: "Name: A to Z",
  discount: "Biggest discount",
};
type SortKey = keyof typeof SORT_LABELS;

const PAGE_SIZE = 12;

// Every filter lives in the URL, so a filtered list can be refreshed, shared
// and reached again with the Back button.
export function ProductListingPage() {
  const { categories } = useCatalogue();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);

  const searchQuery = searchParams.get("search") || "";
  const selectedCategory = searchParams.get("category") || "";
  const inStockOnly = searchParams.get("in_stock") === "1";
  const lowStockOnly = searchParams.get("low_stock") === "1";
  const onOfferOnly = searchParams.get("on_offer") === "1";
  const sortParam = searchParams.get("sort") || "";
  const sort: SortKey = sortParam in SORT_LABELS ? (sortParam as SortKey) : "featured";
  const page = Math.max(1, Math.floor(Number(searchParams.get("page"))) || 1);

  // Changing a filter starts again from page 1.
  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setSearchParams(next, { replace: key !== "page" });
  };
  const toggle = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    updateParam(key, e.target.checked ? "1" : "");
  const chooseCategory = (category: string) => {
    updateParam("category", category);
    setShowFilters(false);
  };
  const clearAll = () => setSearchParams({}, { replace: true });
  const goToPage = (n: number) => {
    updateParam("page", n > 1 ? String(n) : "");
    window.scrollTo({ top: 0 });
  };

  const result = useLoad(
    () =>
      fetchProducts({
        search: searchQuery,
        category: selectedCategory,
        in_stock: inStockOnly,
        low_stock: lowStockOnly,
        on_offer: onOfferOnly,
        sort,
        page,
        limit: PAGE_SIZE,
      }),
    [searchParams.toString()]
  );
  const total = result.data?.total ?? 0;
  const pages = result.data?.pages ?? 1;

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
          {categories.map(({ name: category, count }) => (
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
                  All Products <small>{categories.reduce((n, c) => n + c.count, 0)}</small>
                </button>
                {categories.map(({ name: category, count }) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => chooseCategory(category)}
                    className={`rg-filter-opt ${selectedCategory === category ? "is-active" : ""}`}
                  >
                    {category} <small>{count}</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="rg-filter-group">
              <h2 className="rg-filter-title">Availability</h2>
              <div style={{ display: "grid", gap: 12 }}>
                <label className="rg-check">
                  <input type="checkbox" checked={inStockOnly} onChange={toggle("in_stock")} />
                  In Stock Only
                </label>
                <label className="rg-check">
                  <input type="checkbox" checked={lowStockOnly} onChange={toggle("low_stock")} />
                  Low Stock
                </label>
                <label className="rg-check">
                  <input type="checkbox" checked={onOfferOnly} onChange={toggle("on_offer")} />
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
                  <strong style={{ color: "var(--rg-ink)" }}>{result.data ? total : "…"}</strong> product
                  {total !== 1 ? "s" : ""} found
                </p>
              </div>
              <label>
                <span className="rg-sr-only">Sort products</span>
                <select
                  className="rg-select rg-select--sm"
                  value={sort}
                  onChange={(e) => {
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
                  <button type="button" className="rg-active-filter" onClick={() => updateParam("search", "")}>
                    “{searchQuery}” <X aria-label="Remove" />
                  </button>
                )}
                {selectedCategory && (
                  <button type="button" className="rg-active-filter" onClick={() => chooseCategory("")}>
                    {selectedCategory} <X aria-label="Remove" />
                  </button>
                )}
                {inStockOnly && (
                  <button type="button" className="rg-active-filter" onClick={() => updateParam("in_stock", "")}>
                    In stock <X aria-label="Remove" />
                  </button>
                )}
                {lowStockOnly && (
                  <button type="button" className="rg-active-filter" onClick={() => updateParam("low_stock", "")}>
                    Low stock <X aria-label="Remove" />
                  </button>
                )}
                {onOfferOnly && (
                  <button type="button" className="rg-active-filter" onClick={() => updateParam("on_offer", "")}>
                    On offer <X aria-label="Remove" />
                  </button>
                )}
              </div>
            )}

            {result.data && result.data.products.length === 0 ? (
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
              <>
                <LoadedGrid result={result} placeholders={6} className="rg-grid rg-grid--3" />
                {pages > 1 && (
                  <nav className="rg-pager" aria-label="Pages">
                    <button type="button" className="rg-btn rg-btn--outline rg-btn--sm" disabled={page <= 1} onClick={() => goToPage(page - 1)}>
                      <ChevronLeft /> Previous
                    </button>
                    <span aria-live="polite">Page {page} of {pages}</span>
                    <button type="button" className="rg-btn rg-btn--outline rg-btn--sm" disabled={page >= pages} onClick={() => goToPage(page + 1)}>
                      Next <ChevronRight />
                    </button>
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
