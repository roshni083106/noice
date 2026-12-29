import React, { useState, useEffect, useMemo } from 'react';
import { useStore } from '../context/StoreContext.jsx';
import {
  formatINR,
  getDiscountPercent,
  COINS_EARN_RATE,
  COINS_REVIEW_REWARD,
  FREE_SHIPPING_THRESHOLD,
} from '../data/products.js';
import ProductCard from './ProductCard.jsx';
import {
  ArrowLeftIcon,
  CheckIcon,
  CoinIcon,
  HeartIcon,
  MinusIcon,
  PlusIcon,
  RefreshIcon,
  ShieldIcon,
  StarIcon,
  TrashIcon,
  TruckIcon,
} from './Icons.jsx';

export default function ProductPage() {
  const {
    activeProduct,
    activeProductColor,
    setActiveProductColor,
    setView,
    jumpToCatalog,
    addToBag,
    toggleWishlist,
    isWishlisted,
    startCheckout,
    reviews,
    addReview,
    deleteReview,
    currentUser,
    getRelatedProducts,
  } = useStore();

  const [qty, setQty] = useState(1);
  const [selectedImage, setSelectedImage] = useState('');

  // Review form state
  const [revRating, setRevRating] = useState(5);
  const [revAuthor, setRevAuthor] = useState(currentUser?.name || '');
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');
  const [revError, setRevError] = useState('');

  useEffect(() => {
    if (!activeProduct) return;
    setQty(1);
    const col =
      activeProduct.colors.find((c) => c.name === activeProductColor) ||
      activeProduct.colors[0];
    setSelectedImage(col.image);
    setRevRating(5);
    setRevTitle('');
    setRevComment('');
    setRevError('');
    setRevAuthor(currentUser?.name || '');
  }, [activeProduct?.id]);

  useEffect(() => {
    if (!activeProduct) return;
    const col =
      activeProduct.colors.find((c) => c.name === activeProductColor) ||
      activeProduct.colors[0];
    setSelectedImage(col.image);
  }, [activeProductColor]);

  const productReviews = useMemo(() => {
    if (!activeProduct) return [];
    return reviews.filter((r) => r.productId === activeProduct.id);
  }, [reviews, activeProduct]);

  const ratingBreakdown = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    productReviews.forEach((r) => {
      const k = Math.max(1, Math.min(5, Math.round(r.rating)));
      counts[k] += 1;
    });
    return counts;
  }, [productReviews]);

  const relatedProducts = useMemo(
    () => (activeProduct ? getRelatedProducts(activeProduct.id, 4) : []),
    [activeProduct, getRelatedProducts]
  );

  if (!activeProduct) {
    return (
      <section className="product-page">
        <div className="container">
          <div className="confirm-card">
            <h1>Product not found</h1>
            <p>Select any product from the catalog to view full details.</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => jumpToCatalog('all', false)}
            >
              Browse Catalog
            </button>
          </div>
        </div>
      </section>
    );
  }

  const currentColor =
    activeProduct.colors.find((c) => c.name === activeProductColor) ||
    activeProduct.colors[0];
  const saved = isWishlisted(activeProduct.id);
  const discountPct = getDiscountPercent(activeProduct.price, activeProduct.mrp);
  const coinsEarnedPreview = Math.floor(
    activeProduct.price * qty * COINS_EARN_RATE
  );

  const uniqueGallery = Array.from(
    new Set([
      currentColor.image,
      ...activeProduct.colors.map((c) => c.image),
      ...activeProduct.gallery,
    ])
  );

  const totalReviewCount = activeProduct.reviews + productReviews.length;
  const userAvg =
    productReviews.length > 0
      ? productReviews.reduce((s, r) => s + r.rating, 0) / productReviews.length
      : activeProduct.rating;
  const displayRating =
    productReviews.length > 0
      ? ((activeProduct.rating * 4 + userAvg * productReviews.length) /
          (4 + productReviews.length))
      : activeProduct.rating;

  const handleColorPick = (color) => {
    setActiveProductColor(color.name);
    setSelectedImage(color.image);
  };

  const handleBuyNow = () => {
    addToBag(activeProduct, currentColor.name, qty, false);
    startCheckout();
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!currentUser && revAuthor.trim().length < 2) {
      setRevError('Please enter your name.');
      return;
    }
    if (revTitle.trim().length < 3) {
      setRevError('Add a short review headline (at least 3 characters).');
      return;
    }
    if (revComment.trim().length < 10) {
      setRevError('Write at least 10 characters sharing your experience.');
      return;
    }
    setRevError('');
    addReview({
      productId: activeProduct.id,
      rating: revRating,
      title: revTitle,
      comment: revComment,
      author: currentUser?.name || revAuthor,
    });
    setRevTitle('');
    setRevComment('');
    setRevRating(5);
  };

  return (
    <article className="product-page">
      <div className="container">
        {/* Breadcrumb & Back */}
        <div className="pdp-topbar">
          <button
            type="button"
            className="checkout-back"
            style={{ marginBottom: 0 }}
            onClick={() => {
              setView('store');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <ArrowLeftIcon size={15} />
            Back to Store
          </button>

          <nav className="pdp-breadcrumb" aria-label="Breadcrumb">
            <button type="button" onClick={() => setView('store')}>
              Home
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => jumpToCatalog(activeProduct.category, false)}
            >
              {activeProduct.categoryLabel}
            </button>
            <span>/</span>
            <span className="current">{activeProduct.name}</span>
          </nav>
        </div>

        {/* 1. Primary Product Showcase */}
        <section className="pdp-showcase">
          <div className="pdp-media-col">
            <div className="pdp-main-img-wrap">
              <img
                src={selectedImage || currentColor.image}
                alt={`${activeProduct.name} in ${currentColor.name}`}
                className="pdp-main-img"
              />
              {activeProduct.badge && (
                <span
                  className={`product-badge ${
                    activeProduct.badge === 'Sale'
                      ? 'badge-sale'
                      : activeProduct.badge === 'Bestseller'
                      ? 'badge-neutral'
                      : 'badge-outline'
                  }`}
                >
                  {activeProduct.badge}
                </span>
              )}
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

          <div className="pdp-info-col">
            <div className="pdp-cat-label">{activeProduct.categoryLabel}</div>
            <h1 className="pdp-title">{activeProduct.name}</h1>
            <p className="pdp-tagline">{activeProduct.tagline}</p>

            <div className="detail-rating-row tabular">
              <a href="#product-reviews" className="product-rating pdp-rating-link">
                <StarIcon size={14} />
                <strong style={{ color: '#111111', marginRight: 2 }}>
                  {displayRating.toFixed(1)}
                </strong>
                ({totalReviewCount.toLocaleString('en-IN')} reviews)
              </a>
              <span className="stock-pill">
                <CheckIcon size={12} />
                In stock &amp; ready to ship
              </span>
            </div>

            <div className="detail-price-box tabular">
              <div className="detail-price-line">
                <span className="pdp-price">{formatINR(activeProduct.price)}</span>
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
                Inclusive of all taxes · Free standard delivery above{' '}
                {formatINR(FREE_SHIPPING_THRESHOLD)}
              </p>
              <div className="pdp-coin-strip">
                <CoinIcon size={15} />
                <span>
                  Earn <strong>+{coinsEarnedPreview} Sound Coins</strong> (
                  {formatINR(coinsEarnedPreview)} off your next order)
                </span>
              </div>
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
                onClick={() =>
                  addToBag(activeProduct, currentColor.name, qty, true)
                }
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
                style={
                  saved
                    ? { color: '#b91c1c', borderColor: '#b91c1c' }
                    : undefined
                }
                onClick={() => toggleWishlist(activeProduct.id)}
              >
                <HeartIcon size={16} filled={saved} />
                {saved ? 'Saved' : 'Wishlist'}
              </button>
            </div>

            <div className="pdp-trust-row">
              <div className="pdp-trust-item">
                <TruckIcon size={17} />
                <div>
                  <strong>Fast Dispatch</strong>
                  <span>Ships within 24 hours</span>
                </div>
              </div>
              <div className="pdp-trust-item">
                <RefreshIcon size={17} />
                <div>
                  <strong>7-Day Replacement</strong>
                  <span>Easy doorstep pickup</span>
                </div>
              </div>
              <div className="pdp-trust-item">
                <ShieldIcon size={17} />
                <div>
                  <strong>1-Year Warranty</strong>
                  <span>Official Deep Sound coverage</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Product Details Section */}
        <section id="product-details" className="pdp-section">
          <div className="pdp-section-head">
            <div>
              <span className="pdp-eyebrow">Product Details</span>
              <h2>Specifications &amp; What&apos;s Included</h2>
            </div>
          </div>

          <div className="pdp-details-grid">
            <div className="pdp-detail-card">
              <h3>Overview &amp; Key Highlights</h3>
              <p className="pdp-overview-text">{activeProduct.description}</p>
              <ul className="highlight-list">
                {activeProduct.highlights.map((item) => (
                  <li key={item}>
                    <CheckIcon size={14} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <h3 style={{ marginTop: 28 }}>What&apos;s in the Box</h3>
              <div className="box-list">
                {activeProduct.inBox.map((item) => (
                  <span key={item} className="box-chip">
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="pdp-detail-card">
              <h3>Technical Specifications</h3>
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
            </div>
          </div>
        </section>

        {/* 3. Customer Reviews Section */}
        <section id="product-reviews" className="pdp-section">
          <div className="pdp-section-head">
            <div>
              <span className="pdp-eyebrow">Customer Reviews</span>
              <h2>Ratings &amp; Verified Feedback</h2>
            </div>
            <div className="pdp-coin-badge">
              <CoinIcon size={14} />
              Earn +{COINS_REVIEW_REWARD} Sound Coins when signed in
            </div>
          </div>

          <div className="reviews-layout">
            <div className="reviews-left">
              <div className="rating-summary-card">
                <div className="rating-big tabular">
                  {displayRating.toFixed(1)}
                </div>
                <div className="rating-stars-row">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <span
                      key={s}
                      className={s <= Math.round(displayRating) ? 'star-on' : 'star-off'}
                    >
                      <StarIcon size={15} />
                    </span>
                  ))}
                </div>
                <p className="rating-total tabular">
                  Based on {totalReviewCount.toLocaleString('en-IN')} reviews
                </p>

                <div className="rating-bars">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = ratingBreakdown[star];
                    const pct =
                      productReviews.length > 0
                        ? Math.round((count / productReviews.length) * 100)
                        : star === 5
                        ? 72
                        : star === 4
                        ? 20
                        : star === 3
                        ? 6
                        : 2;
                    return (
                      <div key={star} className="rating-bar-row tabular">
                        <span>{star}★</span>
                        <div className="rating-bar-track">
                          <div
                            className="rating-bar-fill"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="rating-bar-pct">{pct}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <form className="review-form-card" onSubmit={handleReviewSubmit}>
                <h3>Write a Review</h3>
                {revError && (
                  <div className="auth-alert auth-alert-error">{revError}</div>
                )}

                <div className="field">
                  <label>Your Rating</label>
                  <div className="star-picker" role="group" aria-label="Select rating">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        className={`star-pick-btn${s <= revRating ? ' active' : ''}`}
                        onClick={() => setRevRating(s)}
                        aria-label={`${s} star${s > 1 ? 's' : ''}`}
                      >
                        <StarIcon size={18} />
                      </button>
                    ))}
                    <span className="star-pick-label tabular">
                      {revRating} / 5
                    </span>
                  </div>
                </div>

                {!currentUser && (
                  <div className="field">
                    <label htmlFor="rev-author">Your Name</label>
                    <input
                      id="rev-author"
                      type="text"
                      placeholder="e.g. Rohan Verma"
                      value={revAuthor}
                      onChange={(e) => setRevAuthor(e.target.value)}
                    />
                  </div>
                )}

                <div className="field">
                  <label htmlFor="rev-title">Headline</label>
                  <input
                    id="rev-title"
                    type="text"
                    placeholder="Sum up your experience"
                    value={revTitle}
                    onChange={(e) => setRevTitle(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label htmlFor="rev-comment">Review</label>
                  <textarea
                    id="rev-comment"
                    rows={4}
                    placeholder="Share what you liked about sound, comfort, battery life..."
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                  />
                </div>

                <button type="submit" className="btn btn-primary btn-block">
                  Submit Review
                </button>
              </form>
            </div>

            <div className="reviews-list-col">
              {productReviews.length === 0 ? (
                <div className="portal-empty">
                  <p>
                    No written reviews yet for {activeProduct.name}. Be the
                    first to share feedback!
                  </p>
                </div>
              ) : (
                <div className="review-cards">
                  {productReviews.map((rev) => {
                    const canDelete =
                      currentUser &&
                      (currentUser.role === 'admin' ||
                        currentUser.id === rev.userId);
                    return (
                      <article key={rev.id} className="review-card">
                        <div className="review-card-top">
                          <div>
                            <div className="review-stars">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <span
                                  key={s}
                                  className={s <= rev.rating ? 'star-on' : 'star-off'}
                                >
                                  <StarIcon size={13} />
                                </span>
                              ))}
                              <strong className="review-card-title">
                                {rev.title}
                              </strong>
                            </div>
                            <div className="review-meta">
                              <span>{rev.author}</span>
                              {rev.verified && (
                                <span className="verified-tag">
                                  <CheckIcon size={11} />
                                  Verified Buyer
                                </span>
                              )}
                              <span>{rev.date}</span>
                            </div>
                          </div>
                          {canDelete && (
                            <button
                              type="button"
                              className="icon-btn"
                              aria-label="Delete review"
                              onClick={() => deleteReview(rev.id)}
                            >
                              <TrashIcon size={15} />
                            </button>
                          )}
                        </div>
                        <p className="review-comment">{rev.comment}</p>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 4. Related & Similar Products */}
        <section className="pdp-section" aria-label="Related products">
          <div className="pdp-section-head">
            <div>
              <span className="pdp-eyebrow">Recommended for You</span>
              <h2>Related &amp; Similar Products</h2>
            </div>
            <button
              type="button"
              className="text-link"
              onClick={() => jumpToCatalog(activeProduct.category, false)}
            >
              View all {activeProduct.categoryLabel}
            </button>
          </div>

          <div className="product-grid">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      </div>
    </article>
  );
}
