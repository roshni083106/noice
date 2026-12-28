import React, { useState } from 'react';
import { useStore } from '../context/StoreContext.jsx';
import { formatINR } from '../data/products.js';
import {
  ArrowLeftIcon,
  CheckIcon,
  CoinIcon,
  LockIcon,
  MapPinIcon,
} from './Icons.jsx';

export default function CheckoutView() {
  const {
    view,
    setView,
    bag,
    subtotal,
    discount,
    promoCode,
    baseShipping,
    placeOrder,
    lastOrder,
    currentUser,
    userCoins,
    useCoins,
    setUseCoins,
    maxRedeemableCoins,
    coinsRedeemed,
    coinsDiscount,
    coinsToEarn,
    userAddresses,
    userPaymentMethods,
    userSettings,
    openAccount,
  } = useStore();

  const defaultAddr =
    userAddresses.find((a) => a.isDefault) || userAddresses[0] || null;
  const defaultPm =
    userPaymentMethods.find((p) => p.isDefault) || userPaymentMethods[0] || null;

  const [selectedAddressId, setSelectedAddressId] = useState(
    defaultAddr?.id || 'custom'
  );
  const [selectedSavedPmId, setSelectedSavedPmId] = useState(
    defaultPm?.id || 'new'
  );
  const [shipping, setShipping] = useState({
    fullName: defaultAddr?.fullName || (currentUser?.role === 'user' ? currentUser.name : ''),
    email: currentUser?.email || '',
    phone: defaultAddr?.phone || userSettings.phone || '',
    address: defaultAddr?.address || '',
    city: defaultAddr?.city || '',
    state: defaultAddr?.state || '',
    pincode: defaultAddr?.pincode || '',
  });
  const [deliveryMethod, setDeliveryMethod] = useState(
    userSettings.defaultDelivery || 'standard'
  );
  const [paymentMethod, setPaymentMethod] = useState(
    defaultPm?.type || 'card'
  );
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '' });
  const [upiId, setUpiId] = useState(
    defaultPm?.type === 'upi' ? defaultPm.upiId : ''
  );
  const [errors, setErrors] = useState({});

  const shippingFee = deliveryMethod === 'express' ? 199 : baseShipping;
  const total = Math.max(
    0,
    subtotal - discount - coinsDiscount + shippingFee
  );

  const handlePickSavedAddress = (addr) => {
    setSelectedAddressId(addr.id);
    setShipping((prev) => ({
      ...prev,
      fullName: addr.fullName,
      phone: addr.phone,
      address: addr.address,
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
    }));
    setErrors((e) => ({
      ...e,
      fullName: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
    }));
  };

  const handlePickSavedPm = (pm) => {
    setSelectedSavedPmId(pm.id);
    setPaymentMethod(pm.type);
    if (pm.type === 'upi') setUpiId(pm.upiId || '');
    setErrors((e) => ({
      ...e,
      cardNumber: '',
      cardExpiry: '',
      cardCvv: '',
      upiId: '',
    }));
  };

  if (view === 'confirmation' && lastOrder) {
    return (
      <section className="checkout-page">
        <div className="container">
          <div className="confirm-card">
            <div className="confirm-icon">
              <CheckIcon size={24} />
            </div>
            <h1>Order confirmed</h1>
            <p>
              Thank you, {lastOrder.shipping.fullName}. A receipt has been
              prepared for <strong>{lastOrder.shipping.email}</strong>.
            </p>

            <div className="confirm-meta">
              <div>
                <span>Order Number</span>
                <strong className="tabular">{lastOrder.id}</strong>
              </div>
              <div>
                <span>Estimated Delivery</span>
                <strong>{lastOrder.eta}</strong>
              </div>
              <div>
                <span>Payment</span>
                <strong style={{ textTransform: 'uppercase' }}>
                  {lastOrder.paymentMethod === 'cod'
                    ? 'Cash on Delivery'
                    : lastOrder.paymentMethod}
                </strong>
              </div>
            </div>

            <div className="confirm-items">
              {lastOrder.items.map((item) => (
                <div key={item.key} className="summary-item">
                  <div className="summary-thumb">
                    <img src={item.image} alt={item.name} />
                  </div>
                  <div>
                    <div className="summary-item-name">{item.name}</div>
                    <div className="summary-item-meta">
                      {item.colorName} · Qty {item.quantity}
                    </div>
                  </div>
                  <div className="summary-item-price tabular">
                    {formatINR(item.price * item.quantity)}
                  </div>
                </div>
              ))}

              <div className="summary-row total tabular" style={{ marginBottom: 0 }}>
                <span>Total Paid</span>
                <span>{formatINR(lastOrder.total)}</span>
              </div>
              {(lastOrder.coinsRedeemed > 0 || lastOrder.coinsEarned > 0) && (
                <div className="confirm-coins-box tabular">
                  {lastOrder.coinsRedeemed > 0 && (
                    <span>
                      Redeemed <strong>{lastOrder.coinsRedeemed} coins</strong>{' '}
                      (saved {formatINR(lastOrder.coinsDiscount)})
                    </span>
                  )}
                  {lastOrder.coinsEarned > 0 && (
                    <span>
                      <CoinIcon size={14} /> Earned{' '}
                      <strong>+{lastOrder.coinsEarned} Noise Coins</strong> for
                      your next order
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="portal-guard-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setView('store');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                Continue Shopping
              </button>
              {currentUser && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => openAccount('orders')}
                >
                  View Order History
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  const updateField = (key, val) => {
    setShipping((s) => ({ ...s, [key]: val }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: '' }));
  };

  const validate = () => {
    const next = {};
    if (!shipping.fullName.trim()) next.fullName = 'Full name is required.';
    if (!shipping.email.trim() || !shipping.email.includes('@')) {
      next.email = 'Enter a valid email address.';
    }
    if (!/^\d{10}$/.test(shipping.phone.replace(/\s+/g, ''))) {
      next.phone = 'Enter a 10-digit phone number.';
    }
    if (!shipping.address.trim()) next.address = 'Street address is required.';
    if (!shipping.city.trim()) next.city = 'City is required.';
    if (!shipping.state.trim()) next.state = 'State is required.';
    if (!/^\d{6}$/.test(shipping.pincode.trim())) {
      next.pincode = 'Enter a valid 6-digit PIN code.';
    }
    const activeSavedPm = userPaymentMethods.find(
      (p) => p.id === selectedSavedPmId
    );
    const usingSavedCard =
      activeSavedPm && activeSavedPm.type === 'card' && paymentMethod === 'card';
    if (paymentMethod === 'card' && !usingSavedCard) {
      if (card.number.replace(/\s+/g, '').length < 12) {
        next.cardNumber = 'Enter a valid card number.';
      }
      if (!/^\d{2}\/\d{2}$/.test(card.expiry.trim())) {
        next.cardExpiry = 'Use MM/YY format.';
      }
      if (!/^\d{3,4}$/.test(card.cvv.trim())) {
        next.cardCvv = 'Enter 3–4 digits.';
      }
    }
    if (paymentMethod === 'upi' && !upiId.includes('@')) {
      next.upiId = 'Enter a valid UPI ID (e.g. name@upi).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const activeSavedPm = userPaymentMethods.find(
      (p) => p.id === selectedSavedPmId
    );
    const paymentDetail =
      paymentMethod === 'card'
        ? activeSavedPm?.type === 'card'
          ? `${activeSavedPm.cardBrand} •••• ${activeSavedPm.last4}`
          : `Card •••• ${card.number.replace(/\D/g, '').slice(-4)}`
        : paymentMethod === 'upi'
        ? upiId
        : 'Cash on Delivery';
    placeOrder({ shipping, deliveryMethod, paymentMethod, paymentDetail });
  };

  if (bag.length === 0) {
    return (
      <section className="checkout-page">
        <div className="container">
          <div className="confirm-card">
            <h1>Your bag is empty</h1>
            <p>Add products before proceeding to checkout.</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setView('store')}
            >
              Return to Store
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="checkout-page" aria-label="Checkout">
      <div className="container">
        <button
          type="button"
          className="checkout-back"
          onClick={() => setView('store')}
        >
          <ArrowLeftIcon />
          Back to store
        </button>

        <h1 className="checkout-heading">Checkout</h1>

        <form className="checkout-grid" onSubmit={handleSubmit} noValidate>
          <div>
            {/* Step 1: Shipping */}
            <div className="checkout-card">
              <div className="checkout-card-head-row">
                <h2 className="checkout-card-title" style={{ marginBottom: 0 }}>
                  <span className="step-num">1</span>
                  Contact &amp; Shipping Address
                </h2>
                {currentUser && (
                  <button
                    type="button"
                    className="auth-link-btn"
                    onClick={() => openAccount('addresses')}
                  >
                    Manage Addresses
                  </button>
                )}
              </div>

              {currentUser && userAddresses.length > 0 && (
                <div className="saved-picker-grid">
                  {userAddresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      className={`saved-picker-card${
                        selectedAddressId === addr.id ? ' selected' : ''
                      }`}
                      onClick={() => handlePickSavedAddress(addr)}
                    >
                      <div className="saved-picker-top">
                        <MapPinIcon size={13} />
                        <strong>{addr.label}</strong>
                        {addr.isDefault && <span>Default</span>}
                      </div>
                      <p>
                        {addr.fullName} — {addr.address}, {addr.city} ({addr.pincode})
                      </p>
                    </button>
                  ))}
                  <button
                    type="button"
                    className={`saved-picker-card${
                      selectedAddressId === 'custom' ? ' selected' : ''
                    }`}
                    onClick={() => setSelectedAddressId('custom')}
                  >
                    <div className="saved-picker-top">
                      <strong>+ New Address</strong>
                    </div>
                    <p>Enter a different shipping address below.</p>
                  </button>
                </div>
              )}

              <div className="form-grid" style={{ marginTop: 16 }}>
                <div className="field field-full">
                  <label htmlFor="fullName">Full Name</label>
                  <input
                    id="fullName"
                    type="text"
                    placeholder="Aarav Sharma"
                    value={shipping.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    className={errors.fullName ? 'has-error' : ''}
                  />
                  {errors.fullName && (
                    <span className="field-error">{errors.fullName}</span>
                  )}
                </div>

                <div className="field">
                  <label htmlFor="email">Email Address</label>
                  <input
                    id="email"
                    type="email"
                    placeholder="aarav@example.com"
                    value={shipping.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    className={errors.email ? 'has-error' : ''}
                  />
                  {errors.email && (
                    <span className="field-error">{errors.email}</span>
                  )}
                </div>

                <div className="field">
                  <label htmlFor="phone">Mobile Number</label>
                  <input
                    id="phone"
                    type="tel"
                    placeholder="9876543210"
                    value={shipping.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    className={errors.phone ? 'has-error' : ''}
                  />
                  {errors.phone && (
                    <span className="field-error">{errors.phone}</span>
                  )}
                </div>

                <div className="field field-full">
                  <label htmlFor="address">Street Address &amp; Apartment</label>
                  <input
                    id="address"
                    type="text"
                    placeholder="42 Indiranagar 100 Feet Road"
                    value={shipping.address}
                    onChange={(e) => updateField('address', e.target.value)}
                    className={errors.address ? 'has-error' : ''}
                  />
                  {errors.address && (
                    <span className="field-error">{errors.address}</span>
                  )}
                </div>

                <div className="field">
                  <label htmlFor="city">City</label>
                  <input
                    id="city"
                    type="text"
                    placeholder="Bengaluru"
                    value={shipping.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    className={errors.city ? 'has-error' : ''}
                  />
                  {errors.city && (
                    <span className="field-error">{errors.city}</span>
                  )}
                </div>

                <div className="field">
                  <label htmlFor="state">State</label>
                  <input
                    id="state"
                    type="text"
                    placeholder="Karnataka"
                    value={shipping.state}
                    onChange={(e) => updateField('state', e.target.value)}
                    className={errors.state ? 'has-error' : ''}
                  />
                  {errors.state && (
                    <span className="field-error">{errors.state}</span>
                  )}
                </div>

                <div className="field">
                  <label htmlFor="pincode">PIN Code</label>
                  <input
                    id="pincode"
                    type="text"
                    maxLength={6}
                    placeholder="560038"
                    value={shipping.pincode}
                    onChange={(e) => updateField('pincode', e.target.value)}
                    className={errors.pincode ? 'has-error' : ''}
                  />
                  {errors.pincode && (
                    <span className="field-error">{errors.pincode}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Step 2: Delivery */}
            <div className="checkout-card">
              <h2 className="checkout-card-title">
                <span className="step-num">2</span>
                Delivery Method
              </h2>

              <div className="radio-stack">
                <button
                  type="button"
                  className={`radio-card${deliveryMethod === 'standard' ? ' selected' : ''}`}
                  onClick={() => setDeliveryMethod('standard')}
                >
                  <div className="radio-left">
                    <span className="radio-dot" />
                    <div>
                      <div className="radio-title">Standard Delivery (4–5 days)</div>
                      <div className="radio-sub">Free on orders above ₹1,999</div>
                    </div>
                  </div>
                  <strong className="tabular">
                    {baseShipping === 0 ? 'Free' : formatINR(baseShipping)}
                  </strong>
                </button>

                <button
                  type="button"
                  className={`radio-card${deliveryMethod === 'express' ? ' selected' : ''}`}
                  onClick={() => setDeliveryMethod('express')}
                >
                  <div className="radio-left">
                    <span className="radio-dot" />
                    <div>
                      <div className="radio-title">Express Air Delivery (1–2 days)</div>
                      <div className="radio-sub">Priority dispatch with live tracking</div>
                    </div>
                  </div>
                  <strong className="tabular">₹199</strong>
                </button>
              </div>
            </div>

            {/* Step 3: Payment */}
            <div className="checkout-card">
              <div className="checkout-card-head-row">
                <h2 className="checkout-card-title" style={{ marginBottom: 0 }}>
                  <span className="step-num">3</span>
                  Payment Method
                </h2>
                {currentUser && (
                  <button
                    type="button"
                    className="auth-link-btn"
                    onClick={() => openAccount('payments')}
                  >
                    Manage Payments
                  </button>
                )}
              </div>

              {currentUser && userPaymentMethods.length > 0 && (
                <div className="saved-picker-grid" style={{ marginBottom: 14 }}>
                  {userPaymentMethods.map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      className={`saved-picker-card${
                        selectedSavedPmId === pm.id ? ' selected' : ''
                      }`}
                      onClick={() => handlePickSavedPm(pm)}
                    >
                      <div className="saved-picker-top">
                        <strong>{pm.label}</strong>
                        {pm.isDefault && <span>Default</span>}
                      </div>
                      <p>
                        {pm.type === 'card'
                          ? `${pm.cardBrand} •••• ${pm.last4}`
                          : pm.type === 'upi'
                          ? pm.upiId
                          : 'Cash on Delivery'}
                      </p>
                    </button>
                  ))}
                  <button
                    type="button"
                    className={`saved-picker-card${
                      selectedSavedPmId === 'new' ? ' selected' : ''
                    }`}
                    onClick={() => setSelectedSavedPmId('new')}
                  >
                    <div className="saved-picker-top">
                      <strong>+ Other Method</strong>
                    </div>
                    <p>Use a new card, UPI ID, or COD.</p>
                  </button>
                </div>
              )}

              <div className="radio-stack">
                <button
                  type="button"
                  className={`radio-card${paymentMethod === 'card' ? ' selected' : ''}`}
                  onClick={() => {
                    setPaymentMethod('card');
                    setSelectedSavedPmId('new');
                  }}
                >
                  <div className="radio-left">
                    <span className="radio-dot" />
                    <div>
                      <div className="radio-title">Credit / Debit Card</div>
                      <div className="radio-sub">Visa, Mastercard, RuPay</div>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  className={`radio-card${paymentMethod === 'upi' ? ' selected' : ''}`}
                  onClick={() => setPaymentMethod('upi')}
                >
                  <div className="radio-left">
                    <span className="radio-dot" />
                    <div>
                      <div className="radio-title">UPI</div>
                      <div className="radio-sub">Google Pay, PhonePe, Paytm, BHIM</div>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  className={`radio-card${paymentMethod === 'cod' ? ' selected' : ''}`}
                  onClick={() => setPaymentMethod('cod')}
                >
                  <div className="radio-left">
                    <span className="radio-dot" />
                    <div>
                      <div className="radio-title">Cash on Delivery</div>
                      <div className="radio-sub">Pay when your order arrives</div>
                    </div>
                  </div>
                </button>
              </div>

              {paymentMethod === 'card' &&
                !(
                  userPaymentMethods.find((p) => p.id === selectedSavedPmId)
                    ?.type === 'card'
                ) && (
                <div className="payment-fields form-grid">
                  <div className="field field-full">
                    <label htmlFor="cardNum">Card Number</label>
                    <input
                      id="cardNum"
                      type="text"
                      placeholder="4242 4242 4242 4242"
                      value={card.number}
                      onChange={(e) => {
                        setCard((c) => ({ ...c, number: e.target.value }));
                        if (errors.cardNumber) setErrors((er) => ({ ...er, cardNumber: '' }));
                      }}
                      className={errors.cardNumber ? 'has-error' : ''}
                    />
                    {errors.cardNumber && (
                      <span className="field-error">{errors.cardNumber}</span>
                    )}
                  </div>
                  <div className="field">
                    <label htmlFor="cardExp">Expiry (MM/YY)</label>
                    <input
                      id="cardExp"
                      type="text"
                      placeholder="09/29"
                      maxLength={5}
                      value={card.expiry}
                      onChange={(e) => {
                        setCard((c) => ({ ...c, expiry: e.target.value }));
                        if (errors.cardExpiry) setErrors((er) => ({ ...er, cardExpiry: '' }));
                      }}
                      className={errors.cardExpiry ? 'has-error' : ''}
                    />
                    {errors.cardExpiry && (
                      <span className="field-error">{errors.cardExpiry}</span>
                    )}
                  </div>
                  <div className="field">
                    <label htmlFor="cardCvv">CVV</label>
                    <input
                      id="cardCvv"
                      type="password"
                      placeholder="123"
                      maxLength={4}
                      value={card.cvv}
                      onChange={(e) => {
                        setCard((c) => ({ ...c, cvv: e.target.value }));
                        if (errors.cardCvv) setErrors((er) => ({ ...er, cardCvv: '' }));
                      }}
                      className={errors.cardCvv ? 'has-error' : ''}
                    />
                    {errors.cardCvv && (
                      <span className="field-error">{errors.cardCvv}</span>
                    )}
                  </div>
                </div>
              )}

              {paymentMethod === 'upi' && (
                <div className="payment-fields">
                  <div className="field">
                    <label htmlFor="upiId">UPI ID</label>
                    <input
                      id="upiId"
                      type="text"
                      placeholder="name@okaxis"
                      value={upiId}
                      onChange={(e) => {
                        setUpiId(e.target.value);
                        if (errors.upiId) setErrors((er) => ({ ...er, upiId: '' }));
                      }}
                      className={errors.upiId ? 'has-error' : ''}
                    />
                    {errors.upiId && (
                      <span className="field-error">{errors.upiId}</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sticky Order Summary */}
          <aside className="checkout-card order-summary-sticky">
            <h2 className="checkout-card-title">Order Summary</h2>

            {bag.map((item) => (
              <div key={item.key} className="summary-item">
                <div className="summary-thumb">
                  <img src={item.image} alt={item.name} />
                </div>
                <div>
                  <div className="summary-item-name">{item.name}</div>
                  <div className="summary-item-meta">
                    {item.colorName} · Qty {item.quantity}
                  </div>
                </div>
                <div className="summary-item-price tabular">
                  {formatINR(item.price * item.quantity)}
                </div>
              </div>
            ))}

            {currentUser && userCoins > 0 && maxRedeemableCoins > 0 && (
              <label className="coins-toggle-box" style={{ marginBottom: 14 }}>
                <div className="coins-toggle-left">
                  <CoinIcon size={16} />
                  <div>
                    <strong>Redeem {maxRedeemableCoins} Noise Coins</strong>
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
                <span>Promo ({promoCode})</span>
                <span>−{formatINR(discount)}</span>
              </div>
            )}
            {coinsDiscount > 0 && (
              <div className="summary-row discount tabular">
                <span>Noise Coins ({coinsRedeemed})</span>
                <span>−{formatINR(coinsDiscount)}</span>
              </div>
            )}
            <div className="summary-row tabular">
              <span>Shipping</span>
              <span>{shippingFee === 0 ? 'Free' : formatINR(shippingFee)}</span>
            </div>
            <div className="summary-row total tabular">
              <span>Total</span>
              <span>{formatINR(total)}</span>
            </div>
            {coinsToEarn > 0 && (
              <div className="bag-coin-earn tabular" style={{ marginBottom: 14 }}>
                <CoinIcon size={13} />
                Earn <strong>+{coinsToEarn} Noise Coins</strong> for your next order
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-block">
              <LockIcon size={15} />
              Place Order · {formatINR(total)}
            </button>
            <p className="checkout-note">
              Simulated checkout — no real payment is charged.
            </p>
          </aside>
        </form>
      </div>
    </section>
  );
}
