import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext.jsx';
import { StarIcon } from './Icons.jsx';

const FALLBACK_SLIDES = [
  {
    id: 'studio-pro-over-ear',
    title: 'Studio Pro',
    subtitle: 'OVER-EAR ANC LEGACY',
    description:
      'Deep Sound crafts reference-grade acoustics for discerning listeners. Refined brushed-metal geometry meets all-day studio comfort.',
    rating: 4.9,
    image: './images/headphones-silver.jpg',
    thumb: './images/headphones-silver.jpg',
  },
  {
    id: 'three-anc-over-ear',
    title: 'Aura Sand',
    subtitle: 'HYBRID ANC WIRELESS',
    description:
      'Sculpted matte acoustic chambers with balanced low-end punch and adaptive cancellation engineered for quiet travel and focused work.',
    rating: 4.8,
    image: './images/headphones-sand.jpg',
    thumb: './images/headphones-sand.jpg',
  },
  {
    id: 'quiet-air-wireless',
    title: 'Quiet Air',
    subtitle: 'FOLDABLE COMMUTER',
    description:
      'Featherlight wireless freedom tuned for crisp vocal detail and 50 hours of dependable endurance wherever your day takes you.',
    rating: 4.7,
    image: './images/headphones-slate.jpg',
    thumb: './images/headphones-slate.jpg',
  },
];

export default function Hero() {
  const { products, openProduct, siteTheme } = useStore();
  const [activeIdx, setActiveIdx] = useState(0);

  const slides = useMemo(() => {
    return FALLBACK_SLIDES.map((s) => {
      const match = products.find((p) => p.id === s.id);
      if (!match) return s;
      return {
        ...s,
        rating: match.rating || s.rating,
        image: match.colors?.[0]?.image || s.image,
        thumb: match.colors?.[0]?.image || s.thumb,
      };
    });
  }, [products]);

  const current = slides[activeIdx] || slides[0];
  const isXmas = siteTheme === 'christmas';

  const goPrev = () =>
    setActiveIdx((i) => (i - 1 + slides.length) % slides.length);
  const goNext = () => setActiveIdx((i) => (i + 1) % slides.length);

  const fullStars = Math.round(current.rating || 5);

  return (
    <section
      id="feature"
      className={`ds-hero${isXmas ? ' hero-christmas' : ''}`}
      aria-label="Featured Deep Sound collection"
    >
      {isXmas && (
        <div className="snow-layer" aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => (
            <span key={i} className={`snowflake sf-${i + 1}`} />
          ))}
        </div>
      )}

      <div className="ds-hero-shell">
        {/* Left outer arrow controls */}
        <div className="ds-hero-rail ds-hero-rail-left" aria-label="Slide controls">
          <button
            type="button"
            className="ds-rail-arrow"
            onClick={goPrev}
            aria-label="Previous featured product"
          >
            ‹
          </button>
          <button
            type="button"
            className="ds-rail-arrow"
            onClick={goNext}
            aria-label="Next featured product"
          >
            ›
          </button>
        </div>

        {/* Center editorial stage */}
        <div className="ds-hero-stage-wrap">
          <div className="ds-hero-stage">
            <div className="ds-hero-media" key={`media-${current.id}`}>
              <img
                src={current.image}
                alt={current.title}
                className="ds-hero-img ds-animate-hero-img"
              />
            </div>

            <div className="ds-hero-copy ds-animate-hero-copy" key={`copy-${current.id}`}>
              {isXmas && (
                <span className="ds-xmas-pill">Christmas Offer · XMAS15</span>
              )}
              <h1 className="ds-hero-title">{current.title}</h1>
              <div className="ds-hero-subtitle">{current.subtitle}</div>
              <p className="ds-hero-desc">{current.description}</p>

              <div className="ds-hero-rating tabular" aria-label={`Rated ${current.rating} out of 5`}>
                <div className="ds-stars">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <span
                      key={n}
                      className={n <= fullStars ? 'ds-star-on' : 'ds-star-off'}
                    >
                      <StarIcon size={13} />
                    </span>
                  ))}
                </div>
                <span className="ds-rating-num">{current.rating.toFixed(1)}</span>
              </div>
            </div>

            <button
              type="button"
              className="ds-discover-btn"
              onClick={() => openProduct(current.id)}
            >
              <span>DISCOVER MORE</span>
              <span className="ds-discover-arrow" aria-hidden="true">›</span>
            </button>
          </div>

          {/* Bottom-right square thumbnail selector */}
          <div className="ds-hero-thumbs" role="tablist" aria-label="Featured products">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIdx}
                className={`ds-hero-thumb${idx === activeIdx ? ' active' : ''}`}
                onClick={() => setActiveIdx(idx)}
                aria-label={`Show ${slide.title}`}
              >
                <img src={slide.thumb} alt={slide.title} />
              </button>
            ))}
          </div>
        </div>

        {/* Right outer counter & social rail */}
        <div className="ds-hero-rail ds-hero-rail-right">
          <div className="ds-slide-counter tabular" aria-live="polite">
            <span className="ds-counter-active">
              {String(activeIdx + 1).padStart(2, '0')}
            </span>
            <span className="ds-counter-line" />
            <span className="ds-counter-total">
              {String(slides.length).padStart(2, '0')}
            </span>
          </div>

          <div className="ds-social-rail" aria-label="Social links">
            <a href="#catalog" aria-label="Twitter">T</a>
            <a href="#catalog" aria-label="Pinterest">P</a>
            <a href="#catalog" aria-label="Facebook">f</a>
            <a href="#catalog" aria-label="Instagram">ig</a>
          </div>
        </div>
      </div>
    </section>
  );
}
