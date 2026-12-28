import React, { useState } from 'react';
import { useStore } from '../context/StoreContext.jsx';
import { formatINR, getDiscountPercent } from '../data/products.js';
import { HeartIcon, StarIcon } from './Icons.jsx';

export default function ProductCard({ product }) {
  const { openProduct, addToBag, toggleWishlist, isWishlisted } = useStore();
  const [selectedColor, setSelectedColor] = useState(product.defaultColor);

  const activeColor =
    product.colors.find((c) => c.name === selectedColor) || product.colors[0];
  const discountPct = getDiscountPercent(product.price, product.mrp);
  const saved = isWishlisted(product.id);

  const badgeClass =
    product.badge === 'Sale'
      ? 'badge-sale'
      : product.badge === 'Bestseller'
      ? 'badge-neutral'
      : 'badge-outline';

  return (
    <article className="product-card">
      <div
        className="product-media"
        onClick={() => openProduct(product.id, activeColor.name)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openProduct(product.id, activeColor.name);
          }
        }}
        aria-label={`View details for ${product.name}`}
      >
        <img
          src={activeColor.image}
          alt={`${product.name} in ${activeColor.name}`}
          className="product-img"
          loading="lazy"
        />

        {product.badge && (
          <span className={`product-badge ${badgeClass}`}>{product.badge}</span>
        )}

        <button
          type="button"
          className={`wishlist-btn${saved ? ' saved' : ''}`}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={saved}
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
        >
          <HeartIcon size={16} filled={saved} />
        </button>
      </div>

      <div className="product-body">
        <div className="product-meta-row">
          <span className="product-cat">{product.categoryLabel}</span>
          <span className="product-rating tabular">
            <StarIcon size={12} />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <button
          type="button"
          className="product-title"
          onClick={() => openProduct(product.id, activeColor.name)}
        >
          {product.name}
        </button>

        <p className="product-tagline">{product.tagline}</p>

        <div className="swatch-row" role="group" aria-label={`Colors for ${product.name}`}>
          {product.colors.map((c) => (
            <button
              key={c.name}
              type="button"
              className={`swatch-dot${c.name === activeColor.name ? ' selected' : ''}`}
              style={{ backgroundColor: c.hex }}
              title={c.name}
              aria-label={c.name}
              aria-pressed={c.name === activeColor.name}
              onClick={() => setSelectedColor(c.name)}
            />
          ))}
        </div>

        <div className="product-price-row tabular">
          <span className="price-current">{formatINR(product.price)}</span>
          {product.mrp > product.price && (
            <>
              <span className="price-mrp">{formatINR(product.mrp)}</span>
              <span className="price-off">{discountPct}% off</span>
            </>
          )}
        </div>

        <div className="product-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => addToBag(product, activeColor.name, 1, false)}
          >
            Add to Bag
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => openProduct(product.id, activeColor.name)}
          >
            Details
          </button>
        </div>
      </div>
    </article>
  );
}
