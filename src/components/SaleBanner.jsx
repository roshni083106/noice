import React from 'react';
import { useStore } from '../context/StoreContext.jsx';

export default function SaleBanner() {
  const { jumpToCatalog, openOffers } = useStore();

  return (
    <section className="ds-section" aria-label="Seasonal sale spotlight">
      <div className="container">
        <div className="ds-editorial-banner">
          <div className="ds-banner-media">
            <img
              src="./images/editorial-audio.jpg"
              alt="Deep Sound audio collection"
              loading="lazy"
            />
          </div>

          <div className="ds-banner-copy">
            <span className="ds-section-eyebrow">LIMITED ARCHIVE · XMAS15</span>
            <h2 className="ds-banner-title">Signature Sale</h2>
            <div className="ds-banner-sub">UP TO 55% OFF SELECT HARDWARE</div>
            <p className="ds-banner-desc">
              Save on flagship headphones, ANC earbuds, portable speakers, and
              everyday wearables. Redeem Sound Coins or apply code{' '}
              <strong>XMAS15</strong> for an additional 15% off orders above
              ₹1,500.
            </p>
            <button
              type="button"
              className="ds-text-link"
              onClick={openOffers}
            >
              View Wallet &amp; Coupons ›
            </button>
          </div>

          <button
            type="button"
            className="ds-discover-btn"
            onClick={() => jumpToCatalog('all', true)}
          >
            <span>SHOP THE SALE</span>
            <span className="ds-discover-arrow" aria-hidden="true">›</span>
          </button>
        </div>
      </div>
    </section>
  );
}
