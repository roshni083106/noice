import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext.jsx';
import {
  formatINR,
  FREE_SHIPPING_THRESHOLD,
  PROMO_CODES,
} from '../data/products.js';
import { CloseIcon, PlusIcon, MinusIcon, BagIcon, CoinIcon } from './Icons.jsx';

export default function BagDrawer() {
  const {
    bag,
    bagCount,
    bagOpen,
    setBagOpen,
    updateBagQty,
    removeFromBag,
    subtotal,
    discount,
    baseShipping,
    grandTotal,
    promoCode,
    applyPromoCode,
    clearPromoCode,
    currentUser,
    userCoins,
    useCoins,
    setUseCoins,
    maxRedeemableCoins,
    coinsRedeemed,
    coinsDiscount,
    coinsToEarn,
    openProduct,
    startCheckout,
  } = useStore();

  const [codeInput, setCodeInput] = useState('');
  const [promoError, setPromoError] = useState('');

  useEffect(() => {
    if (!bagOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setBagOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [bagOpen, setBagOpen]);

  if (!bagOpen) return null;

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    if (!codeInput.trim()) return;
    const res = applyPromoCode(codeInput);
    if (res.ok) {
      setPromoError('');
      setCodeInput('');
    } else {
      setPromoError(res.error);
    }
  };

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={() => setBagOpen(false)}
    >
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <h2 className="drawer-title tabular">
            Shopping Bag ({bagCount})
          </h2>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close bag"
            onClick={() => setBagOpen(false)}
          >
            <CloseIcon size={18} />
          </button>
        </div>

        {bag.length > 0 && (
          <div className="shipping-bar">
            {remaining === 0 ? (
              <span>
                You qualify for <strong>free standard delivery</strong>.
              </span>
            ) : (
              <span>
                Add <strong className="tabular">{formatINR(remaining)}</strong>{' '}
                more for free standard delivery.
              </span>
            )}
            <div className="shipping-track">
              <div
                className="shipping-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <div className="drawer-body">
          {bag.length === 0 ? (
            <div className="empty-state" style={{ border: 'none', background: 'transparent' }}>
              <BagIcon size={28} />
              <h3>Your bag is empty</h3>
              <p>
                Add smart watches, earbuds, headphones, speakers, or trackers
                to continue.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setBagOpen(false)}
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            bag.map((item) => (
              <div key={item.key} className="drawer-item">
                <div className="drawer-thumb">
                  <img src={item.image} alt={item.name} />
                </div>

                <div>
                  <div className="drawer-item-top">
                    <button
                      type="button"
                      className="drawer-item-title"
                      onClick={() => {
                        setBagOpen(false);
                        openProduct(item.productId, item.colorName);
                      }}
                    >
                      {item.name}
                    </button>
                    <button
                      type="button"
                      className="drawer-remove"
                      onClick={() => removeFromBag(item.key)}
                    >
                      Remove
                    </button>
                  </div>

                  <div className="drawer-item-sub">
                    {item.categoryLabel} · {item.colorName}
                  </div>

                  <div className="drawer-item-bottom">
                    <div className="qty-stepper qty-stepper-sm">
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label={`Decrease quantity of ${item.name}`}
                        onClick={() => updateBagQty(item.key, -1)}
                      >
                        <MinusIcon size={12} />
                      </button>
                      <span className="qty-val tabular">{item.quantity}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label={`Increase quantity of ${item.name}`}
                        onClick={() => updateBagQty(item.key, 1)}
                      >
                        <PlusIcon size={12} />
                      </button>
                    </div>

                    <span className="drawer-item-price tabular">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {bag.length > 0 && (
          <div className="drawer-footer">
            {promoCode && PROMO_CODES[promoCode] ? (
              <div className="promo-applied">
                <span>
                  Code <strong>{promoCode}</strong> applied —{' '}
                  {PROMO_CODES[promoCode].description}
                </span>
                <button
                  type="button"
                  style={{ fontWeight: 600, textDecoration: 'underline' }}
                  onClick={clearPromoCode}
                >
                  Remove
                </button>
              </div>
            ) : (
              <>
                <form className="promo-form" onSubmit={handleApplyPromo}>
                  <input
                    type="text"
                    className="promo-input"
                    placeholder="Promo code (e.g. NOISE10)"
                    value={codeInput}
                    onChange={(e) => {
                      setCodeInput(e.target.value);
                      if (promoError) setPromoError('');
                    }}
                    aria-label="Promo code"
                  />
                  <button type="submit" className="btn btn-secondary btn-sm">
                    Apply
                  </button>
                </form>
                {promoError && <p className="promo-error">{promoError}</p>}
              </>
            )}

            {currentUser && userCoins > 0 && maxRedeemableCoins > 0 && (
              <label className="coins-toggle-box">
                <div className="coins-toggle-left">
                  <CoinIcon size={16} />
                  <div>
                    <strong>Redeem {maxRedeemableCoins} Sound Coins</strong>
                    <span>
                      Save {formatINR(maxRedeemableCoins)} (Balance: {userCoins})
                    </span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={useCoins}
                  onChange={(e) => setUseCoins(e.target.checked)}
                />
              </label>
            )}

            <div className="summary-row tabular">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="summary-row discount tabular">
                <span>Promo discount</span>
                <span>−{formatINR(discount)}</span>
              </div>
            )}
            {coinsDiscount > 0 && (
              <div className="summary-row discount tabular">
                <span>Sound Coins ({coinsRedeemed})</span>
                <span>−{formatINR(coinsDiscount)}</span>
              </div>
            )}
            <div className="summary-row tabular">
              <span>Standard delivery</span>
              <span>{baseShipping === 0 ? 'Free' : formatINR(baseShipping)}</span>
            </div>
            <div className="summary-row total tabular">
              <span>Estimated Total</span>
              <span>{formatINR(grandTotal)}</span>
            </div>
            {coinsToEarn > 0 && (
              <div className="bag-coin-earn tabular">
                <CoinIcon size={13} />
                Earn <strong>+{coinsToEarn} Sound Coins</strong> on this order
              </div>
            )}

            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={startCheckout}
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
