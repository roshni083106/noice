import React, { useEffect } from 'react';
import { useStore } from '../context/StoreContext.jsx';
import { formatINR } from '../data/products.js';
import { CloseIcon, HeartIcon } from './Icons.jsx';

export default function WishlistDrawer() {
  const {
    products,
    wishlist,
    wishlistOpen,
    setWishlistOpen,
    toggleWishlist,
    addToBag,
    openProduct,
  } = useStore();

  useEffect(() => {
    if (!wishlistOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setWishlistOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [wishlistOpen, setWishlistOpen]);

  if (!wishlistOpen) return null;

  const savedProducts = wishlist
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean);

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Wishlist"
      onClick={() => setWishlistOpen(false)}
    >
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <h2 className="drawer-title tabular">
            Wishlist ({savedProducts.length})
          </h2>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close wishlist"
            onClick={() => setWishlistOpen(false)}
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="drawer-body">
          {savedProducts.length === 0 ? (
            <div className="empty-state" style={{ border: 'none', background: 'transparent' }}>
              <HeartIcon size={28} />
              <h3>No saved items yet</h3>
              <p>
                Tap the heart icon on any product to save it here for quick
                comparison later.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setWishlistOpen(false)}
              >
                Browse Products
              </button>
            </div>
          ) : (
            savedProducts.map((product) => {
              const color = product.colors[0];
              return (
                <div key={product.id} className="drawer-item">
                  <div className="drawer-thumb">
                    <img src={color.image} alt={product.name} />
                  </div>

                  <div>
                    <div className="drawer-item-top">
                      <button
                        type="button"
                        className="drawer-item-title"
                        onClick={() => {
                          setWishlistOpen(false);
                          openProduct(product.id, color.name);
                        }}
                      >
                        {product.name}
                      </button>
                      <button
                        type="button"
                        className="drawer-remove"
                        onClick={() => toggleWishlist(product.id)}
                      >
                        Remove
                      </button>
                    </div>

                    <div className="drawer-item-sub">
                      {product.categoryLabel} · {color.name}
                    </div>

                    <div className="drawer-item-bottom">
                      <span className="drawer-item-price tabular">
                        {formatINR(product.price)}
                      </span>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        style={{ height: 32 }}
                        onClick={() => {
                          addToBag(product, color.name, 1, false);
                          toggleWishlist(product.id);
                        }}
                      >
                        Move to Bag
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
