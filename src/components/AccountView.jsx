import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext.jsx';
import SectionDrawer from './SectionDrawer.jsx';
import {
  formatINR,
  COINS_EARN_RATE,
  COINS_MAX_REDEEM_PERCENT,
  COINS_REVIEW_REWARD,
} from '../data/products.js';
import {
  ArrowLeftIcon,
  BagIcon,
  CheckIcon,
  CoinIcon,
  CreditCardIcon,
  HeartIcon,
  LogOutIcon,
  MapPinIcon,
  PackageIcon,
  PlusIcon,
  SettingsIcon,
  TrashIcon,
  UserIcon,
} from './Icons.jsx';

const TABS = [
  { id: 'overview', label: 'Overview', Icon: UserIcon },
  { id: 'orders', label: 'Orders', Icon: PackageIcon },
  { id: 'coins', label: 'Sound Coins', Icon: CoinIcon },
  { id: 'addresses', label: 'Addresses', Icon: MapPinIcon },
  { id: 'payments', label: 'Payments', Icon: CreditCardIcon },
  { id: 'settings', label: 'Settings', Icon: SettingsIcon },
];

export default function AccountView() {
  const {
    currentUser,
    accountTab,
    setAccountTab,
    orders,
    wishlist,
    bagCount,
    userCoins,
    userCoinLedger,
    userAddresses,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    userPaymentMethods,
    addPaymentMethod,
    deletePaymentMethod,
    setDefaultPaymentMethod,
    userSettings,
    updateProfile,
    changePassword,
    updateSettings,
    logout,
    openLogin,
    openOffers,
    openSettings,
    setView,
    setWishlistOpen,
    setBagOpen,
    jumpToCatalog,
  } = useStore();

  // Address form state
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [editingAddrId, setEditingAddrId] = useState(null);
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    fullName: currentUser?.name || '',
    phone: userSettings.phone || '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: false,
  });
  const [addrError, setAddrError] = useState('');

  // Payment form state
  const [showPayForm, setShowPayForm] = useState(false);
  const [payType, setPayType] = useState('card'); // 'card' | 'upi' | 'cod'
  const [payForm, setPayForm] = useState({
    label: '',
    holderName: currentUser?.name || '',
    cardNumber: '',
    expiry: '',
    upiId: '',
    isDefault: false,
  });
  const [payError, setPayError] = useState('');

  // Settings state
  const [profileName, setProfileName] = useState(currentUser?.name || '');
  const [profilePhone, setProfilePhone] = useState(userSettings.phone || '');
  const [profileMsg, setProfileMsg] = useState('');
  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwdStatus, setPwdStatus] = useState({ ok: false, msg: '' });

  useEffect(() => {
    setProfileName(currentUser?.name || '');
    setProfilePhone(userSettings.phone || '');
  }, [currentUser?.name, userSettings.phone]);

  if (!currentUser) {
    return (
      <section className="portal-page">
        <div className="container">
          <div className="confirm-card">
            <div className="portal-guard-icon">
              <UserIcon size={22} />
            </div>
            <h1>Sign in to view your account</h1>
            <p>
              Access your orders, Sound Coins wallet, saved addresses, payment
              methods, and settings.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => openLogin('user')}
            >
              Go to User Login
            </button>
          </div>
        </div>
      </section>
    );
  }

  const userOrders = orders.filter(
    (o) =>
      !o.userId ||
      o.userId === currentUser.id ||
      o.shipping?.email?.toLowerCase() === currentUser.email.toLowerCase()
  );

  const initials = currentUser.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const resetAddrForm = () => {
    setEditingAddrId(null);
    setShowAddrForm(false);
    setAddrError('');
    setAddrForm({
      label: 'Home',
      fullName: currentUser.name,
      phone: userSettings.phone || '',
      address: '',
      city: '',
      state: '',
      pincode: '',
      isDefault: false,
    });
  };

  const handleEditAddress = (addr) => {
    setEditingAddrId(addr.id);
    setAddrForm({
      label: addr.label,
      fullName: addr.fullName,
      phone: addr.phone,
      address: addr.address,
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
      isDefault: Boolean(addr.isDefault),
    });
    setAddrError('');
    setShowAddrForm(true);
  };

  const handleSaveAddress = (e) => {
    e.preventDefault();
    if (!addrForm.fullName.trim() || !addrForm.address.trim() || !addrForm.city.trim() || !addrForm.state.trim()) {
      setAddrError('Please fill in name, street address, city, and state.');
      return;
    }
    if (!/^\d{10}$/.test(addrForm.phone.replace(/\s+/g, ''))) {
      setAddrError('Enter a valid 10-digit mobile number.');
      return;
    }
    if (!/^\d{6}$/.test(addrForm.pincode.trim())) {
      setAddrError('Enter a valid 6-digit PIN code.');
      return;
    }
    setAddrError('');
    if (editingAddrId) {
      updateAddress(editingAddrId, addrForm);
    } else {
      addAddress(addrForm);
    }
    resetAddrForm();
  };

  const handleSavePayment = (e) => {
    e.preventDefault();
    setPayError('');
    if (payType === 'card') {
      const digits = payForm.cardNumber.replace(/\D/g, '');
      if (digits.length < 12) {
        setPayError('Enter a valid card number (at least 12 digits).');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(payForm.expiry.trim())) {
        setPayError('Use MM/YY expiry format.');
        return;
      }
      const brand = digits.startsWith('4')
        ? 'Visa'
        : digits.startsWith('5')
        ? 'Mastercard'
        : 'RuPay';
      addPaymentMethod({
        type: 'card',
        label: payForm.label.trim() || `${brand} Card`,
        cardBrand: brand,
        last4: digits.slice(-4),
        holderName: payForm.holderName.trim() || currentUser.name,
        expiry: payForm.expiry.trim(),
        isDefault: payForm.isDefault,
      });
    } else if (payType === 'upi') {
      if (!payForm.upiId.trim().includes('@')) {
        setPayError('Enter a valid UPI ID (e.g. name@okaxis).');
        return;
      }
      addPaymentMethod({
        type: 'upi',
        label: payForm.label.trim() || 'UPI Handle',
        upiId: payForm.upiId.trim(),
        isDefault: payForm.isDefault,
      });
    } else {
      addPaymentMethod({
        type: 'cod',
        label: payForm.label.trim() || 'Cash on Delivery',
        isDefault: payForm.isDefault,
      });
    }
    setPayForm({
      label: '',
      holderName: currentUser.name,
      cardNumber: '',
      expiry: '',
      upiId: '',
      isDefault: false,
    });
    setShowPayForm(false);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const res = updateProfile({ name: profileName, phone: profilePhone });
    setProfileMsg(res.ok ? 'Profile updated.' : res.error);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      setPwdStatus({ ok: false, msg: 'New passwords do not match.' });
      return;
    }
    const res = await changePassword({
      currentPassword: pwdForm.currentPassword,
      newPassword: pwdForm.newPassword,
    });
    if (res.ok) {
      setPwdStatus({ ok: true, msg: 'Password updated successfully.' });
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } else {
      setPwdStatus({ ok: false, msg: res.error });
    }
  };

  const renderOrderCard = (order) => (
    <div key={order.id} className="order-row-card">
      <div className="order-row-top">
        <div>
          <strong className="tabular">{order.id}</strong>
          <span className="order-row-date">
            Placed {order.date} · ETA {order.eta} ·{' '}
            {order.paymentMethod === 'cod'
              ? 'Cash on Delivery'
              : order.paymentMethod?.toUpperCase()}
          </span>
        </div>
        <div className="order-row-right">
          <span
            className={`status-pill status-${(order.status || 'Processing').toLowerCase()}`}
          >
            {order.status || 'Processing'}
          </span>
          <strong className="tabular">{formatINR(order.total)}</strong>
        </div>
      </div>

      <div className="order-row-items">
        {order.items.map((item) => (
          <div key={item.key} className="order-mini-item">
            <img src={item.image} alt={item.name} />
            <div>
              <div>{item.name}</div>
              <span>
                {item.colorName} × {item.quantity}
              </span>
            </div>
          </div>
        ))}
      </div>

      {(order.promoCode || order.coinsRedeemed > 0 || order.coinsEarned > 0) && (
        <div className="order-rewards-strip tabular">
          {order.promoCode && (
            <span>Promo: {order.promoCode}</span>
          )}
          {order.coinsRedeemed > 0 && (
            <span className="coin-chip-redeem">
              Saved {formatINR(order.coinsDiscount)} ({order.coinsRedeemed} coins)
            </span>
          )}
          {order.coinsEarned > 0 && (
            <span className="coin-chip-earn">
              +{order.coinsEarned} coins earned
            </span>
          )}
        </div>
      )}
    </div>
  );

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

        <div className="portal-header">
          <div className="portal-identity">
            <div className="portal-avatar">{initials || 'U'}</div>
            <div>
              <div className="portal-eyebrow">Customer Account</div>
              <h1 className="portal-title">{currentUser.name}</h1>
              <p className="portal-sub">
                {currentUser.email} · Member since {currentUser.joined || '2026'}
              </p>
            </div>
          </div>

          <div className="portal-header-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={openOffers}
            >
              <CoinIcon size={15} />
              <span className="tabular">{userCoins} Coins</span>
            </button>
            {currentUser.role === 'admin' && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setView('admin')}
              >
                Admin Portal
              </button>
            )}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => openSettings('profile')}
            >
              <SettingsIcon size={15} />
              Settings
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={logout}
            >
              <LogOutIcon size={15} />
              Sign Out
            </button>
          </div>
        </div>

        <SectionDrawer
          buttonLabel="Account Menu"
          title={currentUser.name}
          subtitle={`${userCoins} Sound Coins`}
          avatar={
            <div className="portal-avatar" style={{ width: 34, height: 34, fontSize: 12 }}>
              {initials || 'U'}
            </div>
          }
          items={TABS}
          activeId={accountTab}
          onSelect={setAccountTab}
        />

        <div className="settings-panel">

        {/* OVERVIEW TAB */}
        {accountTab === 'overview' && (
          <>
            <div className="kpi-grid">
              <button
                type="button"
                className="kpi-card kpi-card-btn"
                onClick={() => setAccountTab('orders')}
              >
                <div className="kpi-label">
                  <PackageIcon size={14} />
                  Orders
                </div>
                <div className="kpi-value tabular">{userOrders.length}</div>
                <div className="kpi-hint">View order history</div>
              </button>
              <button
                type="button"
                className="kpi-card kpi-card-btn"
                onClick={() => setAccountTab('coins')}
              >
                <div className="kpi-label">
                  <CoinIcon size={14} />
                  Sound Coins
                </div>
                <div className="kpi-value tabular">{userCoins}</div>
                <div className="kpi-hint">Worth {formatINR(userCoins)} off</div>
              </button>
              <button
                type="button"
                className="kpi-card kpi-card-btn"
                onClick={() => setWishlistOpen(true)}
              >
                <div className="kpi-label">
                  <HeartIcon size={14} />
                  Wishlist
                </div>
                <div className="kpi-value tabular">{wishlist.length}</div>
                <div className="kpi-hint">Saved products</div>
              </button>
              <button
                type="button"
                className="kpi-card kpi-card-btn"
                onClick={() => setBagOpen(true)}
              >
                <div className="kpi-label">
                  <BagIcon size={14} />
                  Shopping Bag
                </div>
                <div className="kpi-value tabular">{bagCount}</div>
                <div className="kpi-hint">Ready to checkout</div>
              </button>
            </div>

            <div className="account-overview-grid">
              <div className="portal-card">
                <div className="portal-card-head">
                  <h2>Recent Orders</h2>
                  <button
                    type="button"
                    className="text-link"
                    onClick={() => setAccountTab('orders')}
                  >
                    View all
                  </button>
                </div>
                {userOrders.length === 0 ? (
                  <div className="portal-empty">
                    <p>You have not placed any orders yet.</p>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => jumpToCatalog('all', false)}
                    >
                      Explore Products
                    </button>
                  </div>
                ) : (
                  <div className="order-list">
                    {userOrders.slice(0, 2).map(renderOrderCard)}
                  </div>
                )}
              </div>

              <div className="account-side-stack">
                <div className="portal-card">
                  <div className="portal-card-head">
                    <h2>Default Address</h2>
                    <button
                      type="button"
                      className="text-link"
                      onClick={() => setAccountTab('addresses')}
                    >
                      Manage
                    </button>
                  </div>
                  {userAddresses.length === 0 ? (
                    <p className="table-sub">No saved delivery address yet.</p>
                  ) : (
                    (() => {
                      const def =
                        userAddresses.find((a) => a.isDefault) ||
                        userAddresses[0];
                      return (
                        <div className="compact-info">
                          <strong>
                            {def.fullName} ({def.label})
                          </strong>
                          <span>{def.address}</span>
                          <span>
                            {def.city}, {def.state} — {def.pincode}
                          </span>
                          <span>Phone: {def.phone}</span>
                        </div>
                      );
                    })()
                  )}
                </div>

                <div className="portal-card">
                  <div className="portal-card-head">
                    <h2>Default Payment Mode</h2>
                    <button
                      type="button"
                      className="text-link"
                      onClick={() => setAccountTab('payments')}
                    >
                      Manage
                    </button>
                  </div>
                  {userPaymentMethods.length === 0 ? (
                    <p className="table-sub">No saved payment method yet.</p>
                  ) : (
                    (() => {
                      const def =
                        userPaymentMethods.find((p) => p.isDefault) ||
                        userPaymentMethods[0];
                      return (
                        <div className="compact-info">
                          <strong>{def.label}</strong>
                          <span>
                            {def.type === 'card'
                              ? `${def.cardBrand} ending •••• ${def.last4} · Exp ${def.expiry}`
                              : def.type === 'upi'
                              ? `UPI: ${def.upiId}`
                              : 'Cash on Delivery'}
                          </span>
                        </div>
                      );
                    })()
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {/* ORDERS TAB */}
        {accountTab === 'orders' && (
          <div className="portal-card">
            <div className="portal-card-head">
              <h2>Order History ({userOrders.length})</h2>
              <button
                type="button"
                className="text-link"
                onClick={() => jumpToCatalog('all', false)}
              >
                Continue Shopping
              </button>
            </div>
            {userOrders.length === 0 ? (
              <div className="portal-empty">
                <p>You have not placed any orders yet.</p>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => jumpToCatalog('all', false)}
                >
                  Shop Catalog
                </button>
              </div>
            ) : (
              <div className="order-list">{userOrders.map(renderOrderCard)}</div>
            )}
          </div>
        )}

        {/* NOISE COINS TAB */}
        {accountTab === 'coins' && (
          <div className="portal-card">
            <div className="portal-card-head">
              <div>
                <h2>Sound Coins Wallet</h2>
                <p className="portal-card-sub">
                  Earn {Math.round(COINS_EARN_RATE * 100)}% back on orders &amp; +{COINS_REVIEW_REWARD} per review.
                  Redeem up to {Math.round(COINS_MAX_REDEEM_PERCENT * 100)}% of your next order.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={openOffers}
              >
                View Offers
              </button>
            </div>

            <div className="kpi-grid kpi-grid-3" style={{ marginBottom: 24 }}>
              <div className="kpi-card">
                <div className="kpi-label">Available Balance</div>
                <div className="kpi-value tabular">{userCoins} Coins</div>
                <div className="kpi-hint">1 Coin = ₹1 instant savings</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">Cash Value</div>
                <div className="kpi-value tabular">{formatINR(userCoins)}</div>
                <div className="kpi-hint">Usable at bag &amp; checkout</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">Lifetime Earned</div>
                <div className="kpi-value tabular">
                  {userCoinLedger
                    .filter((c) => c.amount > 0)
                    .reduce((s, c) => s + c.amount, 0)}
                </div>
                <div className="kpi-hint">From orders, bonus &amp; reviews</div>
              </div>
            </div>

            {userCoinLedger.length === 0 ? (
              <div className="portal-empty">
                <p>No coin transactions recorded yet.</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Description</th>
                      <th>Type</th>
                      <th style={{ textAlign: 'right' }}>Coins</th>
                    </tr>
                  </thead>
                  <tbody>
                    {userCoinLedger.map((entry) => (
                      <tr key={entry.id}>
                        <td>{entry.date}</td>
                        <td>{entry.label}</td>
                        <td>
                          <span
                            className={`status-pill ${
                              entry.amount >= 0
                                ? 'status-delivered'
                                : 'status-sale'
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

        {/* ADDRESSES TAB */}
        {accountTab === 'addresses' && (
          <div className="portal-card">
            <div className="portal-card-head">
              <div>
                <h2>Saved Delivery Addresses</h2>
                <p className="portal-card-sub">
                  Pick from these addresses during checkout for one-click fill.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  if (showAddrForm && !editingAddrId) {
                    resetAddrForm();
                  } else {
                    resetAddrForm();
                    setShowAddrForm(true);
                  }
                }}
              >
                <PlusIcon size={14} />
                {showAddrForm && !editingAddrId ? 'Cancel' : 'Add Address'}
              </button>
            </div>

            {showAddrForm && (
              <form className="sub-form-card" onSubmit={handleSaveAddress}>
                <h3>{editingAddrId ? 'Edit Address' : 'New Delivery Address'}</h3>
                {addrError && (
                  <div className="auth-alert auth-alert-error">{addrError}</div>
                )}
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="addr-label">Label</label>
                    <select
                      id="addr-label"
                      value={addrForm.label}
                      onChange={(e) =>
                        setAddrForm((f) => ({ ...f, label: e.target.value }))
                      }
                    >
                      <option value="Home">Home</option>
                      <option value="Work">Work</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="addr-name">Recipient Name</label>
                    <input
                      id="addr-name"
                      type="text"
                      value={addrForm.fullName}
                      onChange={(e) =>
                        setAddrForm((f) => ({ ...f, fullName: e.target.value }))
                      }
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="addr-phone">Mobile Number</label>
                    <input
                      id="addr-phone"
                      type="tel"
                      placeholder="9876543210"
                      value={addrForm.phone}
                      onChange={(e) =>
                        setAddrForm((f) => ({ ...f, phone: e.target.value }))
                      }
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="addr-pin">PIN Code</label>
                    <input
                      id="addr-pin"
                      type="text"
                      maxLength={6}
                      placeholder="560038"
                      value={addrForm.pincode}
                      onChange={(e) =>
                        setAddrForm((f) => ({ ...f, pincode: e.target.value }))
                      }
                    />
                  </div>
                  <div className="field field-full">
                    <label htmlFor="addr-street">Street Address &amp; Landmark</label>
                    <input
                      id="addr-street"
                      type="text"
                      placeholder="House/Apt, Street, Area"
                      value={addrForm.address}
                      onChange={(e) =>
                        setAddrForm((f) => ({ ...f, address: e.target.value }))
                      }
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="addr-city">City</label>
                    <input
                      id="addr-city"
                      type="text"
                      value={addrForm.city}
                      onChange={(e) =>
                        setAddrForm((f) => ({ ...f, city: e.target.value }))
                      }
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="addr-state">State</label>
                    <input
                      id="addr-state"
                      type="text"
                      value={addrForm.state}
                      onChange={(e) =>
                        setAddrForm((f) => ({ ...f, state: e.target.value }))
                      }
                    />
                  </div>
                </div>
                <div className="sub-form-foot">
                  <label className="auth-checkbox">
                    <input
                      type="checkbox"
                      checked={addrForm.isDefault}
                      onChange={(e) =>
                        setAddrForm((f) => ({
                          ...f,
                          isDefault: e.target.checked,
                        }))
                      }
                    />
                    <span>Set as default delivery address</span>
                  </label>
                  <div className="sub-form-btns">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={resetAddrForm}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary btn-sm">
                      Save Address
                    </button>
                  </div>
                </div>
              </form>
            )}

            {userAddresses.length === 0 ? (
              <div className="portal-empty">
                <p>No saved addresses yet. Add one for faster checkout.</p>
              </div>
            ) : (
              <div className="saved-cards-grid">
                {userAddresses.map((addr) => (
                  <article
                    key={addr.id}
                    className={`saved-item-card${addr.isDefault ? ' is-default' : ''}`}
                  >
                    <div className="saved-item-top">
                      <span className="status-pill status-processing">
                        {addr.label}
                      </span>
                      {addr.isDefault && (
                        <span className="status-pill status-delivered">
                          Default
                        </span>
                      )}
                    </div>
                    <div className="compact-info" style={{ margin: '12px 0' }}>
                      <strong>{addr.fullName}</strong>
                      <span>{addr.address}</span>
                      <span>
                        {addr.city}, {addr.state} — {addr.pincode}
                      </span>
                      <span>Mobile: {addr.phone}</span>
                    </div>
                    <div className="saved-item-actions">
                      {!addr.isDefault && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setDefaultAddress(addr.id)}
                        >
                          Set Default
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn-ghost"
                        onClick={() => handleEditAddress(addr)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-ghost"
                        style={{ color: '#b91c1c' }}
                        onClick={() => deleteAddress(addr.id)}
                      >
                        <TrashIcon size={14} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PAYMENTS TAB */}
        {accountTab === 'payments' && (
          <div className="portal-card">
            <div className="portal-card-head">
              <div>
                <h2>Payment Details &amp; Modes</h2>
                <p className="portal-card-sub">
                  Demo storage only: cards are masked to their last 4 digits in
                  browser localStorage.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setShowPayForm((v) => !v);
                  setPayError('');
                }}
              >
                <PlusIcon size={14} />
                {showPayForm ? 'Cancel' : 'Add Payment Mode'}
              </button>
            </div>

            {showPayForm && (
              <form className="sub-form-card" onSubmit={handleSavePayment}>
                <h3>Add Payment Method</h3>
                {payError && (
                  <div className="auth-alert auth-alert-error">{payError}</div>
                )}

                <div className="auth-role-tabs" style={{ marginBottom: 16 }}>
                  {['card', 'upi', 'cod'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`auth-role-tab${payType === t ? ' active' : ''}`}
                      onClick={() => {
                        setPayType(t);
                        setPayError('');
                      }}
                    >
                      {t === 'card'
                        ? 'Card'
                        : t === 'upi'
                        ? 'UPI'
                        : 'Cash on Delivery'}
                    </button>
                  ))}
                </div>

                <div className="form-grid">
                  <div className="field field-full">
                    <label htmlFor="pay-label">Nickname</label>
                    <input
                      id="pay-label"
                      type="text"
                      placeholder={
                        payType === 'card'
                          ? 'e.g. HDFC Visa Card'
                          : payType === 'upi'
                          ? 'e.g. Primary GPay UPI'
                          : 'e.g. Preferred COD'
                      }
                      value={payForm.label}
                      onChange={(e) =>
                        setPayForm((f) => ({ ...f, label: e.target.value }))
                      }
                    />
                  </div>

                  {payType === 'card' && (
                    <>
                      <div className="field field-full">
                        <label htmlFor="pay-holder">Name on Card</label>
                        <input
                          id="pay-holder"
                          type="text"
                          value={payForm.holderName}
                          onChange={(e) =>
                            setPayForm((f) => ({
                              ...f,
                              holderName: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="pay-num">Card Number (demo)</label>
                        <input
                          id="pay-num"
                          type="text"
                          placeholder="4242 4242 4242 4242"
                          value={payForm.cardNumber}
                          onChange={(e) =>
                            setPayForm((f) => ({
                              ...f,
                              cardNumber: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="pay-exp">Expiry (MM/YY)</label>
                        <input
                          id="pay-exp"
                          type="text"
                          maxLength={5}
                          placeholder="09/29"
                          value={payForm.expiry}
                          onChange={(e) =>
                            setPayForm((f) => ({ ...f, expiry: e.target.value }))
                          }
                        />
                      </div>
                    </>
                  )}

                  {payType === 'upi' && (
                    <div className="field field-full">
                      <label htmlFor="pay-upi">UPI ID</label>
                      <input
                        id="pay-upi"
                        type="text"
                        placeholder="name@okaxis"
                        value={payForm.upiId}
                        onChange={(e) =>
                          setPayForm((f) => ({ ...f, upiId: e.target.value }))
                        }
                      />
                    </div>
                  )}
                </div>

                <div className="sub-form-foot">
                  <label className="auth-checkbox">
                    <input
                      type="checkbox"
                      checked={payForm.isDefault}
                      onChange={(e) =>
                        setPayForm((f) => ({ ...f, isDefault: e.target.checked }))
                      }
                    />
                    <span>Set as default payment mode</span>
                  </label>
                  <button type="submit" className="btn btn-primary btn-sm">
                    Save Method
                  </button>
                </div>
              </form>
            )}

            {userPaymentMethods.length === 0 ? (
              <div className="portal-empty">
                <p>No saved payment modes yet.</p>
              </div>
            ) : (
              <div className="saved-cards-grid">
                {userPaymentMethods.map((pm) => (
                  <article
                    key={pm.id}
                    className={`saved-item-card${pm.isDefault ? ' is-default' : ''}`}
                  >
                    <div className="saved-item-top">
                      <span className="status-pill status-processing">
                        {pm.type === 'card'
                          ? pm.cardBrand
                          : pm.type === 'upi'
                          ? 'UPI'
                          : 'COD'}
                      </span>
                      {pm.isDefault && (
                        <span className="status-pill status-delivered">
                          Default
                        </span>
                      )}
                    </div>
                    <div className="compact-info" style={{ margin: '12px 0' }}>
                      <strong>{pm.label}</strong>
                      {pm.type === 'card' && (
                        <>
                          <span className="tabular">•••• •••• •••• {pm.last4}</span>
                          <span>
                            {pm.holderName} · Exp {pm.expiry}
                          </span>
                        </>
                      )}
                      {pm.type === 'upi' && <span>{pm.upiId}</span>}
                      {pm.type === 'cod' && (
                        <span>Pay cash or UPI on delivery</span>
                      )}
                    </div>
                    <div className="saved-item-actions">
                      {!pm.isDefault && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setDefaultPaymentMethod(pm.id)}
                        >
                          Set Default
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn-ghost"
                        style={{ color: '#b91c1c' }}
                        onClick={() => deletePaymentMethod(pm.id)}
                      >
                        <TrashIcon size={14} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SETTINGS TAB */}
        {accountTab === 'settings' && (
          <div className="settings-grid">
            <form className="portal-card" onSubmit={handleSaveProfile}>
              <div className="portal-card-head">
                <h2>Profile Information</h2>
              </div>
              {profileMsg && (
                <div className="auth-alert auth-alert-success" style={{ marginBottom: 14 }}>
                  <CheckIcon size={14} /> {profileMsg}
                </div>
              )}
              <div className="auth-form">
                <div className="field">
                  <label htmlFor="set-name">Full Name</label>
                  <input
                    id="set-name"
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="set-email">Email Address</label>
                  <input
                    id="set-email"
                    type="email"
                    value={currentUser.email}
                    disabled
                  />
                </div>
                <div className="field">
                  <label htmlFor="set-phone">Default Mobile Number</label>
                  <input
                    id="set-phone"
                    type="tel"
                    placeholder="9876543210"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-sm">
                  Save Profile
                </button>
              </div>
            </form>

            <form className="portal-card" onSubmit={handleChangePassword}>
              <div className="portal-card-head">
                <h2>Security &amp; Password</h2>
              </div>
              {pwdStatus.msg && (
                <div
                  className={`auth-alert ${
                    pwdStatus.ok ? 'auth-alert-success' : 'auth-alert-error'
                  }`}
                  style={{ marginBottom: 14 }}
                >
                  {pwdStatus.msg}
                </div>
              )}
              <div className="auth-form">
                <div className="field">
                  <label htmlFor="pwd-curr">Current Password</label>
                  <input
                    id="pwd-curr"
                    type="password"
                    value={pwdForm.currentPassword}
                    onChange={(e) =>
                      setPwdForm((p) => ({ ...p, currentPassword: e.target.value }))
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="pwd-new">New Password</label>
                  <input
                    id="pwd-new"
                    type="password"
                    value={pwdForm.newPassword}
                    onChange={(e) =>
                      setPwdForm((p) => ({ ...p, newPassword: e.target.value }))
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="pwd-confirm">Confirm New Password</label>
                  <input
                    id="pwd-confirm"
                    type="password"
                    value={pwdForm.confirmPassword}
                    onChange={(e) =>
                      setPwdForm((p) => ({ ...p, confirmPassword: e.target.value }))
                    }
                  />
                </div>
                <button type="submit" className="btn btn-secondary btn-sm">
                  Update Password
                </button>
              </div>
            </form>

            <div className="portal-card field-full" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <h2 style={{ margin: '0 0 4px', fontSize: 16 }}>Full Account Settings</h2>
                <p className="portal-card-sub" style={{ margin: 0 }}>
                  Manage profile photo, 2FA, active sessions, shopping preferences, privacy &amp; dark mode.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => openSettings('profile')}
              >
                <SettingsIcon size={15} />
                Open Account Settings
              </button>
            </div>

            <div className="portal-card field-full">
              <div className="portal-card-head">
                <h2>Notifications &amp; Checkout Preferences</h2>
              </div>
              <div className="settings-toggles">
                <label className="toggle-row">
                  <div>
                    <strong>Order &amp; Delivery Updates</strong>
                    <span>Get status alerts for processing, dispatch, and delivery.</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(userSettings.orderUpdates)}
                    onChange={(e) =>
                      updateSettings({ orderUpdates: e.target.checked })
                    }
                  />
                </label>

                <label className="toggle-row">
                  <div>
                    <strong>Offers &amp; Seasonal Sale Alerts</strong>
                    <span>Notifications for coupon drops and member flash sales.</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(userSettings.offerAlerts)}
                    onChange={(e) =>
                      updateSettings({ offerAlerts: e.target.checked })
                    }
                  />
                </label>

                <label className="toggle-row">
                  <div>
                    <strong>Sound Coin Reminders</strong>
                    <span>Show reminders when you have coins ready to redeem.</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(userSettings.coinReminders)}
                    onChange={(e) =>
                      updateSettings({ coinReminders: e.target.checked })
                    }
                  />
                </label>

                <div className="toggle-row">
                  <div>
                    <strong>Preferred Delivery Speed</strong>
                    <span>Pre-selected option when you open checkout.</span>
                  </div>
                  <select
                    className="sort-select"
                    value={userSettings.defaultDelivery || 'standard'}
                    onChange={(e) =>
                      updateSettings({ defaultDelivery: e.target.value })
                    }
                  >
                    <option value="standard">Standard (4–5 days)</option>
                    <option value="express">Express (1–2 days)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}
          </div>
      </div>
    </section>
  );
}
