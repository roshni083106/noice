import React from 'react';
import { useStore } from '../context/StoreContext.jsx';

export default function Hero() {
  const { jumpToCatalog, openProduct, siteTheme, openOffers } = useStore();
  const isXmas = siteTheme === 'christmas';

  return (
    <section className={`hero${isXmas ? ' hero-christmas' : ''}`} aria-label="Featured collection">
      {isXmas && (
        <div className="snow-layer" aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => (
            <span key={i} className={`snowflake sf-${i + 1}`} />
          ))}
        </div>
      )}
      <div className="container hero-grid">
        <div className="hero-copy">
          <span className={`eyebrow${isXmas ? ' eyebrow-xmas' : ''}`}>
            {isXmas
              ? 'Christmas Offer · Extra 15% Off with XMAS15'
              : 'Noise Collection 2026'}
          </span>
          <h1 className="hero-title">
            {isXmas
              ? 'Holiday sound & gifting wearables.'
              : 'Precision audio and everyday wearables.'}
          </h1>
          <p className="hero-subtitle">
            {isXmas
              ? 'Celebrate the season with flat holiday savings across smart watches, earbuds, headphones, speakers, and fitness trackers. Use code XMAS15 on orders above ₹1,500.'
              : 'Clean industrial hardware engineered for clarity, comfort, and dependable battery life across smart watches, earbuds, headphones, speakers, and fitness trackers.'}
          </p>

          <div className="hero-cta-row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => jumpToCatalog('all', true)}
            >
              {isXmas ? 'Shop Christmas Sale' : 'Shop the Sale'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => (isXmas ? openOffers() : openProduct('colorfit-pro-5-max'))}
            >
              {isXmas ? 'View Offers & Coins' : 'Explore Pro 5 Max'}
            </button>
          </div>

          <div className="hero-meta">
            <div className="hero-stat">
              <strong className="tabular">Up to 55%</strong>
              <span>Seasonal savings</span>
            </div>
            <div className="hero-stat">
              <strong className="tabular">1 Year</strong>
              <span>Official warranty</span>
            </div>
            <div className="hero-stat">
              <strong className="tabular">Free Delivery</strong>
              <span>Orders above ₹1,999</span>
            </div>
          </div>
        </div>

        <div className="hero-media">
          <img
            src="./images/hero-showcase.jpg"
            alt="Noise ColorFit Pro 5 Max smartwatch and Buds Air Studio wireless earbuds in matte charcoal"
            className="hero-img"
          />
        </div>
      </div>
    </section>
  );
}
