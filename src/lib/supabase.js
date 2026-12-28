import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export function formatShortDate(iso) {
  if (!iso) {
    return new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

// =============================================================================
// DB (snake_case) <-> UI (camelCase) Mappers
// =============================================================================

export const mapCategory = (row) => ({
  id: row.id,
  label: row.label,
  image: row.image || './images/hero-showcase.jpg',
  custom: Boolean(row.is_custom),
});

export const mapProduct = (row) => ({
  id: row.id,
  name: row.name,
  category: row.category_id,
  categoryLabel: row.category_label,
  tagline: row.tagline || '',
  price: Number(row.price) || 0,
  mrp: Number(row.mrp) || Number(row.price) || 0,
  rating: Number(row.rating) || 4.5,
  reviews: Number(row.reviews_count) || 0,
  badge: row.badge || '',
  onSale: Boolean(row.on_sale),
  inStock: Boolean(row.in_stock),
  stock: typeof row.stock === 'number' ? row.stock : 20,
  defaultColor: row.default_color || 'Obsidian Black',
  colors: Array.isArray(row.colors) && row.colors.length > 0
    ? row.colors
    : [{ name: row.default_color || 'Obsidian Black', hex: '#1C1C1E', image: './images/hero-showcase.jpg' }],
  gallery: Array.isArray(row.gallery) ? row.gallery : [],
  description: row.description || '',
  highlights: Array.isArray(row.highlights) ? row.highlights : [],
  specs: row.specs && typeof row.specs === 'object' ? row.specs : {},
  inBox: Array.isArray(row.in_box) ? row.in_box : [],
});

export const mapReview = (row) => ({
  id: row.id,
  productId: row.product_id,
  userId: row.user_id || 'guest',
  author: row.author,
  rating: Number(row.rating) || 5,
  title: row.title,
  comment: row.comment,
  date: formatShortDate(row.created_at),
  verified: Boolean(row.verified),
});

export const mapAddress = (row) => ({
  id: row.id,
  userId: row.user_id,
  label: row.label || 'Home',
  fullName: row.full_name,
  phone: row.phone,
  houseNumber: row.house_number || '',
  address: row.address,
  city: row.city,
  state: row.state,
  pincode: row.pincode,
  country: row.country || 'India',
  isDefault: Boolean(row.is_default),
});

export const mapPaymentMethod = (row) => ({
  id: row.id,
  userId: row.user_id,
  type: row.type,
  label: row.label,
  cardBrand: row.card_brand || '',
  last4: row.last4 || '',
  holderName: row.holder_name || '',
  expiry: row.expiry || '',
  upiId: row.upi_id || '',
  isDefault: Boolean(row.is_default),
});

export const mapOrder = (row) => ({
  id: row.id,
  userId: row.user_id || null,
  status: row.status || 'Processing',
  date: formatShortDate(row.created_at),
  eta: row.eta_label || '',
  subtotal: Number(row.subtotal) || 0,
  discount: Number(row.discount) || 0,
  promoCode: row.promo_code || null,
  coinsRedeemed: Number(row.coins_redeemed) || 0,
  coinsDiscount: Number(row.coins_discount) || 0,
  coinsEarned: Number(row.coins_earned) || 0,
  shippingFee: Number(row.shipping_fee) || 0,
  total: Number(row.total) || 0,
  deliveryMethod: row.delivery_method || 'standard',
  paymentMethod: row.payment_method || 'card',
  paymentDetail: row.payment_detail || '',
  shipping: row.shipping_address || {},
  items: Array.isArray(row.order_items)
    ? row.order_items.map((it) => ({
        key: `${it.product_id || it.name}__${it.color_name}`,
        productId: it.product_id,
        name: it.name,
        categoryLabel: it.category_label,
        colorName: it.color_name,
        colorHex: it.color_hex || '#1C1C1E',
        image: it.image || '',
        price: Number(it.price) || 0,
        mrp: Number(it.mrp) || Number(it.price) || 0,
        quantity: Number(it.quantity) || 1,
      }))
    : [],
});

export const mapProfile = (row) => ({
  id: row.id,
  name: row.name || row.email?.split('@')[0] || 'User',
  email: row.email,
  role: row.role || 'user',
  phone: row.phone || '',
  gender: row.gender || 'prefer-not',
  dob: row.dob || '',
  avatar: row.avatar_url || '',
  coins: Number(row.coins) || 0,
  joined: formatShortDate(row.joined_at || row.created_at),
});

export const mapSettingsFromDb = (row, profile) => ({
  phone: profile?.phone || '',
  gender: profile?.gender || 'prefer-not',
  dob: profile?.dob || '',
  avatar: profile?.avatar_url || '',
  twoFactorEnabled: Boolean(row?.two_factor_enabled),
  orderUpdates: row?.order_updates ?? true,
  deliveryNotifications: row?.delivery_notifications ?? true,
  offerAlerts: row?.offer_alerts ?? true,
  newArrivals: row?.new_arrivals ?? true,
  saleNotifications: row?.sale_notifications ?? true,
  emailNotifications: row?.email_notifications ?? true,
  smsNotifications: row?.sms_notifications ?? false,
  coinReminders: row?.coin_reminders ?? true,
  defaultDelivery: row?.default_delivery || 'standard',
  preferredCategories: Array.isArray(row?.preferred_categories) ? row.preferred_categories : [],
  preferredSizes: Array.isArray(row?.preferred_sizes) ? row.preferred_sizes : [],
  preferredFinishes: Array.isArray(row?.preferred_finishes) ? row.preferred_finishes : [],
  priceRange: row?.price_range || 'any',
  personalizedRecs: row?.personalized_recs ?? true,
  analyticsData: row?.analytics_data ?? true,
  marketingData: row?.marketing_data ?? false,
  cookieFunctional: row?.cookie_functional ?? true,
  cookieAnalytics: row?.cookie_analytics ?? false,
  cookieMarketing: row?.cookie_marketing ?? false,
  theme: row?.theme || 'christmas',
  language: row?.language || 'en-IN',
  currency: row?.currency || 'INR',
});

export const mapSettingsPatchToDb = (patch) => {
  const out = {};
  const map = {
    twoFactorEnabled: 'two_factor_enabled',
    orderUpdates: 'order_updates',
    deliveryNotifications: 'delivery_notifications',
    offerAlerts: 'offer_alerts',
    newArrivals: 'new_arrivals',
    saleNotifications: 'sale_notifications',
    emailNotifications: 'email_notifications',
    smsNotifications: 'sms_notifications',
    coinReminders: 'coin_reminders',
    defaultDelivery: 'default_delivery',
    preferredCategories: 'preferred_categories',
    preferredSizes: 'preferred_sizes',
    preferredFinishes: 'preferred_finishes',
    priceRange: 'price_range',
    personalizedRecs: 'personalized_recs',
    analyticsData: 'analytics_data',
    marketingData: 'marketing_data',
    cookieFunctional: 'cookie_functional',
    cookieAnalytics: 'cookie_analytics',
    cookieMarketing: 'cookie_marketing',
    theme: 'theme',
    language: 'language',
    currency: 'currency',
  };
  for (const [k, col] of Object.entries(map)) {
    if (k in patch) out[col] = patch[k];
  }
  return out;
};

export const mapCoinEntry = (row) => ({
  id: row.id,
  userId: row.user_id,
  orderId: row.order_id || null,
  date: formatShortDate(row.created_at),
  label: row.label,
  amount: Number(row.amount) || 0,
  type: row.type || 'earn',
});

export const mapSession = (row) => ({
  id: row.id,
  device: row.device,
  location: row.location || 'India',
  time: row.is_current ? 'Active now' : formatShortDate(row.last_seen_at),
  current: Boolean(row.is_current),
});

export const mapTicket = (row) => ({
  id: row.id,
  date: formatShortDate(row.created_at),
  category: row.category,
  subject: row.subject,
  message: row.message,
  status: row.status || 'Open',
});
