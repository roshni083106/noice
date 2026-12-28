import React, { useState } from 'react';
import { useStore } from '../context/StoreContext.jsx';

export default function Footer() {
  const {
    categories,
    jumpToCatalog,
    setWishlistOpen,
    setBagOpen,
    currentUser,
    openLogin,
    openAccount,
    openOffers,
    openSettings,
    setView,
  } = useStore();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <img
              src="./images/noise-logo.png"
              alt="Noise"
              className="brand-logo-inverse"
            />
            <p className="footer-about">
              Clean, dependable personal electronics built for everyday sound
              and wellness tracking across India.
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Categories</h3>
            <ul className="footer-links">
              {categories.filter((c) => c.id !== 'all').map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => jumpToCatalog(cat.id, false)}
                  >
                    {cat.label}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCatalog('all', true)}
                >
                  Seasonal Sale
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Account &amp; Wallet</h3>
            <ul className="footer-links">
              <li>
                <button
                  type="button"
                  onClick={() =>
                    currentUser ? openAccount('overview') : openLogin('user')
                  }
                >
                  {currentUser ? 'My Account' : 'User Login'}
                </button>
              </li>
              <li>
                <button type="button" onClick={openOffers}>
                  Wallet &amp; Offers
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    currentUser ? openAccount('addresses') : openLogin('user')
                  }
                >
                  Delivery Addresses
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openSettings('profile')}
                >
                  Account Settings
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    currentUser?.role === 'admin'
                      ? setView('admin')
                      : openLogin('admin')
                  }
                >
                  Admin Login
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setWishlistOpen(true)}>
                  Saved Wishlist
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setBagOpen(true)}>
                  Shopping Bag
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Newsletter</h3>
            <p style={{ margin: 0, fontSize: 13, color: '#a1a1aa', lineHeight: 1.55 }}>
              Receive product releases and sale alerts. No spam.
            </p>
            {subscribed ? (
              <p className="newsletter-ok">
                Thank you for subscribing to Noise updates.
              </p>
            ) : (
              <form className="newsletter-form" onSubmit={handleSubmit}>
                <input
                  type="email"
                  required
                  className="newsletter-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-label="Email address"
                />
                <button type="submit" className="newsletter-btn">
                  Join
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 Noise Electronics. Demo storefront built with React JS.</span>
          <span>Prices inclusive of applicable GST · INR (₹)</span>
        </div>
      </div>
    </footer>
  );
}
