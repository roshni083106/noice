import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext.jsx';
import { formatINR, getDiscountPercent } from '../data/products.js';
import {
  CloseIcon,
  HeartIcon,
  PlusIcon,
  MinusIcon,
  CheckIcon,
  StarIcon,
} from './Icons.jsx';

export default function ProductModal() {
  const {
    activeProduct,
    activeProductColor,
    setActiveProductColor,
    closeProduct,
    addToBag,
    toggleWishlist,
    isWishlisted,
    startCheckout,
  } = useStore();

  const [qty, setQty] = useState(1);
  const [selectedImage, setSelectedImage] = useState('');

  useEffect(() => {
    if (!activeProduct) return;
    setQty(1);
    const col =
      activeProduct.colors.find((c) => c.name === activeProductColor) ||
      activeProduct.colors[0];
    setSelectedImage(col.image);
  }, [activeProduct, activeProductColor]);

  useEffect(() => {
    if (!activeProduct) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeProduct();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [activeProduct, closeProduct]);

  if (!activeProduct) return null;

  const currentColor =
    activeProduct.colors.find((c) => c.name === activeProductColor) ||
    activeProduct.colors[0];
  const saved = isWishlisted(activeProduct.id);
  const discountPct = getDiscountPercent(activeProduct.price, activeProduct.mrp);

  const uniqueGallery = Array.from(
    new Set([
      currentColor.image,
      ...activeProduct.colors.map((c) => c.image),
      ...activeProduct.gallery,
    ])
  );

  const handleColorPick = (color) => {
    setActiveProductColor(color.name);
    setSelectedImage(color.image);
  };

  const handleBuyNow = () => {
    addToBag(activeProduct, currentColor.name, qty, false);
    startCheckout();
  };

  return (
    <div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={closeProduct}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close"
          onClick={closeProduct}
          aria-label="Close product details"
        >
          <CloseIcon size={18} />
        </button>

        <div className="detail-grid">
          <div className="detail-media-col">
            <div className="detail-main-img-wrap">
              <img
                src={selectedImage || currentColor.image}
                alt={`${activeProduct.name} in ${currentColor.name}`}
                className="detail-main-img"
              />
            </div>

            <div className="detail-thumbs" aria-label="Product images">
              {uniqueGallery.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  className={`thumb-btn${
                    (selectedImage || currentColor.image) === imgUrl ? ' active' : ''
                  }`}
                  onClick={() => setSelectedImage(imgUrl)}
                  aria-label={`View image ${idx + 1}`}
                >
                  <img src={imgUrl} alt="" />
                </button>
              ))}
            </div>
          </div>

          <div className="detail-info-col">
            <div className="detail-breadcrumb">
              <span>Noise</span>
              <span>/</span>
              <span>{activeProduct.categoryLabel}</span>
            </div>

            <h2 id="product-modal-title" className="detail-title">
              {activeProduct.name}
            </h2>

            <div className="detail-rating-row tabular">
              <span className="product-rating">
                <StarIcon size={13} />
                <strong style={{ color: '#111111', marginRight: 2 }}>
                  {activeProduct.rating.toFixed(1)}
                </strong>
                ({activeProduct.reviews.toLocaleString('en-IN')} reviews)
              </span>
              <span className="stock-pill">
                <CheckIcon size={12} />
                In stock
              </span>
            </div>

            <div className="detail-price-box tabular">
              <div className="detail-price-line">
                <span className="detail-price">
                  {formatINR(activeProduct.price)}
                </span>
                {activeProduct.mrp > activeProduct.price && (
                  <>
                    <span className="detail-mrp">
                      {formatINR(activeProduct.mrp)}
                    </span>
                    <span className="detail-save">Save {discountPct}%</span>
                  </>
                )}
              </div>
              <p className="detail-tax-note">
                Inclusive of all taxes · Free delivery above ₹1,999
              </p>
            </div>

            <p className="detail-description">{activeProduct.description}</p>

            <div className="option-label">
              Color <span>{currentColor.name}</span>
            </div>
            <div className="detail-swatches" role="group" aria-label="Choose color">
              {activeProduct.colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  className={`swatch-chip${
                    c.name === currentColor.name ? ' selected' : ''
                  }`}
                  onClick={() => handleColorPick(c)}
                  aria-pressed={c.name === currentColor.name}
                >
                  <span
                    className="swatch-circle"
                    style={{ backgroundColor: c.hex }}
                  />
                  {c.name}
                </button>
              ))}
            </div>

            <div className="detail-buy-row">
              <div className="qty-stepper" aria-label="Quantity">
                <button
                  type="button"
                  className="qty-btn"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  <MinusIcon />
                </button>
                <span className="qty-val tabular">{qty}</span>
                <button
                  type="button"
                  className="qty-btn"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => Math.min(10, q + 1))}
                >
                  <PlusIcon />
                </button>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={() => addToBag(activeProduct, currentColor.name, qty, true)}
              >
                Add to Bag · {formatINR(activeProduct.price * qty)}
              </button>
            </div>

            <div className="detail-secondary-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleBuyNow}
              >
                Buy Now
              </button>
              <button
                type="button"
                className={`btn btn-secondary${saved ? ' saved' : ''}`}
                style={saved ? { color: '#b91c1c', borderColor: '#b91c1c' } : undefined}
                onClick={() => toggleWishlist(activeProduct.id)}
              >
                <HeartIcon size={16} filled={saved} />
                {saved ? 'Saved' : 'Wishlist'}
              </button>
            </div>

            <h3 className="detail-subhead">Key Highlights</h3>
            <ul className="highlight-list">
              {activeProduct.highlights.map((item) => (
                <li key={item}>
                  <CheckIcon size={14} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <h3 className="detail-subhead">Specifications</h3>
            <table className="spec-table">
              <tbody>
                {Object.entries(activeProduct.specs).map(([k, v]) => (
                  <tr key={k}>
                    <th>{k.replace(/([A-Z])/g, ' $1').trim()}</th>
                    <td>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h3 className="detail-subhead">In the Box</h3>
            <div className="box-list">
              {activeProduct.inBox.map((item) => (
                <span key={item} className="box-chip">
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
