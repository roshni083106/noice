import React from 'react';
import { useStore } from '../context/StoreContext.jsx';

export default function CategoryGrid() {
  const { categories, selectedCategory, saleOnly, jumpToCatalog, products } =
    useStore();
  const displayCats = categories.filter((c) => c.id !== 'all');

  return (
    <section className="ds-section" aria-label="Shop by category">
      <div className="container">
        <div className="ds-section-head">
          <div>
            <span className="ds-section-eyebrow">COLLECTIONS</span>
            <h2 className="ds-section-title">Shop by Category</h2>
          </div>
          <button
            type="button"
            className="ds-text-link"
            onClick={() => jumpToCatalog('all', false)}
          >
            View All Products ›
          </button>
        </div>

        <div className="ds-category-grid">
          {displayCats.map((cat, idx) => {
            const count = products.filter((p) => p.category === cat.id).length;
            const isActive = !saleOnly && selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                className={`ds-category-card${isActive ? ' active' : ''}`}
                onClick={() => jumpToCatalog(cat.id, false)}
              >
                <div className="ds-category-stage">
                  <span className="ds-cat-index tabular">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <img
                    src={cat.image}
                    alt={cat.label}
                    className="ds-category-img"
                    loading="lazy"
                  />
                </div>
                <div className="ds-category-body">
                  <span className="ds-category-name">{cat.label}</span>
                  <span className="ds-category-count tabular">
                    {count} {count === 1 ? 'model' : 'models'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
