import React from 'react';
import { useStore } from '../context/StoreContext.jsx';

export default function CategoryGrid() {
  const { categories, selectedCategory, saleOnly, jumpToCatalog, products } = useStore();
  const displayCats = categories.filter((c) => c.id !== 'all');

  return (
    <section className="section section-tight" aria-label="Shop by category">
      <div className="container">
        <div className="section-head">
          <div>
            <h2 className="section-title">Shop by category</h2>
            <p className="section-desc">
              Explore essentials across wearables and personal audio.
            </p>
          </div>
          <button
            type="button"
            className="text-link"
            onClick={() => jumpToCatalog('all', false)}
          >
            View all products
          </button>
        </div>

        <div className="category-grid">
          {displayCats.map((cat) => {
            const count = products.filter((p) => p.category === cat.id).length;
            const isActive = !saleOnly && selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                className={`category-card${isActive ? ' active' : ''}`}
                onClick={() => jumpToCatalog(cat.id, false)}
              >
                <div className="category-img-wrap">
                  <img
                    src={cat.image}
                    alt={cat.label}
                    className="category-img"
                    loading="lazy"
                  />
                </div>
                <div className="category-body">
                  <span className="category-name">{cat.label}</span>
                  <span className="category-count tabular">
                    {count} {count === 1 ? 'item' : 'items'}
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
