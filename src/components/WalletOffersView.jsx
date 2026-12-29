import React from 'react';
import { useStore } from '../context/StoreContext.jsx';
import {
  PROMO_CODES,
  COINS_EARN_RATE,
  COINS_MAX_REDEEM_PERCENT,
  COINS_REVIEW_REWARD,
  COINS_SIGNUP_BONUS,
  formatINR,
} from '../data/products.js';
import ProductCard from './ProductCard.jsx';
import {
  ArrowLeftIcon,
  CheckIcon,
  CoinIcon,
  CopyIcon,
  TagIcon,
} from './Icons.jsx';

export default function WalletOffersView() {
  const {
    currentUser,
    userCoins,
    userCoinLedger,
    openLogin,
    openAccount,
    setView,
    products,
    subtotal,
    promoCode,
    applyPromoCode,
    clearPromoCode,
    setBagOpen,
    showToast,
    jumpToCatalog,
  } = useStore();

  const offers = Object.values(PROMO_CODES);
  const salePicks = products.filter((p) => p.onSale).slice(0, 4);

  const handleCopy = (code) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    showToast(`Copied coupon code ${code}`);
  };

  const handleApply = (offer) => {
    if (subtotal === 0) {
      handleCopy(offer.code);
      return;
    }
    const res = applyPromoCode(offer.code);
    if (res.ok) {
      setBagOpen(true);
    } else {
      showToast(res.error);
    }
  };

  return (
    <section className="portal-page">
      <div className="container">
        <button
          type="button"
          className="checkout-back"
          onClick={() => {
            setView('store');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <ArrowLeftIcon size={15} />
          Back to Store
        </button>

        {/* Wallet Hero */}
        <div className="wallet-hero">
          <div className="wallet-hero-main">
            <span className="auth-pill auth-pill-admin">Deep Sound Wallet &amp; Offers</span>
            <h1 className="wallet-title">
              {currentUser
                ? `${userCoins.toLocaleString('en-IN')} Sound Coins`
                : 'Earn & Save with Sound Coins'}
            </h1>
            <p className="wallet-sub">
              {currentUser
                ? `Worth ${formatINR(userCoins)} in instant savings on your next order. Redeem up to ${Math.round(
                    COINS_MAX_REDEEM_PERCENT * 100
                  )}% of your payable subtotal at checkout.`
                : `Sign in to unlock your coin wallet. Get +${COINS_SIGNUP_BONUS} bonus coins on signup, earn ${Math.round(
                    COINS_EARN_RATE * 100
                  )}% back on orders, and redeem 1 Coin = ₹1 on your next purchase.`}
            </p>
            <div className="wallet-hero-actions">
              {currentUser ? (
                <>
                  <button
                    type="button"
                    className="btn btn-wallet-light"
                    onClick={() => jumpToCatalog('all', true)}
                  >
                    Shop Deals &amp; Redeem
                  </button>
                  <button
                    type="button"
                    className="btn btn-wallet-outline"
                    onClick={() => openAccount('coins')}
                  >
                    Full Coin History
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn btn-wallet-light"
                    onClick={() => openLogin('user')}
                  >
                    Sign In to View Wallet
                  </button>
                  <button
                    type="button"
                    className="btn btn-wallet-outline"
                    onClick={() => jumpToCatalog('all', true)}
                  >
                    Browse Sale Items
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="wallet-rules-card">
            <div className="wallet-rules-head">
              <CoinIcon size={17} />
              How Sound Coins Work
            </div>
            <ul className="wallet-rules-list">
              <li>
                <CheckIcon size={14} />
                <span>
                  <strong>1 Coin = ₹1</strong> instant discount at checkout
                </span>
              </li>
              <li>
                <CheckIcon size={14} />
                <span>
                  Earn <strong>{Math.round(COINS_EARN_RATE * 100)} coins per ₹100</strong>{' '}
                  on every completed order
                </span>
              </li>
              <li>
                <CheckIcon size={14} />
                <span>
                  Get <strong>+{COINS_REVIEW_REWARD} coins</strong> for posting a
                  product review
                </span>
              </li>
              <li>
                <CheckIcon size={14} />
                <span>
                  New accounts receive <strong>+{COINS_SIGNUP_BONUS} bonus coins</strong>
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Active Offers & Coupons */}
        <div className="portal-card" style={{ marginBottom: 24 }}>
          <div className="portal-card-head">
            <div>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <TagIcon size={17} />
                Active Coupons &amp; Offers
              </h2>
              <p className="portal-card-sub">
                Apply a coupon directly to your bag or copy it for checkout.
              </p>
            </div>
            {promoCode && (
              <span className="status-pill status-delivered">
                Active in bag: {promoCode}
              </span>
            )}
          </div>

          <div className="offers-grid">
            {offers.map((offer) => {
              const isApplied = promoCode === offer.code;
              const eligible = subtotal >= offer.minOrder;
              return (
                <article
                  key={offer.code}
                  className={`offer-card${isApplied ? ' offer-card-applied' : ''}`}
                >
                  <div className="offer-card-top">
                    <span className="offer-tag">{offer.tag}</span>
                    <span className="offer-valid">Valid till {offer.validTill}</span>
                  </div>

                  <h3 className="offer-title">{offer.title}</h3>
                  <p className="offer-desc">{offer.description}</p>

                  <div className="offer-code-row">
                    <code className="offer-code">{offer.code}</code>
                    <button
                      type="button"
                      className="btn-ghost offer-copy-btn"
                      onClick={() => handleCopy(offer.code)}
                    >
                      <CopyIcon size={14} />
                      Copy
                    </button>
                  </div>

                  <div className="offer-card-foot">
                    <span className="offer-min tabular">
                      {offer.minOrder > 0
                        ? `Min order ${formatINR(offer.minOrder)}`
                        : 'No minimum order'}
                    </span>
                    {isApplied ? (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={clearPromoCode}
                      >
                        Remove
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => handleApply(offer)}
                      >
                        {subtotal === 0
                          ? 'Copy Code'
                          : eligible
                          ? 'Apply to Bag'
                          : `Need ${formatINR(offer.minOrder - subtotal)} more`}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Recent Coin Activity when signed in */}
        {currentUser && (
          <div className="portal-card" style={{ marginBottom: 24 }}>
            <div className="portal-card-head">
              <h2>Recent Coin Activity</h2>
              <button
                type="button"
                className="text-link"
                onClick={() => openAccount('coins')}
              >
                Manage in Account
              </button>
            </div>
            {userCoinLedger.length === 0 ? (
              <div className="portal-empty">
                <p>No coin transactions yet. Place an order or write a review to earn coins.</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Activity</th>
                      <th>Type</th>
                      <th style={{ textAlign: 'right' }}>Coins</th>
                    </tr>
                  </thead>
                  <tbody>
                    {userCoinLedger.slice(0, 6).map((entry) => (
                      <tr key={entry.id}>
                        <td>{entry.date}</td>
                        <td>{entry.label}</td>
                        <td>
                          <span
                            className={`status-pill ${
                              entry.amount >= 0 ? 'status-delivered' : 'status-sale'
                            }`}
                          >
                            {entry.type}
                          </span>
                        </td>
                        <td
                          className="tabular"
                          style={{
                            textAlign: 'right',
                            fontWeight: 600,
                            color: entry.amount >= 0 ? '#15803d' : '#b91c1c',
                          }}
                        >
                          {entry.amount >= 0 ? `+${entry.amount}` : entry.amount}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Sale Picks */}
        <div className="pdp-section" style={{ marginTop: 12 }}>
          <div className="pdp-section-head">
            <div>
              <span className="pdp-eyebrow">Limited-Time Deals</span>
              <h2>Best Sellers on Sale</h2>
            </div>
            <button
              type="button"
              className="text-link"
              onClick={() => jumpToCatalog('all', true)}
            >
              View all sale items
            </button>
          </div>
          <div className="product-grid">
            {salePicks.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
