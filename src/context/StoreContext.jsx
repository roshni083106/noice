import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  CATEGORIES,
  PRODUCTS,
  PROMO_CODES,
  FREE_SHIPPING_THRESHOLD,
  INITIAL_REVIEWS,
  COIN_VALUE_INR,
  COINS_EARN_RATE,
  COINS_MAX_REDEEM_PERCENT,
  COINS_REVIEW_REWARD,
  COINS_SIGNUP_BONUS,
} from '../data/products.js';
import { supabase, isSupabaseConfigured } from '../lib/supabase.js';
import {
  fetchPublicCatalog,
  fetchUserBundle,
  fetchAdminBundle,
  dbSignIn,
  dbSignUp,
  dbResendConfirmation,
  dbResetPassword,
  dbSignOut,
  dbUpdateProfile,
  dbUpdateSettings,
  dbChangePassword,
  dbAddCategory,
  dbRemoveCategory,
  dbAddProduct,
  dbUpdateProduct,
  dbRemoveProduct,
  dbAddAddress,
  dbUpdateAddress,
  dbDeleteAddress,
  dbAddPaymentMethod,
  dbDeletePaymentMethod,
  dbSetDefaultPaymentMethod,
  dbToggleWishlist,
  dbAddReview,
  dbDeleteReview,
  dbPlaceOrder,
  dbUpdateOrderStatus,
  dbRecordSession,
  dbRevokeSession,
  dbSubmitSupportTicket,
} from '../lib/supabaseApi.js';

const StoreContext = createContext(null);

const STORAGE_KEY = 'noise_store_state_v1';

const DEFAULT_USERS = [
  {
    id: 'usr-admin-1',
    name: 'Admin Console',
    email: 'admin@noise.in',
    password: 'admin123',
    role: 'admin',
    joined: '01 Jan 2026',
    coins: 0,
  },
  {
    id: 'usr-demo-1',
    name: 'Aarav Sharma',
    email: 'user@noise.in',
    password: 'user123',
    role: 'user',
    joined: '14 Feb 2026',
    coins: 150,
  },
];

const DEFAULT_ADDRESSES = [
  {
    id: 'addr-demo-1',
    userId: 'usr-demo-1',
    label: 'Home',
    fullName: 'Aarav Sharma',
    phone: '9876543210',
    address: '42 Indiranagar 100 Feet Road, Apt 4B',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
    isDefault: true,
  },
];

const DEFAULT_PAYMENT_METHODS = [
  {
    id: 'pay-demo-1',
    userId: 'usr-demo-1',
    type: 'card',
    label: 'HDFC Visa Card',
    cardBrand: 'Visa',
    last4: '4242',
    holderName: 'Aarav Sharma',
    expiry: '09/29',
    isDefault: true,
  },
  {
    id: 'pay-demo-2',
    userId: 'usr-demo-1',
    type: 'upi',
    label: 'Primary UPI',
    upiId: 'aarav@okaxis',
    isDefault: false,
  },
];

const DEFAULT_COIN_LEDGER = [
  {
    id: 'coin-seed-1',
    userId: 'usr-demo-1',
    date: '14 Feb 2026',
    label: 'Welcome bonus for joining Noise',
    amount: 125,
    type: 'bonus',
  },
  {
    id: 'coin-seed-2',
    userId: 'usr-demo-1',
    date: '18 Feb 2026',
    label: 'Review reward — ColorFit Pro 5 Max',
    amount: 25,
    type: 'earn',
  },
];

const DEFAULT_SETTINGS_MAP = {
  'usr-demo-1': {
    phone: '9876543210',
    gender: 'male',
    dob: '1997-08-15',
    avatar: '',
    twoFactorEnabled: false,
    orderUpdates: true,
    deliveryNotifications: true,
    offerAlerts: true,
    newArrivals: true,
    saleNotifications: true,
    emailNotifications: true,
    smsNotifications: false,
    coinReminders: true,
    defaultDelivery: 'standard',
    preferredCategories: ['smart-watches', 'earbuds'],
    preferredSizes: ['Regular / M'],
    preferredFinishes: ['Obsidian Black', 'Graphite Slate'],
    priceRange: '2000-4000',
    personalizedRecs: true,
    analyticsData: true,
    marketingData: false,
    cookieFunctional: true,
    cookieAnalytics: true,
    cookieMarketing: false,
    theme: 'light',
    language: 'en-IN',
    currency: 'INR',
  },
};

const DEFAULT_SESSIONS_MAP = {
  'usr-demo-1': [
    {
      id: 'sess-current',
      device: 'Windows Desktop · Chrome Browser',
      location: 'Bengaluru, IN',
      time: 'Active now',
      current: true,
    },
    {
      id: 'sess-mobile-seed',
      device: 'Android Mobile · Chrome Mobile',
      location: 'Bengaluru, IN',
      time: '2 days ago',
      current: false,
    },
  ],
};

function makeDefaultSettings() {
  return {
    phone: '',
    gender: 'prefer-not',
    dob: '',
    avatar: '',
    twoFactorEnabled: false,
    orderUpdates: true,
    deliveryNotifications: true,
    offerAlerts: true,
    newArrivals: true,
    saleNotifications: true,
    emailNotifications: true,
    smsNotifications: false,
    coinReminders: true,
    defaultDelivery: 'standard',
    preferredCategories: [],
    preferredSizes: [],
    preferredFinishes: [],
    priceRange: 'any',
    personalizedRecs: true,
    analyticsData: true,
    marketingData: false,
    cookieFunctional: true,
    cookieAnalytics: false,
    cookieMarketing: false,
    theme: 'light',
    language: 'en-IN',
    currency: 'INR',
  };
}

