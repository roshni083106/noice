import React from 'react';
import { useStore } from '../context/StoreContext.jsx';

export default function SaleBanner() {
  const { jumpToCatalog, openProduct } = useStore();

  return (
    <section className="sale-banner" aria-label="Audio sale highlight">
      <div className="container sale-banner-grid">
        <div className="sale-banner-copy">
          <span className="sale-tag">Year-End Sale</span>
          <h2 className="sale-banner-title">
            Studio headphones and 360° speakers, up to 45% off.
          </h2>
          <p className="sale-banner-text">
            Upgrade your desk and travel setup with matte-finished wireless
            acoustics. Apply code <strong>NOISE10</strong> at checkout for an
            additional 10% savings.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => jumpToCatalog('headphones', false)}
            >
              Shop Audio
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => openProduct('sound-cylinder-20w')}
            >
              View Sound Cylinder
            </button>
          </div>
        </div>

        <div className="sale-banner-media">
          <img
            src="./images/editorial-audio.jpg"
            alt="Deep Sound Two Studio Wireless headphones beside Sound Cylinder 20W Bluetooth speaker"
            className="sale-banner-img"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}
