import React from 'react';
import { useStore } from '../context/StoreContext.jsx';
import ProductCard from './ProductCard.jsx';

export default function CatalogSection() {
  const {
    categories,
    filteredProducts,
    selectedCategory,
    setSelectedCategory,
    saleOnly,
    setSaleOnly,
    sortBy,
    setSortBy,
    searchQuery,
    setSearchQuery,
  } = useStore();

  const currentCat = categories.find((c) => c.id === selectedCategory);
  const heading = saleOnly
    ? 'Sale Archive'
    : selectedCategory === 'all'
    ? 'All Products'
    : currentCat?.label || 'Catalog';

  const resetFilters = () => {
    setSelectedCategory('all');
    setSaleOnly(false);
    setSearchQuery('');
    setSortBy('featured');
  };

  return (
    <section
      id="catalog"
      className="ds-section ds-section-catalog"
      aria-label="Product catalog"
    >
      <div className="container">
        <div className="ds-section-head">
          <div>
            <span className="ds-section-eyebrow">DEEP SOUND CATALOG</span>
            <h2 className="ds-section-title">{heading}</h2>
          </div>
          <span className="ds-catalog-count tabular">
            {String(filteredProducts.length).padStart(2, '0')} ITEMS
          </span>
        </div>

        <div className="ds-catalog-toolbar">
          <div className="ds-filter-tabs" role="tablist" aria-label="Filter products">
            {categories.map((cat) => {
              const active = !saleOnly && selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`ds-filter-tab${active ? ' active' : ''}`}
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setSaleOnly(false);
                  }}
                >
                  {cat.label === 'All Products' ? 'All' : cat.label}
                </button>
              );
            })}
            <button
              type="button"
              role="tab"
              aria-selected={saleOnly}
              className={`ds-filter-tab is-sale${saleOnly ? ' active' : ''}`}
              onClick={() => setSaleOnly((v) => !v)}
            >
              On Sale
            </button>
          </div>

          <select
            className="ds-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>

        {searchQuery.trim() && (
          <div className="active-search-note">
            <span>
              Showing results for <strong>“{searchQuery.trim()}”</strong>
            </span>
            <button type="button" onClick={() => setSearchQuery('')}>
              Clear search
            </button>
          </div>
        )}

        {filteredProducts.length === 0 ? (
          <div className="empty-state">
            <h3>No products match your selection</h3>
            <p>
              Try clearing your search or switching to another category filter.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={resetFilters}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="ds-product-grid">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