function nowLabel() {
  return new Date().toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function todayShort() {
  return new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function loadPersisted() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function StoreProvider({ children }) {
  const saved = useMemo(() => loadPersisted(), []);

  const [bag, setBag] = useState(() => saved?.bag || []);
  const [wishlist, setWishlist] = useState(() => saved?.wishlist || []);
  const [promoCode, setPromoCode] = useState(() => saved?.promoCode || null);
  const [orders, setOrders] = useState(() => saved?.orders || []);
  const [categories, setCategories] = useState(() =>
    Array.isArray(saved?.categories) && saved.categories.length > 0
      ? saved.categories
      : CATEGORIES
  );
  const [products, setProducts] = useState(() =>
    Array.isArray(saved?.products) && saved.products.length > 0
      ? saved.products.map((p) => ({
          ...p,
          stock: typeof p.stock === 'number' ? p.stock : 24,
        }))
      : PRODUCTS.map((p, idx) => ({
          ...p,
          stock: typeof p.stock === 'number' ? p.stock : 15 + ((idx * 7) % 30),
        }))
  );
  const [users, setUsers] = useState(() => {
    if (isSupabaseConfigured) return [];
    if (Array.isArray(saved?.users) && saved.users.length > 0) {
      return saved.users.map((u) => ({
        ...u,
        coins:
          typeof u.coins === 'number'
            ? u.coins
            : u.id === 'usr-demo-1'
            ? 150
            : 0,
      }));
    }
    return DEFAULT_USERS;
  });
  const [currentUser, setCurrentUser] = useState(() => {
    const u = saved?.currentUser || null;
    if (isSupabaseConfigured && u && String(u.id).startsWith('usr-')) {
      return null;
    }
    return u;
  });
  const [loginRole, setLoginRole] = useState('user'); // 'user' | 'admin'
  const [accountTab, setAccountTab] = useState('overview');

  const [reviews, setReviews] = useState(() =>
    Array.isArray(saved?.reviews) ? saved.reviews : INITIAL_REVIEWS
  );
  const [addresses, setAddresses] = useState(() =>
    Array.isArray(saved?.addresses) ? saved.addresses : DEFAULT_ADDRESSES
  );
  const [paymentMethods, setPaymentMethods] = useState(() =>
    Array.isArray(saved?.paymentMethods)
      ? saved.paymentMethods
      : DEFAULT_PAYMENT_METHODS
  );
  const [coinLedger, setCoinLedger] = useState(() =>
    Array.isArray(saved?.coinLedger) ? saved.coinLedger : DEFAULT_COIN_LEDGER
  );
  const [settingsByUser, setSettingsByUser] = useState(() =>
    saved?.settingsByUser && typeof saved.settingsByUser === 'object'
      ? saved.settingsByUser
      : DEFAULT_SETTINGS_MAP
  );
  const [sessionsByUser, setSessionsByUser] = useState(() =>
    saved?.sessionsByUser && typeof saved.sessionsByUser === 'object'
      ? saved.sessionsByUser
      : DEFAULT_SESSIONS_MAP
  );
  const [supportTicketsByUser, setSupportTicketsByUser] = useState(() =>
    saved?.supportTicketsByUser && typeof saved.supportTicketsByUser === 'object'
      ? saved.supportTicketsByUser
      : {}
  );
  const [settingsSection, setSettingsSection] = useState('profile');
  const [siteTheme, setSiteThemeState] = useState(() => saved?.siteTheme || 'light');
  const [useCoins, setUseCoins] = useState(false);
  const [supabaseStatus, setSupabaseStatus] = useState(
    isSupabaseConfigured ? 'connecting' : 'offline'
  ); // 'connecting' | 'connected' | 'offline' | 'error'
  const [supabaseAuthActive, setSupabaseAuthActive] = useState(false);

  const [view, setView] = useState('store'); // 'store' | 'product' | 'offers' | 'checkout' | 'confirmation' | 'login' | 'account' | 'settings' | 'admin'
  const [lastOrder, setLastOrder] = useState(null);

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [saleOnly, setSaleOnly] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const [activeProductId, setActiveProductId] = useState(null);
  const [activeProductColor, setActiveProductColor] = useState(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          bag,
          wishlist,
          promoCode,
          orders,
          categories,
          products,
          users,
          currentUser,
          reviews,
          addresses,
          paymentMethods,
          coinLedger,
          settingsByUser,
          sessionsByUser,
          supportTicketsByUser,
          siteTheme,
        })
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [
    bag,
    wishlist,
    promoCode,
    orders,
    categories,
    products,
    users,
    currentUser,
    reviews,
    addresses,
    paymentMethods,
    coinLedger,
    settingsByUser,
    sessionsByUser,
    supportTicketsByUser,
    siteTheme,
  ]);

  const showToast = (message) => {
    setToast({ id: Date.now(), message });
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  // Hydrate public catalog + active auth session from Supabase on startup
  const hydrateAuthenticatedUser = async (userId, authUser = null) => {
    if (!isSupabaseConfigured || !userId) return { ok: false, error: 'Supabase not configured.' };
    const bundle = await fetchUserBundle(userId, authUser);
    if (!bundle || bundle.error || !bundle.profile) {
      return {
        ok: false,
        error:
          bundle?.error ||
          'No profile row was found in public.profiles for this Auth user.',
      };
    }

    setCurrentUser(bundle.profile);
    setUsers((prev) => {
      const others = prev.filter((u) => u.id !== bundle.profile.id);
      return [bundle.profile, ...others];
    });
    setSettingsByUser((prev) => ({ ...prev, [userId]: bundle.settings }));
    setSiteThemeState(bundle.settings.theme || 'christmas');
    setAddresses((prev) => [
      ...bundle.addresses,
      ...prev.filter((a) => a.userId !== userId),
    ]);
    setPaymentMethods((prev) => [
      ...bundle.paymentMethods,
      ...prev.filter((p) => p.userId !== userId),
    ]);
    setCoinLedger((prev) => [
      ...bundle.coinLedger,
      ...prev.filter((c) => c.userId !== userId),
    ]);
    setSessionsByUser((prev) => ({ ...prev, [userId]: bundle.sessions }));
    setSupportTicketsByUser((prev) => ({ ...prev, [userId]: bundle.tickets }));
    setWishlist(bundle.wishlist);

    if (bundle.profile.role === 'admin') {
      const adminData = await fetchAdminBundle();
      if (adminData) {
        if (adminData.users.length) setUsers(adminData.users);
        setOrders(adminData.orders);
      }
    } else {
      setOrders(bundle.orders);
    }
    return { ok: true, profile: bundle.profile };
  };

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let cancelled = false;

    (async () => {
      try {
        const catalog = await fetchPublicCatalog();
        if (cancelled) return;
        if (catalog) {
          if (catalog.categories) setCategories(catalog.categories);
          if (catalog.products) setProducts(catalog.products);
          if (catalog.reviews) setReviews(catalog.reviews);
          setSupabaseStatus('connected');
        }

        const { data } = await supabase.auth.getSession();
        if (!cancelled && data?.session?.user) {
          setSupabaseAuthActive(true);
          await hydrateAuthenticatedUser(data.session.user.id);
        } else if (!cancelled) {
          setSupabaseAuthActive(false);
          setCurrentUser(null);
        }
      } catch (err) {
        console.warn('Supabase init error:', err);
        if (!cancelled) setSupabaseStatus('error');
      }
    })();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_OUT') {
          setSupabaseAuthActive(false);
          setCurrentUser(null);
        } else if (event === 'PASSWORD_RECOVERY' && session?.user) {
          setSupabaseAuthActive(true);
          await hydrateAuthenticatedUser(session.user.id, session.user);
          setSettingsSection('privacy-security');
          setView('settings');
          showToast('Reset your password below');
        } else if (event === 'SIGNED_IN' && session?.user) {
          setSupabaseAuthActive(true);
          await hydrateAuthenticatedUser(session.user.id, session.user);
        }
      }
    );

    return () => {
      cancelled = true;
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  const addToBag = (product, colorName, quantity = 1, openDrawer = false) => {
    const color =
      product.colors.find((c) => c.name === colorName) || product.colors[0];
    const key = `${product.id}__${color.name}`;

    setBag((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(10, item.quantity + quantity) }
            : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          categoryLabel: product.categoryLabel,
          colorName: color.name,
          colorHex: color.hex,
          image: color.image,
          price: product.price,
          mrp: product.mrp,
          quantity,
        },
      ];
    });

    showToast(`Added ${product.name} (${color.name}) to bag`);
    if (openDrawer) setBagOpen(true);
  };

  const updateBagQty = (key, delta) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(10, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromBag = (key) => {
    setBag((prev) => prev.filter((item) => item.key !== key));
  };

  const toggleWishlist = (productId) => {
    const product = products.find((p) => p.id === productId);
    const willAdd = !wishlist.includes(productId);
    setWishlist((prev) => {
      if (prev.includes(productId)) {
        if (product) showToast(`Removed ${product.name} from wishlist`);
        return prev.filter((id) => id !== productId);
      }
      if (product) showToast(`Saved ${product.name} to wishlist`);
      return [...prev, productId];
    });
    if (isSupabaseConfigured && currentUser?.id) {
      dbToggleWishlist(currentUser.id, productId, willAdd);
    }
  };

  const isWishlisted = (productId) => wishlist.includes(productId);

  const openProduct = (productId, colorName = null) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    setBagOpen(false);
    setWishlistOpen(false);
    setActiveProductId(productId);
    setActiveProductColor(colorName || prod.defaultColor);
    setView('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeProduct = () => {
    setActiveProductId(null);
    setActiveProductColor(null);
  };

  const applyPromoCode = (raw) => {
    const code = raw.trim().toUpperCase();
    const entry = PROMO_CODES[code];
    if (!entry) {
      return { ok: false, error: 'Invalid code. Try NOISE10, SAVE500, or FIRST15.' };
    }
    if (subtotal < entry.minOrder) {
      return {
        ok: false,
        error: `Add ₹${(entry.minOrder - subtotal).toLocaleString('en-IN')} more to use ${code}.`,
      };
    }
    setPromoCode(code);
    showToast(`Promo ${code} applied`);
    return { ok: true };
  };

  const clearPromoCode = () => setPromoCode(null);

  const subtotal = useMemo(
    () => bag.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [bag]
  );

  const bagCount = useMemo(
    () => bag.reduce((sum, item) => sum + item.quantity, 0),
    [bag]
  );

  const discount = useMemo(() => {
    if (!promoCode || !PROMO_CODES[promoCode]) return 0;
    const rule = PROMO_CODES[promoCode];
    if (subtotal < rule.minOrder) return 0;
    if (rule.type === 'percent') return Math.round((subtotal * rule.value) / 100);
    return Math.min(rule.value, subtotal);
  }, [promoCode, subtotal]);

  const activeUserRecord = useMemo(
    () => (currentUser ? users.find((u) => u.id === currentUser.id) || currentUser : null),
    [users, currentUser]
  );

  const userCoins = activeUserRecord?.coins || 0;

  const userAddresses = useMemo(
    () => (currentUser ? addresses.filter((a) => a.userId === currentUser.id) : []),
    [addresses, currentUser]
  );

  const userPaymentMethods = useMemo(
    () =>
      currentUser
        ? paymentMethods.filter((pm) => pm.userId === currentUser.id)
        : [],
    [paymentMethods, currentUser]
  );

  const userCoinLedger = useMemo(
    () => (currentUser ? coinLedger.filter((c) => c.userId === currentUser.id) : []),
    [coinLedger, currentUser]
  );

  const userSettings = useMemo(() => {
    const base = makeDefaultSettings();
    if (!currentUser) return base;
    return { ...base, ...(settingsByUser[currentUser.id] || {}) };
  }, [settingsByUser, currentUser]);

  const userSessions = useMemo(() => {
    if (!currentUser) return [];
    const list = sessionsByUser[currentUser.id];
    if (Array.isArray(list) && list.length > 0) return list;
    return [
      {
        id: 'sess-current',
        device: 'Current Browser Session',
        location: 'India',
        time: 'Active now',
        current: true,
      },
    ];
  }, [sessionsByUser, currentUser]);

  const userSupportTickets = useMemo(
    () => (currentUser ? supportTicketsByUser[currentUser.id] || [] : []),
    [supportTicketsByUser, currentUser]
  );

  const setSiteTheme = (nextTheme) => {
    setSiteThemeState(nextTheme);
    if (currentUser) {
      setSettingsByUser((prev) => ({
        ...prev,
        [currentUser.id]: { ...userSettings, theme: nextTheme },
      }));
    }
    showToast(
      nextTheme === 'christmas'
        ? 'Christmas theme enabled'
        : nextTheme === 'dark'
        ? 'Dark mode enabled'
        : 'Light mode enabled'
    );
  };

  // Sync light/dark/christmas theme attribute immediately to the document root
  useEffect(() => {
    const activeTheme = currentUser ? userSettings.theme || siteTheme : siteTheme;
    document.documentElement.setAttribute('data-theme', activeTheme || 'light');
  }, [currentUser, userSettings.theme, siteTheme]);

  const baseShipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 99;

  const afterPromo = Math.max(0, subtotal - discount);

  const maxRedeemableCoins = useMemo(() => {
    if (!currentUser || userCoins <= 0 || afterPromo <= 0) return 0;
    const cap = Math.floor((afterPromo * COINS_MAX_REDEEM_PERCENT) / COIN_VALUE_INR);
    return Math.max(0, Math.min(userCoins, cap));
  }, [currentUser, userCoins, afterPromo]);

  const coinsRedeemed = useCoins ? maxRedeemableCoins : 0;
  const coinsDiscount = coinsRedeemed * COIN_VALUE_INR;

  const coinsToEarn = useMemo(() => {
    const payable = Math.max(0, afterPromo - coinsDiscount);
    if (payable <= 0) return 0;
    return Math.floor(payable * COINS_EARN_RATE);
  }, [afterPromo, coinsDiscount]);

  const grandTotal = Math.max(0, afterPromo - coinsDiscount + baseShipping);

  const adjustUserCoins = (userId, delta, label, type = 'earn') => {
    if (!userId || !delta) return;
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, coins: Math.max(0, (u.coins || 0) + delta) }
          : u
      )
    );
    setCurrentUser((prev) =>
      prev && prev.id === userId
        ? { ...prev, coins: Math.max(0, (prev.coins || 0) + delta) }
        : prev
    );
    setCoinLedger((prev) => [
      {
        id: `coin-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        userId,
        date: todayShort(),
        label,
        amount: delta,
        type,
      },
      ...prev,
    ]);
  };

  const filteredProducts = useMemo(() => {
    let list = [...products];
    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.category === selectedCategory);
    }
    if (saleOnly) {
      list = list.filter((p) => p.onSale);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q) ||
          p.colors.some((c) => c.name.toLowerCase().includes(q))
      );
    }
    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }
    return list;
  }, [selectedCategory, saleOnly, searchQuery, sortBy]);

  const jumpToCatalog = (categoryId = 'all', onlySale = false) => {
    setView('store');
    setSelectedCategory(categoryId);
    setSaleOnly(onlySale);
    requestAnimationFrame(() => {
      const el = document.getElementById('catalog');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const startCheckout = () => {
    setBagOpen(false);
    setWishlistOpen(false);
    closeProduct();
    setView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const placeOrder = ({ shipping, deliveryMethod, paymentMethod, paymentDetail = '' }) => {
    const shippingFee =
      deliveryMethod === 'express' ? 199 : baseShipping;
    const appliedCoins = currentUser ? coinsRedeemed : 0;
    const appliedCoinsValue = appliedCoins * COIN_VALUE_INR;
    const total = Math.max(0, subtotal - discount - appliedCoinsValue + shippingFee);
    const earnedCoins = Math.floor(Math.max(0, total - shippingFee) * COINS_EARN_RATE);
    const idNum = Math.floor(10000 + Math.random() * 89999);
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + (deliveryMethod === 'express' ? 2 : 5));

    const order = {
      id: `NS-2026-${idNum}`,
      date: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      eta: deliveryDate.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      }),
      status: 'Processing',
      userId: currentUser?.id || null,
      items: bag,
      subtotal,
      discount,
      promoCode,
      coinsRedeemed: appliedCoins,
      coinsDiscount: appliedCoinsValue,
      coinsEarned: currentUser ? earnedCoins : 0,
      shippingFee,
      total,
      shipping,
      deliveryMethod,
      paymentMethod,
      paymentDetail,
    };

    if (currentUser) {
      if (appliedCoins > 0) {
        adjustUserCoins(
          currentUser.id,
          -appliedCoins,
          `Redeemed on order ${order.id}`,
          'redeem'
        );
      }
      if (earnedCoins > 0) {
        adjustUserCoins(
          currentUser.id,
          earnedCoins,
          `Earned on order ${order.id}`,
          'earn'
        );
      }
    }

    setOrders((prev) => [order, ...prev]);
    if (isSupabaseConfigured) {
      dbPlaceOrder(order);
    }
    setLastOrder(order);
    setBag([]);
    setPromoCode(null);
    setUseCoins(false);
    setView('confirmation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLogin = (role = 'user') => {
    setBagOpen(false);
    setWishlistOpen(false);
    closeProduct();
    setLoginRole(role === 'admin' ? 'admin' : 'user');
    setView('login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAccount = (tab = 'overview') => {
    setBagOpen(false);
    setWishlistOpen(false);
    closeProduct();
    if (!currentUser) {
      setLoginRole('user');
      setView('login');
    } else if (currentUser.role === 'admin') {
      setView('admin');
    } else {
      setAccountTab(typeof tab === 'string' ? tab : 'overview');
      setView('account');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openOffers = () => {
    setBagOpen(false);
    setWishlistOpen(false);
    closeProduct();
    setView('offers');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openSettings = (section = 'profile') => {
    setBagOpen(false);
    setWishlistOpen(false);
    closeProduct();
    setSettingsSection(typeof section === 'string' ? section : 'profile');
    if (!currentUser) {
      setLoginRole('user');
      setView('login');
      showToast('Please sign in to access Account Settings');
    } else {
      setView('settings');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const login = async ({ email, password, role }) => {
    const normalizedEmail = email.trim().toLowerCase();

    if (isSupabaseConfigured) {
      const authRes = await dbSignIn(normalizedEmail, password);
      if (!authRes.ok || !authRes.user) {
        const msg = authRes.error || 'Invalid email or password.';
        const unconfirmed = /email not confirmed/i.test(msg);
        return {
          ok: false,
          needsVerification: unconfirmed,
          email: unconfirmed ? normalizedEmail : undefined,
          error: unconfirmed
            ? 'Email not confirmed yet. Check your inbox/spam, click "Resend Verification Email" below, or disable "Confirm email" in Supabase → Authentication → Providers → Email.'
            : msg,
        };
      }
      const hydrateRes = await hydrateAuthenticatedUser(authRes.user.id, authRes.user);
      if (!hydrateRes.ok || !hydrateRes.profile) {
        return {
          ok: false,
          error: hydrateRes.error,
        };
      }
      const profile = hydrateRes.profile;
      if (role && profile.role !== role) {
        await dbSignOut();
        setCurrentUser(null);
        setSupabaseAuthActive(false);
        return {
          ok: false,
          error:
            role === 'admin'
              ? 'This account does not have admin access. Run: update public.profiles set role = \'admin\' where email = \'' +
                normalizedEmail +
                '\'; in Supabase SQL Editor.'
              : 'Please sign in via the Admin Login tab for administrator accounts.',
        };
      }
      setSupabaseAuthActive(true);
      dbRecordSession(profile.id, 'Current Browser · Web');
      setAccountTab('overview');
      setView(profile.role === 'admin' ? 'admin' : 'account');
      showToast(
        profile.role === 'admin'
          ? 'Signed in to Admin Portal'
          : `Welcome back, ${profile.name.split(' ')[0]}`
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return { ok: true, user: profile };
    }

    const match = users.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
    );
    if (!match) {
      return {
        ok: false,
        error: 'Invalid email or password. Check the demo credentials below.',
      };
    }
    if (role && match.role !== role) {
      return {
        ok: false,
        error:
          role === 'admin'
            ? 'This account does not have admin access. Switch to User Login.'
            : 'Please sign in via the Admin Login tab for administrator accounts.',
      };
    }
    const safeUser = {
      id: match.id,
      name: match.name,
      email: match.email,
      role: match.role,
      joined: match.joined,
      coins: match.coins || 0,
    };
    setCurrentUser(safeUser);
    if (isSupabaseConfigured) setSupabaseAuthActive(false);
    setSessionsByUser((prev) => {
      const existing = (prev[safeUser.id] || []).map((s) => ({
        ...s,
        current: false,
      }));
      return {
        ...prev,
        [safeUser.id]: [
          {
            id: `sess-${Date.now()}`,
            device: 'Current Browser · Web',
            location: 'India',
            time: nowLabel(),
            current: true,
          },
          ...existing.slice(0, 4),
        ],
      };
    });
    setAccountTab('overview');
    setView(safeUser.role === 'admin' ? 'admin' : 'account');
    showToast(
      safeUser.role === 'admin'
        ? 'Signed in to Admin Portal'
        : `Welcome back, ${safeUser.name.split(' ')[0]}`
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return { ok: true, user: safeUser };
  };

  const registerUser = async ({ name, email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();

    if (isSupabaseConfigured) {
      const authRes = await dbSignUp(name.trim(), normalizedEmail, password);
      if (!authRes.ok) {
        return { ok: false, error: authRes.error || 'Could not create account.' };
      }
      if (!authRes.session) {
        showToast('Verification email requested — check inbox or spam');
        return {
          ok: false,
          needsVerification: true,
          email: normalizedEmail,
          error:
            'Account created! Check your inbox (and spam folder) for the verification link. If no email arrives, click "Resend Verification Email" below or disable "Confirm email" in Supabase → Authentication → Providers → Email.',
        };
      }
      const hydrateRes = await hydrateAuthenticatedUser(authRes.user.id, authRes.user);
      if (hydrateRes.ok && hydrateRes.profile) {
        const profile = hydrateRes.profile;
        dbRecordSession(profile.id, 'Current Browser · Web');
        setAccountTab('overview');
        setView('account');
        showToast(`Account created · +${COINS_SIGNUP_BONUS} Noise Coins added`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return { ok: true, user: profile };
      }
    }

    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return {
        ok: false,
        error: 'An account with this email already exists. Please sign in.',
      };
    }
    const newUser = {
      id: `usr-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: 'user',
      joined: todayShort(),
      coins: COINS_SIGNUP_BONUS,
    };
    setUsers((prev) => [...prev, newUser]);
    setCoinLedger((prev) => [
      {
        id: `coin-welcome-${Date.now()}`,
        userId: newUser.id,
        date: todayShort(),
        label: 'Welcome bonus for creating an account',
        amount: COINS_SIGNUP_BONUS,
        type: 'bonus',
      },
      ...prev,
    ]);
    const safeUser = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      joined: newUser.joined,
      coins: newUser.coins,
    };
    setCurrentUser(safeUser);
    if (isSupabaseConfigured) setSupabaseAuthActive(false);
    setAccountTab('overview');
    setView('account');
    showToast(`Account created · +${COINS_SIGNUP_BONUS} Noise Coins added`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return { ok: true, user: safeUser };
  };

  const logout = () => {
    if (isSupabaseConfigured) dbSignOut();
    setSupabaseAuthActive(false);
    setCurrentUser(null);
    setUseCoins(false);
    setView('store');
    showToast('Signed out successfully');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateOrderStatus = (orderId, nextStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
    if (isSupabaseConfigured) dbUpdateOrderStatus(orderId, nextStatus);
    showToast(`Order ${orderId} marked ${nextStatus}`);
  };

  // Inventory Category Operations (Admin)
  const addCategory = async ({ label, image }) => {
    const clean = label.trim();
    if (clean.length < 2) {
      return { ok: false, error: 'Category name must be at least 2 characters.' };
    }
    const id = clean
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    if (!id) {
      return { ok: false, error: 'Enter a valid category name.' };
    }
    if (categories.some((c) => c.id === id || c.label.toLowerCase() === clean.toLowerCase())) {
      return { ok: false, error: 'A category with this name already exists.' };
    }
    const newCat = {
      id,
      label: clean,
      image: image || './images/hero-showcase.jpg',
      custom: true,
    };

    if (isSupabaseConfigured) {
      const res = await dbAddCategory(newCat);
      if (!res.ok) {
        showToast(res.error);
        return { ok: false, error: res.error };
      }
      const savedCat = res.data || newCat;
      setCategories((prev) => [...prev, savedCat]);
      showToast(`Saved category "${savedCat.label}" to Supabase`);
      return { ok: true, category: savedCat };
    }

    setCategories((prev) => [...prev, newCat]);
    showToast(`Added category "${newCat.label}"`);
    return { ok: true, category: newCat };
  };

  const removeCategory = async (catId) => {
    if (catId === 'all') return;
    const hasProducts = products.some((p) => p.category === catId);
    if (hasProducts) {
      showToast('Remove or reassign products in this category first');
      return;
    }
    if (isSupabaseConfigured) {
      const res = await dbRemoveCategory(catId);
      if (!res.ok) {
        showToast(res.error);
        return { ok: false, error: res.error };
      }
    }
    const target = categories.find((c) => c.id === catId);
    setCategories((prev) => prev.filter((c) => c.id !== catId));
    if (selectedCategory === catId) setSelectedCategory('all');
    if (target) showToast(`Removed category "${target.label}"`);
    return { ok: true };
  };

  // Inventory Operations (Admin)
  const addProduct = async (data) => {
    const slug = `${data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-4)}`;
    const price = Math.max(1, Math.round(Number(data.price) || 0));
    const mrp = Math.max(price, Math.round(Number(data.mrp) || price));
    const stock = Math.max(0, Math.round(Number(data.stock) || 0));
    const colorName = (data.colorName || 'Obsidian Black').trim();
    const colorHex = data.colorHex || '#1C1C1E';
    const image = data.image || './images/watch-obsidian-square.jpg';

    const newProduct = {
      id: slug,
      name: data.name.trim(),
      category: data.category,
      categoryLabel: data.categoryLabel,
      tagline: data.tagline.trim(),
      price,
      mrp,
      rating: 4.5,
      reviews: 0,
      badge: data.badge === 'None' ? '' : data.badge,
      onSale: mrp > price || data.badge === 'Sale',
      inStock: stock > 0,
      stock,
      defaultColor: colorName,
      colors: [{ name: colorName, hex: colorHex, image }],
      gallery: [image],
      description:
        (data.description || '').trim() ||
        `${data.name.trim()} designed for everyday performance, clean acoustics, and reliable battery life.`,
      highlights: [
        data.tagline.trim(),
        '1-Year official Noise manufacturer warranty',
        'Fast dispatch with 7-day replacement guarantee',
      ],
      specs: {
        Category: data.categoryLabel,
        Finish: colorName,
        Stock: `${stock} units`,
        Warranty: '1-Year Manufacturer Warranty',
      },
      inBox: [data.name.trim(), 'Charging Cable', 'Quick Start Guide', 'Warranty Card'],
    };

    if (isSupabaseConfigured) {
      const res = await dbAddProduct(newProduct);
      if (!res.ok) {
        showToast(res.error);
        return { ok: false, error: res.error };
      }
      const savedProd = res.data || newProduct;
      setProducts((prev) => [savedProd, ...prev]);
      showToast(`Saved "${savedProd.name}" to Supabase`);
      return { ok: true, product: savedProd };
    }

    setProducts((prev) => [newProduct, ...prev]);
    showToast(`Added "${newProduct.name}" to inventory`);
    return { ok: true, product: newProduct };
  };

  const removeProduct = async (productId) => {
    if (isSupabaseConfigured) {
      const res = await dbRemoveProduct(productId);
      if (!res.ok) {
        showToast(res.error);
        return { ok: false, error: res.error };
      }
    }
    const target = products.find((p) => p.id === productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setWishlist((prev) => prev.filter((id) => id !== productId));
    setBag((prev) => prev.filter((item) => item.productId !== productId));
    if (activeProductId === productId) {
      setActiveProductId(null);
      setActiveProductColor(null);
    }
    if (target) showToast(`Removed "${target.name}" from inventory`);
    return { ok: true };
  };

  const updateProduct = async (productId, patch) => {
    const target = products.find((p) => p.id === productId);
    if (!target) return { ok: false, error: 'Product not found.' };
    const nextStock =
      typeof patch.stock === 'number' ? Math.max(0, patch.stock) : target.stock;
    const updated = {
      ...target,
      ...patch,
      stock: nextStock,
      inStock:
        typeof patch.inStock === 'boolean' ? patch.inStock : nextStock > 0,
    };

    if (isSupabaseConfigured) {
      const res = await dbUpdateProduct(productId, updated);
      if (!res.ok) {
        showToast(res.error);
        return { ok: false, error: res.error };
      }
    }

    setProducts((prev) => prev.map((p) => (p.id === productId ? updated : p)));
    showToast('Inventory updated');
    return { ok: true, product: updated };
  };

  // Reviews
  const addReview = ({ productId, rating, title, comment, author }) => {
    const newRev = {
      id: `rev-${Date.now()}`,
      productId,
      userId: currentUser?.id || 'guest',
      author: (currentUser?.name || author || 'Customer').trim(),
      rating: Math.max(1, Math.min(5, Number(rating) || 5)),
      title: title.trim(),
      comment: comment.trim(),
      date: todayShort(),
      verified: Boolean(currentUser),
    };
    setReviews((prev) => [newRev, ...prev]);
    if (isSupabaseConfigured) {
      dbAddReview(newRev).then((savedRev) => {
        if (savedRev) {
          setReviews((prev) => prev.map((r) => (r.id === newRev.id ? savedRev : r)));
        }
      });
    }
    if (currentUser && currentUser.role === 'user') {
      const product = products.find((p) => p.id === productId);
      adjustUserCoins(
        currentUser.id,
        COINS_REVIEW_REWARD,
        `Review reward — ${product ? product.name : 'Product'}`,
        'earn'
      );
      showToast(`Review posted · +${COINS_REVIEW_REWARD} Noise Coins earned`);
    } else {
      showToast('Review posted. Thank you for your feedback!');
    }
    return { ok: true, review: newRev };
  };

  const deleteReview = (reviewId) => {
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    if (isSupabaseConfigured) dbDeleteReview(reviewId);
    showToast('Review removed');
  };

  // Delivery Addresses
  const addAddress = (addr) => {
    if (!currentUser) return null;
    const isFirst = userAddresses.length === 0;
    const shouldDefault = Boolean(addr.isDefault || isFirst);
    const created = {
      id: `addr-${Date.now()}`,
      userId: currentUser.id,
      label: addr.label || 'Home',
      fullName: addr.fullName.trim(),
      phone: addr.phone.trim(),
      houseNumber: (addr.houseNumber || '').trim(),
      address: addr.address.trim(),
      city: addr.city.trim(),
      state: addr.state.trim(),
      pincode: addr.pincode.trim(),
      country: (addr.country || 'India').trim(),
      isDefault: shouldDefault,
    };
    setAddresses((prev) => {
      const cleared = shouldDefault
        ? prev.map((a) =>
            a.userId === currentUser.id ? { ...a, isDefault: false } : a
          )
        : prev;
      return [created, ...cleared];
    });
    if (isSupabaseConfigured) {
      dbAddAddress(currentUser.id, created).then((savedAddr) => {
        if (savedAddr) {
          setAddresses((prev) => prev.map((a) => (a.id === created.id ? savedAddr : a)));
        }
      });
    }
    showToast(`Saved ${created.label} address`);
    return created;
  };

  const updateAddress = (id, patch) => {
    if (!currentUser) return;
    setAddresses((prev) =>
      prev.map((a) => {
        if (a.userId !== currentUser.id) return a;
        if (a.id === id) return { ...a, ...patch };
        if (patch.isDefault) return { ...a, isDefault: false };
        return a;
      })
    );
    if (isSupabaseConfigured) dbUpdateAddress(currentUser.id, id, patch);
    showToast('Address updated');
  };

  const deleteAddress = (id) => {
    if (!currentUser) return;
    setAddresses((prev) => {
      const remaining = prev.filter((a) => a.id !== id);
      const mine = remaining.filter((a) => a.userId === currentUser.id);
      if (mine.length > 0 && !mine.some((a) => a.isDefault)) {
        const firstId = mine[0].id;
        return remaining.map((a) =>
          a.id === firstId ? { ...a, isDefault: true } : a
        );
      }
      return remaining;
    });
    if (isSupabaseConfigured) dbDeleteAddress(currentUser.id, id);
    showToast('Address deleted');
  };

  const setDefaultAddress = (id) => {
    if (!currentUser) return;
    setAddresses((prev) =>
      prev.map((a) =>
        a.userId === currentUser.id
          ? { ...a, isDefault: a.id === id }
          : a
      )
    );
    if (isSupabaseConfigured) dbUpdateAddress(currentUser.id, id, { isDefault: true });
    showToast('Default delivery address updated');
  };

  // Payment Methods
  const addPaymentMethod = (pm) => {
    if (!currentUser) return null;
    const isFirst = userPaymentMethods.length === 0;
    const shouldDefault = Boolean(pm.isDefault || isFirst);
    const created = {
      id: `pay-${Date.now()}`,
      userId: currentUser.id,
      type: pm.type,
      label: pm.label || (pm.type === 'card' ? 'Saved Card' : pm.type === 'upi' ? 'Saved UPI' : 'Cash on Delivery'),
      cardBrand: pm.cardBrand || 'Card',
      last4: pm.last4 || '',
      holderName: pm.holderName || currentUser.name,
      expiry: pm.expiry || '',
      upiId: pm.upiId || '',
      isDefault: shouldDefault,
    };
    setPaymentMethods((prev) => {
      const cleared = shouldDefault
        ? prev.map((item) =>
            item.userId === currentUser.id ? { ...item, isDefault: false } : item
          )
        : prev;
      return [created, ...cleared];
    });
    if (isSupabaseConfigured) {
      dbAddPaymentMethod(currentUser.id, created).then((savedPm) => {
        if (savedPm) {
          setPaymentMethods((prev) =>
            prev.map((p) => (p.id === created.id ? savedPm : p))
          );
        }
      });
    }
    showToast(`Saved ${created.label}`);
    return created;
  };

  const deletePaymentMethod = (id) => {
    if (!currentUser) return;
    setPaymentMethods((prev) => {
      const remaining = prev.filter((item) => item.id !== id);
      const mine = remaining.filter((item) => item.userId === currentUser.id);
      if (mine.length > 0 && !mine.some((item) => item.isDefault)) {
        const firstId = mine[0].id;
        return remaining.map((item) =>
          item.id === firstId ? { ...item, isDefault: true } : item
        );
      }
      return remaining;
    });
    if (isSupabaseConfigured) dbDeletePaymentMethod(currentUser.id, id);
    showToast('Payment method removed');
  };

  const setDefaultPaymentMethod = (id) => {
    if (!currentUser) return;
    setPaymentMethods((prev) =>
      prev.map((item) =>
        item.userId === currentUser.id
          ? { ...item, isDefault: item.id === id }
          : item
      )
    );
    if (isSupabaseConfigured) dbSetDefaultPaymentMethod(currentUser.id, id);
    showToast('Default payment mode updated');
  };

  // Profile & Settings
  const updateProfile = ({ name, email, phone, gender, dob, avatar }) => {
    if (!currentUser) return { ok: false, error: 'Not signed in.' };
    const cleanName = name.trim();
    if (cleanName.length < 2) {
      return { ok: false, error: 'Enter a valid full name.' };
    }
    const cleanEmail =
      typeof email === 'string' && email.trim()
        ? email.trim().toLowerCase()
        : currentUser.email;
    if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      return { ok: false, error: 'Enter a valid email address.' };
    }
    if (
      cleanEmail !== currentUser.email.toLowerCase() &&
      users.some(
        (u) => u.id !== currentUser.id && u.email.toLowerCase() === cleanEmail
      )
    ) {
      return { ok: false, error: 'That email address is already in use.' };
    }

    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id
          ? { ...u, name: cleanName, email: cleanEmail }
          : u
      )
    );
    setCurrentUser((prev) =>
      prev ? { ...prev, name: cleanName, email: cleanEmail } : prev
    );

    const patch = {};
    if (typeof phone === 'string') patch.phone = phone.trim();
    if (typeof gender === 'string') patch.gender = gender;
    if (typeof dob === 'string') patch.dob = dob;
    if (typeof avatar === 'string') patch.avatar = avatar;

    if (Object.keys(patch).length > 0) {
      setSettingsByUser((prev) => ({
        ...prev,
        [currentUser.id]: { ...userSettings, ...patch },
      }));
    }
    if (isSupabaseConfigured) {
      dbUpdateProfile(currentUser.id, {
        name: cleanName,
        email: cleanEmail,
        ...patch,
      });
    }
    showToast('Profile details saved');
    return { ok: true };
  };

  const revokeSession = (sessionId) => {
    if (!currentUser) return;
    setSessionsByUser((prev) => ({
      ...prev,
      [currentUser.id]: (prev[currentUser.id] || []).filter(
        (s) => s.id !== sessionId
      ),
    }));
    if (isSupabaseConfigured) dbRevokeSession(currentUser.id, sessionId);
    showToast('Session revoked');
  };

  const logoutAllDevices = () => {
    if (!currentUser) return;
    const uid = currentUser.id;
    if (isSupabaseConfigured) dbSignOut();
    setSessionsByUser((prev) => ({ ...prev, [uid]: [] }));
    setCurrentUser(null);
    setUseCoins(false);
    setView('store');
    showToast('Signed out from all devices');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteAccount = () => {
    if (!currentUser) return;
    const uid = currentUser.id;
    setUsers((prev) => prev.filter((u) => u.id !== uid));
    setAddresses((prev) => prev.filter((a) => a.userId !== uid));
    setPaymentMethods((prev) => prev.filter((p) => p.userId !== uid));
    setCoinLedger((prev) => prev.filter((c) => c.userId !== uid));
    setSettingsByUser((prev) => {
      const next = { ...prev };
      delete next[uid];
      return next;
    });
    setSessionsByUser((prev) => {
      const next = { ...prev };
      delete next[uid];
      return next;
    });
    setSupportTicketsByUser((prev) => {
      const next = { ...prev };
      delete next[uid];
      return next;
    });
    setCurrentUser(null);
    setUseCoins(false);
    setView('store');
    showToast('Your account has been permanently deleted');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submitSupportTicket = ({ subject, category, message }) => {
    if (!currentUser) return null;
    const ticket = {
      id: `TKT-${Math.floor(10000 + Math.random() * 89999)}`,
      date: todayShort(),
      subject: subject.trim(),
      category,
      message: message.trim(),
      status: 'Open',
    };
    setSupportTicketsByUser((prev) => ({
      ...prev,
      [currentUser.id]: [ticket, ...(prev[currentUser.id] || [])],
    }));
    if (isSupabaseConfigured) dbSubmitSupportTicket(currentUser.id, ticket);
    showToast(`Support ticket ${ticket.id} submitted`);
    return ticket;
  };

  const resendConfirmationEmail = async (email) => {
    const clean = (email || '').trim().toLowerCase();
    if (!clean || !clean.includes('@')) {
      return { ok: false, error: 'Enter a valid email address first.' };
    }
    if (!isSupabaseConfigured) {
      return { ok: true, msg: 'Demo mode: no verification email required.' };
    }
    const res = await dbResendConfirmation(clean);
    if (!res.ok) return res;
    showToast(`Verification email resent to ${clean}`);
    return {
      ok: true,
      msg: `Verification email resent to ${clean}. Check your inbox and spam folder.`,
    };
  };

  const sendPasswordResetEmail = async (email) => {
    const clean = (email || '').trim().toLowerCase();
    if (!clean || !clean.includes('@')) {
      return { ok: false, error: 'Enter a valid email address first.' };
    }
    if (!isSupabaseConfigured) {
      return {
        ok: true,
        msg: `Demo mode: password reset instructions prepared for ${clean}.`,
      };
    }
    const res = await dbResetPassword(clean);
    if (!res.ok) return res;
    showToast(`Password reset link sent to ${clean}`);
    return {
      ok: true,
      msg: `Password reset link sent to ${clean}. Check your inbox (and spam folder).`,
    };
  };

  const changePassword = async ({ currentPassword, newPassword }) => {
    if (!currentUser) return { ok: false, error: 'Not signed in.' };
    if (newPassword.length < 6) {
      return { ok: false, error: 'New password must be at least 6 characters.' };
    }
    if (isSupabaseConfigured) {
      const res = await dbChangePassword(newPassword);
      if (!res.ok) {
        showToast(res.error);
        return res;
      }
      showToast('Password updated in Supabase Auth');
      return { ok: true };
    }
    const rec = users.find((u) => u.id === currentUser.id);
    if (!rec || rec.password !== currentPassword) {
      return { ok: false, error: 'Current password is incorrect.' };
    }
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id ? { ...u, password: newPassword } : u
      )
    );
    showToast('Password updated successfully');
    return { ok: true };
  };

  const updateSettings = (patch) => {
    if (!currentUser) return;
    setSettingsByUser((prev) => ({
      ...prev,
      [currentUser.id]: { ...userSettings, ...patch },
    }));
    if (isSupabaseConfigured) dbUpdateSettings(currentUser.id, patch);
    showToast('Preferences saved');
  };

  const activeProduct = useMemo(
    () => products.find((p) => p.id === activeProductId) || null,
    [products, activeProductId]
  );

  const openProductSafe = (productId, colorName = null) => {
    openProduct(productId, colorName);
  };

  const getRelatedProducts = (productId, limit = 4) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return products.slice(0, limit);
    const sameCategory = products.filter(
      (p) => p.id !== productId && p.category === prod.category
    );
    const complementary = products.filter(
      (p) => p.id !== productId && p.category !== prod.category
    ).sort((a, b) => Number(b.onSale) - Number(a.onSale) || b.rating - a.rating);
    return [...sameCategory, ...complementary].slice(0, limit);
  };

  const value = {
    categories,
    addCategory,
    removeCategory,
    products,
    addProduct,
    removeProduct,
    updateProduct,
    filteredProducts,
    getRelatedProducts,
    bag,
    bagCount,
    wishlist,
    orders,
    lastOrder,
    users,
    currentUser,
    loginRole,
    setLoginRole,
    accountTab,
    setAccountTab,
    settingsSection,
    setSettingsSection,
    openLogin,
    openAccount,
    openOffers,
    openSettings,
    login,
    registerUser,
    resendConfirmationEmail,
    sendPasswordResetEmail,
    logout,
    logoutAllDevices,
    deleteAccount,
    updateOrderStatus,
    reviews,
    addReview,
    deleteReview,
    userAddresses,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    userPaymentMethods,
    addPaymentMethod,
    deletePaymentMethod,
    setDefaultPaymentMethod,
    userCoins,
    userCoinLedger,
    useCoins,
    setUseCoins,
    maxRedeemableCoins,
    coinsRedeemed,
    coinsDiscount,
    coinsToEarn,
    userSettings,
    siteTheme,
    setSiteTheme,
    supabaseStatus,
    supabaseAuthActive,
    isSupabaseConfigured,
    userSessions,
    userSupportTickets,
    updateProfile,
    changePassword,
    updateSettings,
    revokeSession,
    submitSupportTicket,
    promoCode,
    subtotal,
    discount,
    baseShipping,
    grandTotal,
    view,
    setView,
    selectedCategory,
    setSelectedCategory,
    saleOnly,
    setSaleOnly,
    sortBy,
    setSortBy,
    searchQuery,
    setSearchQuery,
    searchOpen,
    setSearchOpen,
    activeProduct,
    activeProductColor,
    setActiveProductColor,
    openProduct,
    closeProduct,
    bagOpen,
    setBagOpen,
    wishlistOpen,
    setWishlistOpen,
    addToBag,
    updateBagQty,
    removeFromBag,
    toggleWishlist,
    isWishlisted,
    applyPromoCode,
    clearPromoCode,
    jumpToCatalog,
    startCheckout,
    placeOrder,
    showToast,
    toast,
  };

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
