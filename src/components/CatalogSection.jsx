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
    ? 'Sale Spotlight'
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
    <section id="catalog" className="section section-alt" aria-label="Product catalog">
      <div className="container">
        <div className="section-head">
          <div>
            <h2 className="section-title">{heading}</h2>
            <p className="section-desc">
              {saleOnly
                ? 'Limited-time markdowns on bestselling wearables and audio.'
                : 'Select a finish directly on any card or open details for full specifications.'}
            </p>
          </div>
        </div>

        <div className="toolbar">
          <div className="filter-pills" role="group" aria-label="Filter products">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`pill${
                  !saleOnly && selectedCategory === cat.id ? ' active' : ''
                }`}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setSaleOnly(false);
                }}
              >
                {cat.label === 'All Products' ? 'All' : cat.label}
              </button>
            ))}
            <button
              type="button"
              className={`pill pill-sale${saleOnly ? ' active' : ''}`}
              onClick={() => setSaleOnly((v) => !v)}
            >
              On Sale
            </button>
          </div>

          <div className="toolbar-right">
            <span className="results-label tabular">
              {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'product' : 'products'}
            </span>
            <select
              className="sort-select"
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
          <div className="product-grid">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
