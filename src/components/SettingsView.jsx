import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useStore } from '../context/StoreContext.jsx';
import SectionDrawer from './SectionDrawer.jsx';
import {
  COINS_EARN_RATE,
  COINS_MAX_REDEEM_PERCENT,
  COINS_REVIEW_REWARD,
  formatINR,
} from '../data/products.js';
import {
  ArrowLeftIcon,
  BellIcon,
  CameraIcon,
  CheckIcon,
  ChevronDownIcon,
  CloseIcon,
  CoinIcon,
  CreditCardIcon,
  DownloadIcon,
  EyeIcon,
  EyeOffIcon,
  HeartIcon,
  HelpIcon,
  LockIcon,
  LogOutIcon,
  MapPinIcon,
  MoonIcon,
  PackageIcon,
  PlusIcon,
  ShieldIcon,
  StarIcon,
  SunIcon,
  TrashIcon,
  UserIcon,
} from './Icons.jsx';

const SECTIONS = [
  { id: 'profile', label: 'My Profile Settings', Icon: UserIcon },
  { id: 'addresses', label: 'Addresses', Icon: MapPinIcon },
  { id: 'privacy-security', label: 'Privacy & Security', Icon: ShieldIcon },
  { id: 'activity', label: 'My Activity', Icon: PackageIcon },
  { id: 'payments-wallets', label: 'Payments & Wallets', Icon: CreditCardIcon },
  { id: 'preferences', label: 'Notifications & Prefs', Icon: BellIcon },
  { id: 'policies', label: 'Terms & Policies', Icon: HelpIcon },
];

const SECTION_ALIAS = {
  security: 'privacy-security',
  privacy: 'privacy-security',
  appearance: 'privacy-security',
  notifications: 'preferences',
  shopping: 'preferences',
  support: 'policies',
};

const SIZE_OPTIONS = ['Compact / S', 'Regular / M', 'Large / L', 'Universal'];
const FINISH_OPTIONS = [
  'Obsidian Black',
  'Graphite Slate',
  'Titanium Grey',
  'Field Olive',
  'Warm Sand',
  'Brushed Silver',
  'Slate Blue',
  'Stone Ash',
];
const PRICE_RANGES = [
  { id: 'any', label: 'Any Price' },
  { id: '0-2000', label: 'Under ₹2,000' },
  { id: '2000-4000', label: '₹2,000 – ₹4,000' },
  { id: '4000-6000', label: '₹4,000 – ₹6,000' },
  { id: '6000+', label: 'Above ₹6,000' },
];

const FAQS = [
  {
    q: 'How do Sound Coins work?',
    a: 'Earn 5 Sound Coins per ₹100 spent on completed orders, +50 coins on signup, and +25 coins per review. Each coin equals ₹1 off your next order (redeemable up to 25% of your payable subtotal).',
  },
  {
    q: 'How long does standard and express delivery take?',
    a: 'Standard delivery takes 4–5 business days and is free above ₹1,999. Express Air Delivery arrives in 1–2 business days for ₹199.',
  },
  {
    q: 'How do I return or replace a product?',
    a: 'Deep Sound offers a 7-day doorstep replacement policy for manufacturing defects or damaged deliveries. Open a support ticket below with your order ID to initiate pickup.',
  },
  {
    q: 'What warranty is included with Deep Sound hardware?',
    a: 'Every Deep Sound Smart Watch, Earbud, Headphone, Speaker, and Fitness Tracker includes a 1-Year Manufacturer Warranty from the date of delivery.',
  },
  {
    q: 'Where are my account settings and saved details stored?',
    a: 'In this frontend demo storefront, all profile data, preferences, addresses, payment modes, and session logs are stored per-user in your browser localStorage rather than on a remote server.',
  },
];

const POLICIES = {
  returns: {
    title: 'Return & Refund Policy',
    body: 'Unused items in original packaging are eligible for replacement or refund within 7 days of delivery. Defective products are replaced free of cost after a quick inspection. Refunds are processed to the original payment method within 5–7 business days. Sound Coins redeemed on a cancelled order are credited back to your wallet.',
  },
  privacy: {
    title: 'Privacy Policy',
    body: 'Deep Sound collects only the profile, shipping, and preference information required to personalize your shopping experience and process orders. You may export a JSON copy of your account data, adjust cookie preferences, or permanently delete your account at any time inside Privacy & Security.',
  },
  terms: {
    title: 'Terms & Conditions',
    body: 'All product prices are listed inclusive of applicable GST. Promo codes cannot be combined unless specified. Demo orders placed on this storefront simulate checkout and do not charge real payment instruments. Warranty coverage applies exclusively to authorized Deep Sound purchases.',
  },
};

