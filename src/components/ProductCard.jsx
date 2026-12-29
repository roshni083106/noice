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
  const fullStars = Math.round(product.rating || 5);

  return (
    <article className="ds-product-card">
      <div
        className="ds-product-stage"
        onClick={() => openProduct(product.id, activeColor.name)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openProduct(product.id, activeColor.name);
          }
        }}
        aria-label={`View ${product.name}`}
      >
        <img
          src={activeColor.image}
          alt={`${product.name} in ${activeColor.name}`}
          className="ds-product-img"
          loading="lazy"
        />

        {product.badge && (
          <span
            className={`ds-product-badge${
              product.badge === 'Sale' ? ' is-sale' : ''
            }`}
          >
            {product.badge}
          </span>
        )}

        <button
          type="button"
          className={`ds-wish-btn${saved ? ' saved' : ''}`}
          aria-label={
            saved
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          aria-pressed={saved}
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
        >
          <HeartIcon size={15} filled={saved} />
        </button>
      </div>

      <div className="ds-product-body">
        <div className="ds-product-top">
          <span className="ds-product-cat">{product.categoryLabel}</span>
          <div
            className="ds-product-stars tabular"
            aria-label={`Rated ${product.rating} out of 5`}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <span
                key={n}
                className={n <= fullStars ? 'ds-star-on' : 'ds-star-off'}
              >
                <StarIcon size={11} />
              </span>
            ))}
            <span className="ds-rating-num">{product.rating.toFixed(1)}</span>
          </div>
        </div>

        <button
          type="button"
          className="ds-product-title"
          onClick={() => openProduct(product.id, activeColor.name)}
        >
          {product.name}
        </button>

        <p className="ds-product-tagline">{product.tagline}</p>

        <div className="ds-product-meta-row">
          <div
            className="swatch-row"
            style={{ marginBottom: 0 }}
            role="group"
            aria-label={`Finishes for ${product.name}`}
          >
            {product.colors.map((c) => (
              <button
                key={c.name}
                type="button"
                className={`ds-swatch-sq${
                  c.name === activeColor.name ? ' selected' : ''
                }`}
                style={{ backgroundColor: c.hex }}
                title={c.name}
                aria-label={c.name}
                aria-pressed={c.name === activeColor.name}
                onClick={() => setSelectedColor(c.name)}
              />
            ))}
          </div>

          <div className="ds-product-price tabular">
            <span className="ds-price-now">{formatINR(product.price)}</span>
            {product.mrp > product.price && (
              <span className="ds-price-mrp">
                {formatINR(product.mrp)}
              </span>
            )}
          </div>
        </div>

        {discountPct > 0 && (
          <div className="ds-product-save tabular">SAVE {discountPct}%</div>
        )}
      </div>

      <div className="ds-product-actions">
        <button
          type="button"
          className="ds-card-btn-primary"
          onClick={() => addToBag(product, activeColor.name, 1, false)}
        >
          <span>Add to Bag</span>
          <span aria-hidden="true">›</span>
        </button>
        <button
          type="button"
          className="ds-card-btn-secondary"
          onClick={() => openProduct(product.id, activeColor.name)}
        >
          Discover
        </button>
      </div>
    </article>
  );
}