export default function SettingsView() {
  const {
    currentUser,
    categories,
    products,
    settingsSection,
    setSettingsSection,
    userSettings,
    userAddresses,
    userPaymentMethods,
    userSessions,
    userSupportTickets,
    userCoins,
    userCoinLedger,
    wishlist,
    orders,
    reviews,
    deleteReview,
    updateProfile,
    changePassword,
    updateSettings,
    siteTheme,
    setSiteTheme,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    addPaymentMethod,
    deletePaymentMethod,
    setDefaultPaymentMethod,
    revokeSession,
    logoutAllDevices,
    deleteAccount,
    submitSupportTicket,
    openLogin,
    openAccount,
    openOffers,
    openProduct,
    jumpToCatalog,
    setWishlistOpen,
    setView,
    showToast,
  } = useStore();

  const fileInputRef = useRef(null);
  const activeSection = SECTION_ALIAS[settingsSection] || settingsSection || 'profile';

  // Profile form state
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    phone: '',
    gender: 'prefer-not',
    dob: '',
    avatar: '',
  });
  const [profileFeedback, setProfileFeedback] = useState({ type: '', msg: '' });

  // Security form state
  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPwds, setShowPwds] = useState(false);
  const [pwdFeedback, setPwdFeedback] = useState({ type: '', msg: '' });

  // Address form state
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [editingAddrId, setEditingAddrId] = useState(null);
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    fullName: '',
    phone: '',
    houseNumber: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
    isDefault: false,
  });
  const [addrFeedback, setAddrFeedback] = useState({ type: '', msg: '' });

  // Payment form state
  const [showPayForm, setShowPayForm] = useState(false);
  const [payType, setPayType] = useState('card');
  const [payForm, setPayForm] = useState({
    label: '',
    holderName: '',
    cardNumber: '',
    expiry: '',
    upiId: '',
    isDefault: false,
  });
  const [payError, setPayError] = useState('');

  // Notifications & Shopping prefs state
  const [notifSaved, setNotifSaved] = useState(false);
  const [prefCategories, setPrefCategories] = useState([]);
  const [prefSizes, setPrefSizes] = useState([]);
  const [prefFinishes, setPrefFinishes] = useState([]);
  const [prefPriceRange, setPrefPriceRange] = useState('any');
  const [prefRecs, setPrefRecs] = useState(true);
  const [prefSaved, setPrefSaved] = useState(false);

  // Help & Policies state
  const [openFaq, setOpenFaq] = useState(0);
  const [activePolicy, setActivePolicy] = useState('returns');
  const [supportForm, setSupportForm] = useState({
    category: 'Order Issue',
    subject: '',
    message: '',
  });
  const [supportFeedback, setSupportFeedback] = useState({ type: '', msg: '' });

  // Confirmation modal state
  const [confirmModal, setConfirmModal] = useState(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  useEffect(() => {
    if (!currentUser) return;
    setProfileForm({
      name: currentUser.name || '',
      email: currentUser.email || '',
      phone: userSettings.phone || '',
      gender: userSettings.gender || 'prefer-not',
      dob: userSettings.dob || '',
      avatar: userSettings.avatar || '',
    });
    setPayForm((p) => ({ ...p, holderName: currentUser.name || '' }));
    setPrefCategories(userSettings.preferredCategories || []);
    setPrefSizes(userSettings.preferredSizes || []);
    setPrefFinishes(userSettings.preferredFinishes || []);
    setPrefPriceRange(userSettings.priceRange || 'any');
    setPrefRecs(Boolean(userSettings.personalizedRecs));
  }, [
    currentUser?.id,
    currentUser?.name,
    currentUser?.email,
    userSettings.phone,
    userSettings.gender,
    userSettings.dob,
    userSettings.avatar,
  ]);

  const matchedProductsCount = useMemo(() => {
    return products.filter((p) => {
      if (prefCategories.length > 0 && !prefCategories.includes(p.category)) {
        return false;
      }
      if (prefPriceRange === '0-2000' && p.price >= 2000) return false;
      if (prefPriceRange === '2000-4000' && (p.price < 2000 || p.price > 4000)) return false;
      if (prefPriceRange === '4000-6000' && (p.price < 4000 || p.price > 6000)) return false;
      if (prefPriceRange === '6000+' && p.price <= 6000) return false;
      return true;
    }).length;
  }, [products, prefCategories, prefPriceRange]);

  if (!currentUser) {
    return (
      <section className="portal-page">
        <div className="container">
          <div className="confirm-card">
            <div className="portal-guard-icon">
              <LockIcon size={22} />
            </div>
            <h1>Sign in to access Account Settings</h1>
            <p>
              Manage your profile, privacy &amp; security, activity, payments &amp;
              wallets, notifications, and policies.
            </p>
            <div className="portal-guard-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => openLogin('user')}
              >
                Go to Login
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setView('store')}
              >
                Back to Store
              </button>
            </div>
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
  const userReviews = reviews.filter((r) => r.userId === currentUser.id);
  const wishlistedItems = wishlist
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean);

  const initials = currentUser.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  // Handlers
  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProfileFeedback({ type: 'error', msg: 'Select a valid image (PNG, JPG, WebP).' });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setProfileFeedback({ type: 'error', msg: 'Image must be smaller than 2 MB.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setProfileForm((f) => ({ ...f, avatar: dataUrl }));
      updateSettings({ avatar: dataUrl });
      setProfileFeedback({ type: 'success', msg: 'Profile photo updated.' });
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (profileForm.phone && !/^\d{10}$/.test(profileForm.phone.replace(/\s+/g, ''))) {
      setProfileFeedback({ type: 'error', msg: 'Enter a valid 10-digit phone number.' });
      return;
    }
    const res = updateProfile(profileForm);
    if (res.ok) {
      setProfileFeedback({ type: 'success', msg: 'Profile information saved.' });
      setEditingProfile(false);
    } else {
      setProfileFeedback({ type: 'error', msg: res.error });
    }
  };

  const handlePasswordRequest = (e) => {
    e.preventDefault();
    setPwdFeedback({ type: '', msg: '' });
    if (!pwdForm.currentPassword) {
      setPwdFeedback({ type: 'error', msg: 'Enter your current password.' });
      return;
    }
    if (pwdForm.newPassword.length < 6) {
      setPwdFeedback({ type: 'error', msg: 'New password must be at least 6 characters.' });
      return;
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      setPwdFeedback({ type: 'error', msg: 'New passwords do not match.' });
      return;
    }
    setConfirmModal({
      type: 'password',
      title: 'Confirm password change',
      description: 'Update your password? You will use the new password next time you sign in.',
    });
  };

  const resetAddrForm = () => {
    setEditingAddrId(null);
    setShowAddrForm(false);
    setAddrFeedback({ type: '', msg: '' });
    setAddrForm({
      label: 'Home',
      fullName: currentUser.name,
      phone: userSettings.phone || '',
      houseNumber: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
      country: 'India',
      isDefault: false,
    });
  };

  const handleEditAddress = (addr) => {
    setEditingAddrId(addr.id);
    setAddrForm({
      label: addr.label || 'Home',
      fullName: addr.fullName || '',
      phone: addr.phone || '',
      houseNumber: addr.houseNumber || '',
      address: addr.address || '',
      city: addr.city || '',
      state: addr.state || '',
      pincode: addr.pincode || '',
      country: addr.country || 'India',
      isDefault: Boolean(addr.isDefault),
    });
    setAddrFeedback({ type: '', msg: '' });
    setShowAddrForm(true);
  };

  const handleSaveAddress = (e) => {
    e.preventDefault();
    if (!addrForm.fullName.trim() || !addrForm.address.trim() || !addrForm.city.trim() || !addrForm.state.trim()) {
      setAddrFeedback({ type: 'error', msg: 'Complete all required address fields.' });
      return;
    }
    if (!/^\d{10}$/.test(addrForm.phone.replace(/\s+/g, ''))) {
      setAddrFeedback({ type: 'error', msg: 'Enter a valid 10-digit phone number.' });
      return;
    }
    if (!/^\d{6}$/.test(addrForm.pincode.trim())) {
      setAddrFeedback({ type: 'error', msg: 'Enter a valid 6-digit PIN code.' });
      return;
    }
    if (editingAddrId) {
      updateAddress(editingAddrId, addrForm);
      setAddrFeedback({ type: 'success', msg: 'Address updated.' });
    } else {
      addAddress(addrForm);
      setAddrFeedback({ type: 'success', msg: 'New delivery address added.' });
    }
    resetAddrForm();
  };

  const handleSavePayment = (e) => {
    e.preventDefault();
    setPayError('');
    if (payType === 'card') {
      const digits = payForm.cardNumber.replace(/\D/g, '');
      if (digits.length < 12) {
        setPayError('Enter a valid card number.');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(payForm.expiry.trim())) {
        setPayError('Use MM/YY expiry format.');
        return;
      }
      const brand = digits.startsWith('4') ? 'Visa' : digits.startsWith('5') ? 'Mastercard' : 'RuPay';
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

  const toggleChip = (setter, item) => {
    setter((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
    setPrefSaved(false);
  };

  const handleSavePreferences = () => {
    updateSettings({
      preferredCategories: prefCategories,
      preferredSizes: prefSizes,
      preferredFinishes: prefFinishes,
      priceRange: prefPriceRange,
      personalizedRecs: prefRecs,
    });
    setPrefSaved(true);
    setTimeout(() => setPrefSaved(false), 3000);
  };

  const handleNotifToggle = (key, val) => {
    updateSettings({ [key]: val });
    setNotifSaved(true);
    setTimeout(() => setNotifSaved(false), 2200);
  };

  const handleDownloadData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      store: 'Deep Sound (Demo)',
      profile: {
        id: currentUser.id,
        name: currentUser.name,
        email: currentUser.email,
        role: currentUser.role,
        joined: currentUser.joined,
        phone: userSettings.phone,
        gender: userSettings.gender,
        dob: userSettings.dob,
      },
      wallet: { balanceCoins: userCoins, ledger: userCoinLedger },
      addresses: userAddresses,
      savedPaymentModes: userPaymentMethods,
      orders: userOrders,
      reviews: userReviews,
      preferences: { ...userSettings, avatar: userSettings.avatar ? '[embedded image omitted]' : '' },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `noise-account-${currentUser.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Account data downloaded as JSON');
  };

  const handleSupportSubmit = (e) => {
    e.preventDefault();
    if (supportForm.subject.trim().length < 4) {
      setSupportFeedback({ type: 'error', msg: 'Enter a subject line (min 4 characters).' });
      return;
    }
    if (supportForm.message.trim().length < 15) {
      setSupportFeedback({ type: 'error', msg: 'Describe your issue in at least 15 characters.' });
      return;
    }
    const tkt = submitSupportTicket(supportForm);
    setSupportFeedback({
      type: 'success',
      msg: `Support ticket ${tkt.id} submitted. Our team will respond via email.`,
    });
    setSupportForm({ category: 'Order Issue', subject: '', message: '' });
  };

  const handleConfirmAction = async () => {
    if (!confirmModal) return;
    if (confirmModal.type === 'password') {
      const res = await changePassword({
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword,
      });
      if (res.ok) {
        setPwdFeedback({ type: 'success', msg: 'Password updated securely.' });
        setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        setPwdFeedback({ type: 'error', msg: res.error });
      }
    } else if (confirmModal.type === 'logoutAll') {
      logoutAllDevices();
    } else if (confirmModal.type === 'deleteAddress') {
      deleteAddress(confirmModal.payload);
    } else if (confirmModal.type === 'deleteAccount') {
      if (deleteConfirmText.trim().toUpperCase() !== 'DELETE') return;
      deleteAccount();
    }
    setDeleteConfirmText('');
    setConfirmModal(null);
  };

  const productCategories = categories.filter((c) => c.id !== 'all');

  return (
    <section className="portal-page settings-page">
      <div className="container">
        <div className="pdp-topbar">
          <button
            type="button"
            className="checkout-back"
            style={{ marginBottom: 0 }}
            onClick={() => openAccount('overview')}
          >
            <ArrowLeftIcon size={15} />
            Back to Account
          </button>
          <span className="table-sub">
            Signed in as <strong>{currentUser.email}</strong>
          </span>
        </div>

        <div className="settings-page-head">
          <h1>Account Settings</h1>
          <p>Manage your account, preferences and privacy.</p>
        </div>

        <SectionDrawer
          buttonLabel="Settings Menu"
          title={currentUser.name}
          subtitle={currentUser.role === 'admin' ? 'Administrator' : 'Member'}
          avatar={
            <div className="settings-chip-avatar" style={{ width: 34, height: 34 }}>
              {profileForm.avatar ? (
                <img src={profileForm.avatar} alt={currentUser.name} />
              ) : (
                initials || 'U'
              )}
            </div>
          }
          items={SECTIONS}
          activeId={activeSection}
          onSelect={setSettingsSection}
        />

        <div className="settings-panel">
            {/* 1. MY PROFILE SETTINGS */}
            {activeSection === 'profile' && (
              <div className="portal-card">
                <div className="portal-card-head">
                  <div>
                    <h2>My Profile Settings</h2>
                    <p className="portal-card-sub">
                      Update your profile picture, personal details, and contact info.
                    </p>
                  </div>
                  {!editingProfile && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setEditingProfile(true);
                        setProfileFeedback({ type: '', msg: '' });
                      }}
                    >
                      Edit Profile
                    </button>
                  )}
                </div>

                {profileFeedback.msg && (
                  <div
                    className={`auth-alert ${
                      profileFeedback.type === 'error' ? 'auth-alert-error' : 'auth-alert-success'
                    }`}
                    style={{ marginBottom: 18 }}
                  >
                    {profileFeedback.msg}
                  </div>
                )}

                <div className="profile-photo-row">
                  <div className="profile-photo-box">
                    {profileForm.avatar ? (
                      <img src={profileForm.avatar} alt={profileForm.name} />
                    ) : (
                      <span>{initials || 'U'}</span>
                    )}
                  </div>
                  <div>
                    <strong>Profile Picture</strong>
                    <p className="table-sub" style={{ margin: '2px 0 10px' }}>
                      PNG, JPG, or WebP up to 2 MB. Stored locally in your browser.
                    </p>
                    <div className="profile-photo-actions">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={handleAvatarUpload}
                      />
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <CameraIcon size={14} />
                        {profileForm.avatar ? 'Change Photo' : 'Upload Photo'}
                      </button>
                      {profileForm.avatar && (
                        <button
                          type="button"
                          className="btn-ghost"
                          onClick={() => {
                            setProfileForm((f) => ({ ...f, avatar: '' }));
                            updateSettings({ avatar: '' });
                            setProfileFeedback({ type: 'success', msg: 'Profile photo removed.' });
                          }}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <form className="form-grid" onSubmit={handleSaveProfile}>
                  <div className="field">
                    <label htmlFor="prof-name">Full Name</label>
                    <input
                      id="prof-name"
                      type="text"
                      disabled={!editingProfile}
                      value={profileForm.name}
                      onChange={(e) => setProfileForm((f) => ({ ...f, name: e.target.value }))}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="prof-email">Email Address</label>
                    <input
                      id="prof-email"
                      type="email"
                      disabled={!editingProfile}
                      value={profileForm.email}
                      onChange={(e) => setProfileForm((f) => ({ ...f, email: e.target.value }))}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="prof-phone">Phone Number</label>
                    <input
                      id="prof-phone"
                      type="tel"
                      disabled={!editingProfile}
                      placeholder="10-digit mobile number"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm((f) => ({ ...f, phone: e.target.value }))}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="prof-gender">Gender</label>
                    <select
                      id="prof-gender"
                      disabled={!editingProfile}
                      value={profileForm.gender}
                      onChange={(e) => setProfileForm((f) => ({ ...f, gender: e.target.value }))}
                    >
                      <option value="prefer-not">Prefer not to say</option>
                      <option value="female">Female</option>
                      <option value="male">Male</option>
                      <option value="non-binary">Non-binary</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="prof-dob">Date of Birth</label>
                    <input
                      id="prof-dob"
                      type="date"
                      disabled={!editingProfile}
                      value={profileForm.dob}
                      onChange={(e) => setProfileForm((f) => ({ ...f, dob: e.target.value }))}
                    />
                  </div>
                  <div className="field">
                    <label>Member Since</label>
                    <input type="text" disabled value={currentUser.joined || '2026'} />
                  </div>

                  {editingProfile && (
                    <div className="field-full settings-form-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          setEditingProfile(false);
                          setProfileFeedback({ type: '', msg: '' });
                        }}
                      >
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-primary btn-sm">
                        <CheckIcon size={14} />
                        Save Changes
                      </button>
                    </div>
                  )}
                </form>
              </div>
            )}

            {/* 2. ADDRESSES */}
            {activeSection === 'addresses' && (
              <div className="portal-card">
                <div className="portal-card-head">
                  <div>
                    <h2>Delivery Addresses</h2>
                    <p className="portal-card-sub">
                      Manage shipping addresses synced with your checkout page.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      if (showAddrForm && !editingAddrId) resetAddrForm();
                      else {
                        resetAddrForm();
                        setShowAddrForm(true);
                      }
                    }}
                  >
                    <PlusIcon size={14} />
                    {showAddrForm && !editingAddrId ? 'Cancel' : 'Add Address'}
                  </button>
                </div>

                {addrFeedback.msg && (
                  <div
                    className={`auth-alert ${
                      addrFeedback.type === 'error' ? 'auth-alert-error' : 'auth-alert-success'
                    }`}
                    style={{ marginBottom: 16 }}
                  >
                    {addrFeedback.msg}
                  </div>
                )}

                {showAddrForm && (
                  <form className="sub-form-card" onSubmit={handleSaveAddress}>
                    <h3>{editingAddrId ? 'Edit Address' : 'Add New Address'}</h3>
                    <div className="form-grid">
                      <div className="field">
                        <label htmlFor="saddr-label">Label</label>
                        <select
                          id="saddr-label"
                          value={addrForm.label}
                          onChange={(e) => setAddrForm((f) => ({ ...f, label: e.target.value }))}
                        >
                          <option value="Home">Home</option>
                          <option value="Work">Work</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div className="field">
                        <label htmlFor="saddr-name">Full Name</label>
                        <input
                          id="saddr-name"
                          type="text"
                          value={addrForm.fullName}
                          onChange={(e) => setAddrForm((f) => ({ ...f, fullName: e.target.value }))}
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="saddr-phone">Phone Number</label>
                        <input
                          id="saddr-phone"
                          type="tel"
                          value={addrForm.phone}
                          onChange={(e) => setAddrForm((f) => ({ ...f, phone: e.target.value }))}
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="saddr-house">House / Flat No.</label>
                        <input
                          id="saddr-house"
                          type="text"
                          value={addrForm.houseNumber}
                          onChange={(e) => setAddrForm((f) => ({ ...f, houseNumber: e.target.value }))}
                        />
                      </div>
                      <div className="field field-full">
                        <label htmlFor="saddr-street">Street / Area / Landmark</label>
                        <input
                          id="saddr-street"
                          type="text"
                          value={addrForm.address}
                          onChange={(e) => setAddrForm((f) => ({ ...f, address: e.target.value }))}
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="saddr-city">City</label>
                        <input
                          id="saddr-city"
                          type="text"
                          value={addrForm.city}
                          onChange={(e) => setAddrForm((f) => ({ ...f, city: e.target.value }))}
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="saddr-state">State</label>
                        <input
                          id="saddr-state"
                          type="text"
                          value={addrForm.state}
                          onChange={(e) => setAddrForm((f) => ({ ...f, state: e.target.value }))}
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="saddr-pin">PIN Code</label>
                        <input
                          id="saddr-pin"
                          type="text"
                          maxLength={6}
                          value={addrForm.pincode}
                          onChange={(e) => setAddrForm((f) => ({ ...f, pincode: e.target.value }))}
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="saddr-country">Country</label>
                        <input
                          id="saddr-country"
                          type="text"
                          value={addrForm.country}
                          onChange={(e) => setAddrForm((f) => ({ ...f, country: e.target.value }))}
                        />
                      </div>
                    </div>
                    <div className="sub-form-foot">
                      <label className="auth-checkbox">
                        <input
                          type="checkbox"
                          checked={addrForm.isDefault}
                          onChange={(e) => setAddrForm((f) => ({ ...f, isDefault: e.target.checked }))}
                        />
                        <span>Set as default delivery address</span>
                      </label>
                      <div className="sub-form-btns">
                        <button type="button" className="btn btn-secondary btn-sm" onClick={resetAddrForm}>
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
                    <p>No saved addresses yet.</p>
                  </div>
                ) : (
                  <div className="saved-cards-grid">
                    {userAddresses.map((addr) => (
                      <article
                        key={addr.id}
                        className={`saved-item-card${addr.isDefault ? ' is-default' : ''}`}
                      >
                        <div className="saved-item-top">
                          <span className="status-pill status-processing">{addr.label}</span>
                          {addr.isDefault && (
                            <span className="status-pill status-delivered">Default</span>
                          )}
                        </div>
                        <div className="compact-info" style={{ margin: '12px 0' }}>
                          <strong>{addr.fullName}</strong>
                          <span>
                            {addr.houseNumber ? `${addr.houseNumber}, ` : ''}
                            {addr.address}
                          </span>
                          <span>
                            {addr.city}, {addr.state} — {addr.pincode}
                          </span>
                          <span>{addr.country || 'India'} · {addr.phone}</span>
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
                          <button type="button" className="btn-ghost" onClick={() => handleEditAddress(addr)}>
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn-ghost"
                            style={{ color: '#b91c1c' }}
                            onClick={() =>
                              setConfirmModal({
                                type: 'deleteAddress',
                                payload: addr.id,
                                title: 'Delete this address?',
                                description: `Remove "${addr.label} — ${addr.city}" from your saved addresses?`,
                              })
                            }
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

            {/* 3. PRIVACY & SECURITY (GROUPED: Security + Privacy + Appearance) */}
            {activeSection === 'privacy-security' && (
              <div className="settings-stack">
                {/* Appearance grouped here */}
                <div className="portal-card">
                  <div className="portal-card-head">
                    <div>
                      <h2>Appearance &amp; Display</h2>
                      <p className="portal-card-sub">
                        Switch between Light and Dark mode, language, and currency.
                      </p>
                    </div>
                  </div>

                  <div className="pref-group">
                    <div className="pref-label">Theme Mode</div>
                    <div className="theme-picker-grid theme-picker-grid-3">
                      <button
                        type="button"
                        className={`theme-card${siteTheme === 'christmas' ? ' selected' : ''}`}
                        onClick={() => setSiteTheme('christmas')}
                      >
                        <div className="theme-swatch theme-swatch-xmas" />
                        <div className="theme-card-foot">
                          <strong>Christmas Offer</strong>
                        </div>
                      </button>

                      <button
                        type="button"
                        className={`theme-card${siteTheme === 'light' ? ' selected' : ''}`}
                        onClick={() => setSiteTheme('light')}
                      >
                        <div className="theme-swatch theme-swatch-light" />
                        <div className="theme-card-foot">
                          <SunIcon size={16} />
                          <strong>Light Mode</strong>
                        </div>
                      </button>

                      <button
                        type="button"
                        className={`theme-card${siteTheme === 'dark' ? ' selected' : ''}`}
                        onClick={() => setSiteTheme('dark')}
                      >
                        <div className="theme-swatch theme-swatch-dark" />
                        <div className="theme-card-foot">
                          <MoonIcon size={16} />
                          <strong>Dark Mode</strong>
                        </div>
                      </button>
                    </div>
                  </div>

                  <div className="form-grid">
                    <div className="field">
                      <label htmlFor="app-lang">Language</label>
                      <select
                        id="app-lang"
                        value={userSettings.language || 'en-IN'}
                        onChange={(e) => updateSettings({ language: e.target.value })}
                      >
                        <option value="en-IN">English (India)</option>
                        <option value="hi-IN">हिन्दी (Hindi)</option>
                        <option value="ta-IN">தமிழ் (Tamil)</option>
                        <option value="te-IN">తెలుగు (Telugu)</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="app-currency">Currency</label>
                      <select
                        id="app-currency"
                        value={userSettings.currency || 'INR'}
                        onChange={(e) => updateSettings({ currency: e.target.value })}
                      >
                        <option value="INR">INR (₹) — Indian Rupee</option>
                        <option value="USD">USD ($) — US Dollar</option>
                        <option value="EUR">EUR (€) — Euro</option>
                        <option value="GBP">GBP (£) — British Pound</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Security: Password + 2FA + Sessions */}
                <div className="portal-card">
                  <div className="portal-card-head">
                    <div>
                      <h2>Security &amp; Password</h2>
                      <p className="portal-card-sub">
                        Update your password and enable two-factor authentication.
                      </p>
                    </div>
                  </div>

                  {pwdFeedback.msg && (
                    <div
                      className={`auth-alert ${
                        pwdFeedback.type === 'error' ? 'auth-alert-error' : 'auth-alert-success'
                      }`}
                      style={{ marginBottom: 16 }}
                    >
                      {pwdFeedback.msg}
                    </div>
                  )}

                  <form className="form-grid" onSubmit={handlePasswordRequest}>
                    <div className="field field-full">
                      <label htmlFor="sec-curr">Current Password</label>
                      <div className="password-wrap">
                        <input
                          id="sec-curr"
                          type={showPwds ? 'text' : 'password'}
                          value={pwdForm.currentPassword}
                          onChange={(e) =>
                            setPwdForm((p) => ({ ...p, currentPassword: e.target.value }))
                          }
                        />
                        <button
                          type="button"
                          className="password-toggle"
                          aria-label={showPwds ? 'Hide passwords' : 'Show passwords'}
                          onClick={() => setShowPwds((v) => !v)}
                        >
                          {showPwds ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
                        </button>
                      </div>
                    </div>
                    <div className="field">
                      <label htmlFor="sec-new">New Password</label>
                      <input
                        id="sec-new"
                        type={showPwds ? 'text' : 'password'}
                        value={pwdForm.newPassword}
                        onChange={(e) => setPwdForm((p) => ({ ...p, newPassword: e.target.value }))}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="sec-confirm">Confirm New Password</label>
                      <input
                        id="sec-confirm"
                        type={showPwds ? 'text' : 'password'}
                        value={pwdForm.confirmPassword}
                        onChange={(e) => setPwdForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                      />
                    </div>
                    <div className="field-full">
                      <button type="submit" className="btn btn-primary btn-sm">
                        <LockIcon size={14} />
                        Update Password
                      </button>
                    </div>
                  </form>

                  <div className="toggle-row" style={{ marginTop: 20, paddingTop: 18, borderTop: '1px solid var(--border)', borderBottom: 'none', paddingBottom: 0 }}>
                    <div>
                      <strong>Two-Factor Authentication (2FA)</strong>
                      <span>Add an extra verification step on sign-in (demo toggle).</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(userSettings.twoFactorEnabled)}
                      onChange={(e) => updateSettings({ twoFactorEnabled: e.target.checked })}
                    />
                  </div>
                </div>

                {/* Active Sessions */}
                <div className="portal-card">
                  <div className="portal-card-head">
                    <div>
                      <h2>Active Sessions &amp; Login Activity</h2>
                      <p className="portal-card-sub">Manage browsers signed in to your account.</p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ color: '#b91c1c', borderColor: '#fecaca' }}
                      onClick={() =>
                        setConfirmModal({
                          type: 'logoutAll',
                          title: 'Log out from all devices?',
                          description: 'This clears all active sessions and signs you out immediately.',
                        })
                      }
                    >
                      <LogOutIcon size={14} />
                      Logout All Devices
                    </button>
                  </div>
                  <div className="session-list">
                    {userSessions.map((sess) => (
                      <div key={sess.id} className="session-row">
                        <div>
                          <div className="session-title">
                            <strong>{sess.device}</strong>
                            {sess.current && (
                              <span className="status-pill status-delivered">This Device</span>
                            )}
                          </div>
                          <span className="table-sub">
                            {sess.location} · {sess.time}
                          </span>
                        </div>
                        {!sess.current && (
                          <button type="button" className="btn-ghost" onClick={() => revokeSession(sess.id)}>
                            Revoke
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Privacy Data & Cookies */}
                <div className="portal-card">
                  <div className="portal-card-head">
                    <div>
                      <h2>Privacy, Personal Data &amp; Cookies</h2>
                      <p className="portal-card-sub">
                        Control data usage, cookie permissions, and export your account copy.
                      </p>
                    </div>
                  </div>
                  <div className="settings-toggles">
                    <label className="toggle-row">
                      <div>
                        <strong>Storefront Analytics Data</strong>
                        <span>Help improve product discovery and search accuracy.</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={Boolean(userSettings.analyticsData)}
                        onChange={(e) => updateSettings({ analyticsData: e.target.checked })}
                      />
                    </label>
                    <label className="toggle-row">
                      <div>
                        <strong>Personalized Marketing Data</strong>
                        <span>Allow tailored coupon offers based on order history.</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={Boolean(userSettings.marketingData)}
                        onChange={(e) => updateSettings({ marketingData: e.target.checked })}
                      />
                    </label>
                    <div className="toggle-row">
                      <div>
                        <strong>Essential Cookies</strong>
                        <span>Required for bag, checkout, and login state.</span>
                      </div>
                      <span className="status-pill status-delivered">Always On</span>
                    </div>
                    <label className="toggle-row">
                      <div>
                        <strong>Functional Cookies</strong>
                        <span>Remember selected theme, currency, and language.</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={Boolean(userSettings.cookieFunctional)}
                        onChange={(e) => updateSettings({ cookieFunctional: e.target.checked })}
                      />
                    </label>
                    <label className="toggle-row">
                      <div>
                        <strong>Analytics &amp; Marketing Cookies</strong>
                        <span>Measure popular categories and display relevant deals.</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={Boolean(userSettings.cookieAnalytics)}
                        onChange={(e) =>
                          updateSettings({
                            cookieAnalytics: e.target.checked,
                            cookieMarketing: e.target.checked,
                          })
                        }
                      />
                    </label>
                  </div>

                  <div className="privacy-download-row">
                    <div>
                      <strong>Download Account Information</strong>
                      <span className="table-sub">
                        Export profile, orders, Sound Coins, addresses, and reviews as JSON.
                      </span>
                    </div>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={handleDownloadData}>
                      <DownloadIcon size={15} />
                      Download JSON
                    </button>
                  </div>
                </div>

                {/* Danger Zone */}
                <div className="portal-card danger-zone-card">
                  <div className="portal-card-head">
                    <div>
                      <h2>Delete Account</h2>
                      <p className="portal-card-sub">
                        Permanently remove your account and all saved data from this browser.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => {
                        setDeleteConfirmText('');
                        setConfirmModal({
                          type: 'deleteAccount',
                          title: 'Delete your account permanently?',
                          description: 'This action cannot be undone. Type DELETE below to confirm.',
                        });
                      }}
                    >
                      <TrashIcon size={14} />
                      Delete Account
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 4. MY ACTIVITY */}
            {activeSection === 'activity' && (
              <div className="settings-stack">
                <div className="kpi-grid kpi-grid-3">
                  <div className="kpi-card">
                    <div className="kpi-label">Orders Placed</div>
                    <div className="kpi-value tabular">{userOrders.length}</div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-label">Reviews Written</div>
                    <div className="kpi-value tabular">{userReviews.length}</div>
                  </div>
                  <button
                    type="button"
                    className="kpi-card kpi-card-btn"
                    onClick={() => setWishlistOpen(true)}
                  >
                    <div className="kpi-label">
                      <HeartIcon size={14} />
                      Saved Wishlist
                    </div>
                    <div className="kpi-value tabular">{wishlistedItems.length}</div>
                  </button>
                </div>

                <div className="portal-card">
                  <div className="portal-card-head">
                    <h2>Recent Orders</h2>
                    <button
                      type="button"
                      className="text-link"
                      onClick={() => openAccount('orders')}
                    >
                      Open Order History
                    </button>
                  </div>
                  {userOrders.length === 0 ? (
                    <div className="portal-empty">
                      <p>No orders placed yet.</p>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => jumpToCatalog('all', false)}>
                        Browse Store
                      </button>
                    </div>
                  ) : (
                    <div className="session-list">
                      {userOrders.slice(0, 5).map((o) => (
                        <div key={o.id} className="session-row">
                          <div>
                            <strong className="tabular">{o.id}</strong>
                            <span className="table-sub">
                              {o.date} · {o.items.reduce((s, i) => s + i.quantity, 0)} item(s)
                            </span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span className={`status-pill status-${(o.status || 'Processing').toLowerCase()}`}>
                              {o.status || 'Processing'}
                            </span>
                            <strong className="tabular">{formatINR(o.total)}</strong>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="portal-card">
                  <div className="portal-card-head">
                    <h2>My Reviews ({userReviews.length})</h2>
                  </div>
                  {userReviews.length === 0 ? (
                    <p className="table-sub">
                      You have not posted any reviews yet. Write a review on any product page to earn +25 Sound Coins.
                    </p>
                  ) : (
                    <div className="session-list">
                      {userReviews.map((rev) => {
                        const prod = products.find((p) => p.id === rev.productId);
                        return (
                          <div key={rev.id} className="session-row">
                            <div>
                              <button
                                type="button"
                                className="bar-cat-btn"
                                onClick={() => prod && openProduct(prod.id)}
                              >
                                {prod ? prod.name : rev.productId}
                              </button>
                              <div className="review-stars" style={{ marginTop: 4 }}>
                                <span className="product-rating">
                                  <StarIcon size={12} /> {rev.rating}.0
                                </span>
                                <span className="table-sub">{rev.title} · {rev.date}</span>
                              </div>
                            </div>
                            <button
                              type="button"
                              className="btn-ghost"
                              style={{ color: '#b91c1c' }}
                              aria-label="Delete review"
                              onClick={() => deleteReview(rev.id)}
                            >
                              <TrashIcon size={14} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="portal-card">
                  <div className="portal-card-head">
                    <h2>Recent Login Activity</h2>
                  </div>
                  <div className="session-list">
                    {userSessions.map((sess) => (
                      <div key={sess.id} className="session-row">
                        <div>
                          <strong>{sess.device}</strong>
                          <span className="table-sub">
                            {sess.location} · {sess.time}
                          </span>
                        </div>
                        {sess.current && (
                          <span className="status-pill status-delivered">Active</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 5. PAYMENTS & WALLETS */}
            {activeSection === 'payments-wallets' && (
              <div className="settings-stack">
                <div className="portal-card">
                  <div className="portal-card-head">
                    <div>
                      <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <CoinIcon size={18} />
                        Sound Coins Wallet
                      </h2>
                      <p className="portal-card-sub">
                        Earn {Math.round(COINS_EARN_RATE * 100)}% back on orders &amp; +{COINS_REVIEW_REWARD} per review. Redeem up to {Math.round(COINS_MAX_REDEEM_PERCENT * 100)}% of your next order.
                      </p>
                    </div>
                    <button type="button" className="btn btn-primary btn-sm" onClick={openOffers}>
                      Offers &amp; Coupons
                    </button>
                  </div>

                  <div className="kpi-grid kpi-grid-3" style={{ marginBottom: 18 }}>
                    <div className="kpi-card">
                      <div className="kpi-label">Available Coins</div>
                      <div className="kpi-value tabular">{userCoins}</div>
                    </div>
                    <div className="kpi-card">
                      <div className="kpi-label">Cash Value</div>
                      <div className="kpi-value tabular">{formatINR(userCoins)}</div>
                    </div>
                    <div className="kpi-card">
                      <div className="kpi-label">Transactions</div>
                      <div className="kpi-value tabular">{userCoinLedger.length}</div>
                    </div>
                  </div>

                  {userCoinLedger.length > 0 && (
                    <div className="session-list">
                      {userCoinLedger.slice(0, 5).map((entry) => (
                        <div key={entry.id} className="session-row">
                          <div>
                            <strong>{entry.label}</strong>
                            <span className="table-sub">{entry.date} · {entry.type}</span>
                          </div>
                          <strong
                            className="tabular"
                            style={{ color: entry.amount >= 0 ? 'var(--success)' : 'var(--sale)' }}
                          >
                            {entry.amount >= 0 ? `+${entry.amount}` : entry.amount}
                          </strong>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="portal-card">
                  <div className="portal-card-head">
                    <div>
                      <h2>Saved Payment Methods</h2>
                      <p className="portal-card-sub">
                        Demo storage only: cards are masked to the last 4 digits.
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
                      {payError && (
                        <div className="auth-alert auth-alert-error" style={{ marginBottom: 12 }}>
                          {payError}
                        </div>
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
                            {t === 'card' ? 'Card' : t === 'upi' ? 'UPI' : 'Cash on Delivery'}
                          </button>
                        ))}
                      </div>
                      <div className="form-grid">
                        <div className="field field-full">
                          <label htmlFor="spay-label">Nickname</label>
                          <input
                            id="spay-label"
                            type="text"
                            placeholder={payType === 'card' ? 'HDFC Visa Card' : payType === 'upi' ? 'Primary UPI' : 'Preferred COD'}
                            value={payForm.label}
                            onChange={(e) => setPayForm((f) => ({ ...f, label: e.target.value }))}
                          />
                        </div>
                        {payType === 'card' && (
                          <>
                            <div className="field field-full">
                              <label htmlFor="spay-holder">Name on Card</label>
                              <input
                                id="spay-holder"
                                type="text"
                                value={payForm.holderName}
                                onChange={(e) => setPayForm((f) => ({ ...f, holderName: e.target.value }))}
                              />
                            </div>
                            <div className="field">
                              <label htmlFor="spay-num">Card Number (demo)</label>
                              <input
                                id="spay-num"
                                type="text"
                                placeholder="4242 4242 4242 4242"
                                value={payForm.cardNumber}
                                onChange={(e) => setPayForm((f) => ({ ...f, cardNumber: e.target.value }))}
                              />
                            </div>
                            <div className="field">
                              <label htmlFor="spay-exp">Expiry (MM/YY)</label>
                              <input
                                id="spay-exp"
                                type="text"
                                maxLength={5}
                                placeholder="09/29"
                                value={payForm.expiry}
                                onChange={(e) => setPayForm((f) => ({ ...f, expiry: e.target.value }))}
                              />
                            </div>
                          </>
                        )}
                        {payType === 'upi' && (
                          <div className="field field-full">
                            <label htmlFor="spay-upi">UPI ID</label>
                            <input
                              id="spay-upi"
                              type="text"
                              placeholder="name@okaxis"
                              value={payForm.upiId}
                              onChange={(e) => setPayForm((f) => ({ ...f, upiId: e.target.value }))}
                            />
                          </div>
                        )}
                      </div>
                      <div className="sub-form-foot">
                        <label className="auth-checkbox">
                          <input
                            type="checkbox"
                            checked={payForm.isDefault}
                            onChange={(e) => setPayForm((f) => ({ ...f, isDefault: e.target.checked }))}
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
                    <p className="table-sub">No saved payment modes yet.</p>
                  ) : (
                    <div className="saved-cards-grid">
                      {userPaymentMethods.map((pm) => (
                        <article
                          key={pm.id}
                          className={`saved-item-card${pm.isDefault ? ' is-default' : ''}`}
                        >
                          <div className="saved-item-top">
                            <span className="status-pill status-processing">
                              {pm.type === 'card' ? pm.cardBrand : pm.type === 'upi' ? 'UPI' : 'COD'}
                            </span>
                            {pm.isDefault && (
                              <span className="status-pill status-delivered">Default</span>
                            )}
                          </div>
                          <div className="compact-info" style={{ margin: '12px 0' }}>
                            <strong>{pm.label}</strong>
                            {pm.type === 'card' && (
                              <span className="tabular">
                                •••• {pm.last4} · Exp {pm.expiry}
                              </span>
                            )}
                            {pm.type === 'upi' && <span>{pm.upiId}</span>}
                            {pm.type === 'cod' && <span>Pay on delivery</span>}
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
              </div>
            )}

            {/* 6. NOTIFICATIONS & SHOPPING PREFERENCES */}
            {activeSection === 'preferences' && (
              <div className="settings-stack">
                <div className="portal-card">
                  <div className="portal-card-head">
                    <div>
                      <h2>Notification Settings</h2>
                      <p className="portal-card-sub">
                        Choose which order, offer, and channel alerts you receive.
                      </p>
                    </div>
                    {notifSaved && <span className="status-pill status-delivered">Saved</span>}
                  </div>
                  <div className="settings-toggles">
                    {[
                      ['orderUpdates', 'Order Updates', 'Status updates when orders are confirmed or processed.'],
                      ['deliveryNotifications', 'Delivery Notifications', 'Dispatch tracking and out-for-delivery alerts.'],
                      ['offerAlerts', 'Promotional Offers', 'Coupon drops and Sound Coin bonus campaigns.'],
                      ['newArrivals', 'New Arrivals', 'Launches for wearables and personal audio.'],
                      ['saleNotifications', 'Discount & Sale Notifications', 'Flash sales and seasonal markdown alerts.'],
                      ['emailNotifications', 'Email Notifications', 'Send enabled alerts and invoices via email.'],
                      ['smsNotifications', 'SMS Notifications', 'Urgent order and delivery updates via SMS.'],
                    ].map(([key, title, desc]) => (
                      <label key={key} className="toggle-row">
                        <div>
                          <strong>{title}</strong>
                          <span>{desc}</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={Boolean(userSettings[key])}
                          onChange={(e) => handleNotifToggle(key, e.target.checked)}
                        />
                      </label>
                    ))}
                  </div>
                </div>

                <div className="portal-card">
                  <div className="portal-card-head">
                    <div>
                      <h2>Shopping Preferences</h2>
                      <p className="portal-card-sub">
                        Tailor product recommendations to your categories, fit, and budget.
                      </p>
                    </div>
                    {prefSaved && <span className="status-pill status-delivered">Saved</span>}
                  </div>

                  <div className="pref-group">
                    <div className="pref-label">Preferred Categories</div>
                    <div className="pref-chips">
                      {productCategories.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          className={`pill${prefCategories.includes(cat.id) ? ' active' : ''}`}
                          onClick={() => toggleChip(setPrefCategories, cat.id)}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pref-group">
                    <div className="pref-label">Preferred Strap / Fit Sizes</div>
                    <div className="pref-chips">
                      {SIZE_OPTIONS.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          className={`pill${prefSizes.includes(sz) ? ' active' : ''}`}
                          onClick={() => toggleChip(setPrefSizes, sz)}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pref-group">
                    <div className="pref-label">Preferred Finishes &amp; Colors</div>
                    <div className="pref-chips">
                      {FINISH_OPTIONS.map((fin) => (
                        <button
                          key={fin}
                          type="button"
                          className={`pill${prefFinishes.includes(fin) ? ' active' : ''}`}
                          onClick={() => toggleChip(setPrefFinishes, fin)}
                        >
                          {fin}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-grid" style={{ marginBottom: 16 }}>
                    <div className="field">
                      <label htmlFor="pref-price">Preferred Price Range</label>
                      <select
                        id="pref-price"
                        value={prefPriceRange}
                        onChange={(e) => {
                          setPrefPriceRange(e.target.value);
                          setPrefSaved(false);
                        }}
                      >
                        {PRICE_RANGES.map((r) => (
                          <option key={r.id} value={r.id}>{r.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="pref-delivery">Default Delivery Speed</label>
                      <select
                        id="pref-delivery"
                        value={userSettings.defaultDelivery || 'standard'}
                        onChange={(e) => updateSettings({ defaultDelivery: e.target.value })}
                      >
                        <option value="standard">Standard (4–5 days)</option>
                        <option value="express">Express Air (1–2 days)</option>
                      </select>
                    </div>
                  </div>

                  <label className="toggle-row" style={{ marginBottom: 18 }}>
                    <div>
                      <strong>Personalised Product Recommendations</strong>
                      <span>Highlight matching gear using your saved preferences.</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={prefRecs}
                      onChange={(e) => {
                        setPrefRecs(e.target.checked);
                        setPrefSaved(false);
                      }}
                    />
                  </label>

                  <div className="settings-form-actions" style={{ justifyContent: 'space-between' }}>
                    <span className="table-sub tabular">
                      {matchedProductsCount} products match your preferences
                    </span>
                    <div className="sub-form-btns">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => jumpToCatalog(prefCategories[0] || 'all', false)}
                      >
                        Explore Matches
                      </button>
                      <button type="button" className="btn btn-primary btn-sm" onClick={handleSavePreferences}>
                        Save Preferences
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 7. TERMS & POLICIES (+ FAQs + Customer Support) */}
            {activeSection === 'policies' && (
              <div className="settings-stack">
                <div className="portal-card">
                  <div className="portal-card-head">
                    <h2>Terms, Policies &amp; Legal</h2>
                  </div>
                  <div className="portal-tabs" style={{ marginBottom: 14 }}>
                    <button
                      type="button"
                      className={`portal-tab${activePolicy === 'returns' ? ' active' : ''}`}
                      onClick={() => setActivePolicy('returns')}
                    >
                      Return &amp; Refund Policy
                    </button>
                    <button
                      type="button"
                      className={`portal-tab${activePolicy === 'privacy' ? ' active' : ''}`}
                      onClick={() => setActivePolicy('privacy')}
                    >
                      Privacy Policy
                    </button>
                    <button
                      type="button"
                      className={`portal-tab${activePolicy === 'terms' ? ' active' : ''}`}
                      onClick={() => setActivePolicy('terms')}
                    >
                      Terms &amp; Conditions
                    </button>
                  </div>
                  <div className="policy-box">
                    <h3>{POLICIES[activePolicy].title}</h3>
                    <p>{POLICIES[activePolicy].body}</p>
                  </div>
                </div>

                <div className="portal-card">
                  <div className="portal-card-head">
                    <h2>Frequently Asked Questions</h2>
                  </div>
                  <div className="faq-list">
                    {FAQS.map((item, idx) => {
                      const isOpen = openFaq === idx;
                      return (
                        <div key={item.q} className="faq-item">
                          <button
                            type="button"
                            className="faq-trigger"
                            aria-expanded={isOpen}
                            onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                          >
                            <span>{item.q}</span>
                            <ChevronDownIcon size={16} />
                          </button>
                          {isOpen && <p className="faq-answer">{item.a}</p>}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="portal-card">
                  <div className="portal-card-head">
                    <div>
                      <h2>Contact Customer Support</h2>
                      <p className="portal-card-sub">Submit a ticket directly to our support team.</p>
                    </div>
                  </div>
                  {supportFeedback.msg && (
                    <div
                      className={`auth-alert ${
                        supportFeedback.type === 'error' ? 'auth-alert-error' : 'auth-alert-success'
                      }`}
                      style={{ marginBottom: 14 }}
                    >
                      {supportFeedback.msg}
                    </div>
                  )}
                  <form className="form-grid" onSubmit={handleSupportSubmit}>
                    <div className="field">
                      <label htmlFor="sup-cat">Topic</label>
                      <select
                        id="sup-cat"
                        value={supportForm.category}
                        onChange={(e) => setSupportForm((f) => ({ ...f, category: e.target.value }))}
                      >
                        <option value="Order Issue">Order Issue</option>
                        <option value="Delivery & Tracking">Delivery &amp; Tracking</option>
                        <option value="Returns & Warranty">Returns &amp; Warranty</option>
                        <option value="Coins & Offers">Coins &amp; Offers</option>
                        <option value="Account & Privacy">Account &amp; Privacy</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="sup-subj">Subject</label>
                      <input
                        id="sup-subj"
                        type="text"
                        placeholder="Brief summary of your request"
                        value={supportForm.subject}
                        onChange={(e) => setSupportForm((f) => ({ ...f, subject: e.target.value }))}
                      />
                    </div>
                    <div className="field field-full">
                      <label htmlFor="sup-msg">Message</label>
                      <textarea
                        id="sup-msg"
                        rows={4}
                        placeholder="Include your order ID if applicable..."
                        value={supportForm.message}
                        onChange={(e) => setSupportForm((f) => ({ ...f, message: e.target.value }))}
                      />
                    </div>
                    <div className="field-full">
                      <button type="submit" className="btn btn-primary btn-sm">
                        Submit Support Request
                      </button>
                    </div>
                  </form>

                  {userSupportTickets.length > 0 && (
                    <div className="ticket-list">
                      <h3>Your Recent Tickets</h3>
                      {userSupportTickets.map((t) => (
                        <div key={t.id} className="session-row">
                          <div>
                            <strong>{t.id} — {t.subject}</strong>
                            <span className="table-sub">{t.category} · {t.date}</span>
                          </div>
                          <span className="status-pill status-processing">{t.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
      </div>

      {/* Confirmation Modal */}
      {confirmModal && (
        <div
          className="overlay"
          role="dialog"
          aria-modal="true"
          onClick={() => {
            setConfirmModal(null);
            setDeleteConfirmText('');
          }}
        >
          <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-dialog-head">
              <h3>{confirmModal.title}</h3>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close modal"
                onClick={() => {
                  setConfirmModal(null);
                  setDeleteConfirmText('');
                }}
              >
                <CloseIcon size={17} />
              </button>
            </div>
            <p className="confirm-dialog-desc">{confirmModal.description}</p>
            {confirmModal.type === 'deleteAccount' && (
              <div className="field" style={{ marginBottom: 16 }}>
                <label htmlFor="confirm-del-input">
                  Type <strong>DELETE</strong> to confirm
                </label>
                <input
                  id="confirm-del-input"
                  type="text"
                  placeholder="DELETE"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                />
              </div>
            )}
            <div className="confirm-dialog-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setConfirmModal(null);
                  setDeleteConfirmText('');
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                className={`btn btn-sm ${
                  confirmModal.type === 'password' ? 'btn-primary' : 'btn-danger'
                }`}
                disabled={
                  confirmModal.type === 'deleteAccount' &&
                  deleteConfirmText.trim().toUpperCase() !== 'DELETE'
                }
                onClick={handleConfirmAction}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
