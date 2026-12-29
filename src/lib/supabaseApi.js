import {
  supabase,
  isSupabaseConfigured,
  mapCategory,
  mapProduct,
  mapReview,
  mapAddress,
  mapPaymentMethod,
  mapOrder,
  mapProfile,
  mapSettingsFromDb,
  mapSettingsPatchToDb,
  mapCoinEntry,
  mapSession,
  mapTicket,
} from './supabase.js';

const ready = () => Boolean(isSupabaseConfigured && supabase);

// =============================================================================
// Public Catalog Reads
// =============================================================================
export async function fetchPublicCatalog() {
  if (!ready()) return null;
  const [catRes, prodRes, revRes] = await Promise.all([
    supabase.from('categories').select('*').order('sort_order', { ascending: true }),
    supabase.from('products').select('*').order('created_at', { ascending: true }),
    supabase.from('reviews').select('*').order('created_at', { ascending: false }),
  ]);

  if (catRes.error) console.warn('Supabase categories load error:', catRes.error.message);
  if (prodRes.error) console.warn('Supabase products load error:', prodRes.error.message);
  if (revRes.error) console.warn('Supabase reviews load error:', revRes.error.message);

  return {
    categories: catRes.data?.length ? catRes.data.map(mapCategory) : null,
    products: prodRes.data?.length ? prodRes.data.map(mapProduct) : null,
    reviews: revRes.data ? revRes.data.map(mapReview) : null,
  };
}

// =============================================================================
// Authenticated User Hydration
// =============================================================================
export async function fetchUserBundle(userId, authUser = null) {
  if (!ready() || !userId) return { error: 'Supabase not configured.' };

  // Fetch profile first so we surface any real RLS/DB error clearly
  let profRes = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (profRes.error) {
    console.error('Supabase profile load error:', profRes.error);
    return { error: `Failed to load profile: ${profRes.error.message} (code ${profRes.error.code || 'unknown'})` };
  }

  // If the Auth user has no row in public.profiles yet, auto-create it once
  if (!profRes.data) {
    const userObj = authUser || (await supabase.auth.getUser())?.data?.user;
    if (userObj && userObj.id === userId) {
      const displayName =
        userObj.user_metadata?.name ||
        userObj.email?.split('@')[0] ||
        'User';
      const insRes = await supabase
        .from('profiles')
        .upsert(
          {
            id: userId,
            name: displayName,
            email: userObj.email,
            role: 'user',
            coins: 50,
          },
          { onConflict: 'id' }
        )
        .select()
        .maybeSingle();

      if (insRes.error) {
        console.error('Supabase auto-profile insert error:', insRes.error);
        return {
          error: `Profile row missing and auto-create failed: ${insRes.error.message} (run backfill SQL in Supabase SQL Editor)`,
        };
      }
      profRes = insRes;
      await supabase
        .from('user_settings')
        .upsert({ user_id: userId }, { onConflict: 'user_id' });
    }
  }

  if (!profRes.data) {
    return {
      error:
        'No profile row was found in public.profiles for this Auth user. Run the backfill SQL in Supabase SQL Editor.',
    };
  }

  const [
    setRes,
    addrRes,
    payRes,
    ordRes,
    coinRes,
    wishRes,
    sessRes,
    tktRes,
  ] = await Promise.all([
    supabase.from('user_settings').select('*').eq('user_id', userId).maybeSingle(),
    supabase.from('addresses').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
    supabase.from('payment_methods').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
    supabase.from('orders').select('*, order_items(*)').eq('user_id', userId).order('created_at', { ascending: false }),
    supabase.from('coin_ledger').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
    supabase.from('wishlists').select('product_id').eq('user_id', userId),
    supabase.from('user_sessions').select('*').eq('user_id', userId).order('last_seen_at', { ascending: false }),
    supabase.from('support_tickets').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
  ]);

  const profile = mapProfile(profRes.data);
  return {
    profile,
    settings: mapSettingsFromDb(setRes.data, profRes.data),
    addresses: (addrRes.data || []).map(mapAddress),
    paymentMethods: (payRes.data || []).map(mapPaymentMethod),
    orders: (ordRes.data || []).map(mapOrder),
    coinLedger: (coinRes.data || []).map(mapCoinEntry),
    wishlist: (wishRes.data || []).map((w) => w.product_id),
    sessions: (sessRes.data || []).map(mapSession),
    tickets: (tktRes.data || []).map(mapTicket),
  };
}

export async function fetchAdminBundle() {
  if (!ready()) return null;
  const [usersRes, ordersRes] = await Promise.all([
    supabase.from('profiles').select('*').order('joined_at', { ascending: false }),
    supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }),
  ]);
  if (usersRes.error) console.warn('Supabase admin users error:', usersRes.error.message);
  if (ordersRes.error) console.warn('Supabase admin orders error:', ordersRes.error.message);

  return {
    users: (usersRes.data || []).map(mapProfile),
    orders: (ordersRes.data || []).map(mapOrder),
  };
}

// =============================================================================
// Auth Helpers
// =============================================================================
export async function dbSignIn(email, password) {
  if (!ready()) return { ok: false, error: 'Supabase not configured' };
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, error: error.message };
  return { ok: true, user: data.user, session: data.session };
}

export async function dbSignUp(name, email, password) {
  if (!ready()) return { ok: false, error: 'Supabase not configured' };
  const redirectTo =
    typeof window !== 'undefined' ? window.location.origin : undefined;
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name },
      emailRedirectTo: redirectTo,
    },
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true, user: data.user, session: data.session };
}

export async function dbResendConfirmation(email) {
  if (!ready()) return { ok: false, error: 'Supabase not configured' };
  const redirectTo =
    typeof window !== 'undefined' ? window.location.origin : undefined;
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: redirectTo },
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function dbResetPassword(email) {
  if (!ready()) return { ok: false, error: 'Supabase not configured' };
  const redirectTo =
    typeof window !== 'undefined' ? window.location.origin : undefined;
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo,
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function dbSignOut() {
  if (!ready()) return;
  await supabase.auth.signOut().catch(() => {});
}

// =============================================================================
// Profile & Settings Writes
// =============================================================================
export async function dbUpdateProfile(userId, patch) {
  if (!ready() || !userId) return;
  const dbPatch = {};
  if ('name' in patch) dbPatch.name = patch.name;
  if ('email' in patch) dbPatch.email = patch.email;
  if ('phone' in patch) dbPatch.phone = patch.phone;
  if ('gender' in patch) dbPatch.gender = patch.gender;
  if ('dob' in patch) dbPatch.dob = patch.dob || null;
  if ('avatar' in patch) dbPatch.avatar_url = patch.avatar;
  if (Object.keys(dbPatch).length === 0) return;

  const { error } = await supabase.from('profiles').update(dbPatch).eq('id', userId);
  if (error) console.warn('Supabase updateProfile error:', error.message);
}

export async function dbUpdateSettings(userId, patch) {
  if (!ready() || !userId) return;
  const dbPatch = mapSettingsPatchToDb(patch);
  if (Object.keys(dbPatch).length > 0) {
    const { error } = await supabase
      .from('user_settings')
      .upsert({ user_id: userId, ...dbPatch }, { onConflict: 'user_id' });
    if (error) console.warn('Supabase updateSettings error:', error.message);
  }
  await dbUpdateProfile(userId, patch);
}

export async function dbChangePassword(newPassword) {
  if (!ready()) return { ok: false, error: 'Supabase not configured' };
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

// =============================================================================
// Catalog Writes (Admin)
// =============================================================================
function formatCatalogError(error, action) {
  const msg = error?.message || `Failed to ${action} in Supabase.`;
  if (
    error?.code === '42501' ||
    /row-level security/i.test(msg) ||
    /permission denied/i.test(msg)
  ) {
    return `Permission denied by Supabase RLS while trying to ${action}. Sign in with a real Supabase Auth account that has role = 'admin' in public.profiles.`;
  }
  return msg;
}

export async function dbAddCategory(cat) {
  if (!ready()) return { ok: true, local: true };
  const { data, error } = await supabase
    .from('categories')
    .insert({
      id: cat.id,
      label: cat.label,
      image: cat.image,
      is_custom: true,
      sort_order: 200,
    })
    .select()
    .single();
  if (error) {
    const msg = formatCatalogError(error, 'add category');
    console.error('Supabase addCategory error:', error);
    return { ok: false, error: msg };
  }
  return { ok: true, data: mapCategory(data) };
}

export async function dbRemoveCategory(catId) {
  if (!ready()) return { ok: true, local: true };
  const { data, error } = await supabase
    .from('categories')
    .delete()
    .eq('id', catId)
    .select();
  if (error) {
    const msg = formatCatalogError(error, 'remove category');
    console.error('Supabase removeCategory error:', error);
    return { ok: false, error: msg };
  }
  if (!data || data.length === 0) {
    return {
      ok: false,
      error: "Category was not deleted in Supabase. Confirm your account has role = 'admin' in public.profiles.",
    };
  }
  return { ok: true };
}

export async function dbAddProduct(product) {
  if (!ready()) return { ok: true, local: true };
  const { data, error } = await supabase
    .from('products')
    .insert({
      id: product.id,
      name: product.name,
      category_id: product.category,
      category_label: product.categoryLabel,
      tagline: product.tagline,
      price: product.price,
      mrp: product.mrp,
      rating: product.rating,
      reviews_count: product.reviews || 0,
      badge: product.badge || '',
      on_sale: Boolean(product.onSale),
      in_stock: Boolean(product.inStock),
      stock: product.stock ?? 0,
      default_color: product.defaultColor,
      colors: product.colors,
      gallery: product.gallery,
      description: product.description,
      highlights: product.highlights,
      specs: product.specs,
      in_box: product.inBox,
    })
    .select()
    .single();
  if (error) {
    const msg = formatCatalogError(error, 'add product');
    console.error('Supabase addProduct error:', error);
    return { ok: false, error: msg };
  }
  return { ok: true, data: mapProduct(data) };
}

export async function dbUpdateProduct(productId, patch) {
  if (!ready()) return { ok: true, local: true };
  const dbPatch = {};
  if ('stock' in patch) dbPatch.stock = patch.stock;
  if ('inStock' in patch) dbPatch.in_stock = patch.inStock;
  if ('onSale' in patch) dbPatch.on_sale = patch.onSale;
  if ('badge' in patch) dbPatch.badge = patch.badge;
  if ('price' in patch) dbPatch.price = patch.price;
  if ('mrp' in patch) dbPatch.mrp = patch.mrp;
  if (Object.keys(dbPatch).length === 0) return { ok: true };

  const { data, error } = await supabase
    .from('products')
    .update(dbPatch)
    .eq('id', productId)
    .select();
  if (error) {
    const msg = formatCatalogError(error, 'update product');
    console.error('Supabase updateProduct error:', error);
    return { ok: false, error: msg };
  }
  if (!data || data.length === 0) {
    return {
      ok: false,
      error: "Product update was blocked by Supabase RLS. Sign in with an Auth admin account (role = 'admin').",
    };
  }
  return { ok: true, data: mapProduct(data[0]) };
}

export async function dbRemoveProduct(productId) {
  if (!ready()) return { ok: true, local: true };
  const { data, error } = await supabase
    .from('products')
    .delete()
    .eq('id', productId)
    .select();
  if (error) {
    const msg = formatCatalogError(error, 'remove product');
    console.error('Supabase removeProduct error:', error);
    return { ok: false, error: msg };
  }
  if (!data || data.length === 0) {
    return {
      ok: false,
      error: "Product was not removed in Supabase. Sign in with an Auth admin account (role = 'admin').",
    };
  }
  return { ok: true };
}

// =============================================================================
// Addresses & Payment Methods Writes
// =============================================================================
export async function dbAddAddress(userId, addr) {
  if (!ready() || !userId) return null;
  if (addr.isDefault) {
    await supabase.from('addresses').update({ is_default: false }).eq('user_id', userId);
  }
  const { data, error } = await supabase
    .from('addresses')
    .insert({
      user_id: userId,
      label: addr.label || 'Home',
      full_name: addr.fullName,
      phone: addr.phone,
      house_number: addr.houseNumber || '',
      address: addr.address,
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
      country: addr.country || 'India',
      is_default: Boolean(addr.isDefault),
    })
    .select()
    .single();
  if (error) {
    console.warn('Supabase addAddress error:', error.message);
    return null;
  }
  return mapAddress(data);
}

export async function dbUpdateAddress(userId, id, patch) {
  if (!ready() || !userId) return;
  if (patch.isDefault) {
    await supabase.from('addresses').update({ is_default: false }).eq('user_id', userId);
  }
  const dbPatch = {};
  if ('label' in patch) dbPatch.label = patch.label;
  if ('fullName' in patch) dbPatch.full_name = patch.fullName;
  if ('phone' in patch) dbPatch.phone = patch.phone;
  if ('houseNumber' in patch) dbPatch.house_number = patch.houseNumber;
  if ('address' in patch) dbPatch.address = patch.address;
  if ('city' in patch) dbPatch.city = patch.city;
  if ('state' in patch) dbPatch.state = patch.state;
  if ('pincode' in patch) dbPatch.pincode = patch.pincode;
  if ('country' in patch) dbPatch.country = patch.country;
  if ('isDefault' in patch) dbPatch.is_default = patch.isDefault;
  const { error } = await supabase.from('addresses').update(dbPatch).eq('id', id).eq('user_id', userId);
  if (error) console.warn('Supabase updateAddress error:', error.message);
}

export async function dbDeleteAddress(userId, id) {
  if (!ready() || !userId) return;
  const { error } = await supabase.from('addresses').delete().eq('id', id).eq('user_id', userId);
  if (error) console.warn('Supabase deleteAddress error:', error.message);
}

export async function dbAddPaymentMethod(userId, pm) {
  if (!ready() || !userId) return null;
  if (pm.isDefault) {
    await supabase.from('payment_methods').update({ is_default: false }).eq('user_id', userId);
  }
  const { data, error } = await supabase
    .from('payment_methods')
    .insert({
      user_id: userId,
      type: pm.type,
      label: pm.label,
      card_brand: pm.cardBrand || '',
      last4: pm.last4 || '',
      holder_name: pm.holderName || '',
      expiry: pm.expiry || '',
      upi_id: pm.upiId || '',
      is_default: Boolean(pm.isDefault),
    })
    .select()
    .single();
  if (error) {
    console.warn('Supabase addPaymentMethod error:', error.message);
    return null;
  }
  return mapPaymentMethod(data);
}

export async function dbDeletePaymentMethod(userId, id) {
  if (!ready() || !userId) return;
  const { error } = await supabase.from('payment_methods').delete().eq('id', id).eq('user_id', userId);
  if (error) console.warn('Supabase deletePaymentMethod error:', error.message);
}

export async function dbSetDefaultPaymentMethod(userId, id) {
  if (!ready() || !userId) return;
  await supabase.from('payment_methods').update({ is_default: false }).eq('user_id', userId);
  await supabase.from('payment_methods').update({ is_default: true }).eq('id', id).eq('user_id', userId);
}

// =============================================================================
// Wishlist, Reviews, Orders & Support Writes
// =============================================================================
export async function dbToggleWishlist(userId, productId, shouldAdd) {
  if (!ready() || !userId) return;
  if (shouldAdd) {
    const { error } = await supabase
      .from('wishlists')
      .upsert({ user_id: userId, product_id: productId }, { onConflict: 'user_id,product_id' });
    if (error) console.warn('Supabase wishlist add error:', error.message);
  } else {
    const { error } = await supabase
      .from('wishlists')
      .delete()
      .eq('user_id', userId)
      .eq('product_id', productId);
    if (error) console.warn('Supabase wishlist remove error:', error.message);
  }
}

export async function dbAddReview(review) {
  if (!ready()) return null;
  const { data, error } = await supabase
    .from('reviews')
    .insert({
      product_id: review.productId,
      user_id: review.userId && review.userId !== 'guest' ? review.userId : null,
      author: review.author,
      rating: review.rating,
      title: review.title,
      comment: review.comment,
      verified: Boolean(review.verified),
    })
    .select()
    .single();
  if (error) {
    console.warn('Supabase addReview error:', error.message);
    return null;
  }
  return mapReview(data);
}

export async function dbDeleteReview(reviewId) {
  if (!ready()) return;
  const { error } = await supabase.from('reviews').delete().eq('id', reviewId);
  if (error) console.warn('Supabase deleteReview error:', error.message);
}

export async function dbPlaceOrder(order) {
  if (!ready()) return;
  const { error } = await supabase.from('orders').insert({
    id: order.id,
    user_id: order.userId || null,
    status: order.status || 'Processing',
    subtotal: order.subtotal,
    discount: order.discount || 0,
    promo_code: order.promoCode || null,
    coins_redeemed: order.coinsRedeemed || 0,
    coins_discount: order.coinsDiscount || 0,
    coins_earned: order.coinsEarned || 0,
    shipping_fee: order.shippingFee || 0,
    total: order.total,
    delivery_method: order.deliveryMethod,
    payment_method: order.paymentMethod,
    payment_detail: order.paymentDetail || '',
    shipping_address: order.shipping,
    eta_label: order.eta || '',
  });
  if (error) {
    console.warn('Supabase placeOrder error:', error.message);
    return;
  }

  if (order.items?.length) {
    const itemsPayload = order.items.map((it) => ({
      order_id: order.id,
      product_id: it.productId || null,
      name: it.name,
      category_label: it.categoryLabel,
      color_name: it.colorName,
      color_hex: it.colorHex || '#1C1C1E',
      image: it.image || '',
      price: it.price,
      mrp: it.mrp,
      quantity: it.quantity,
    }));
    const { error: itemsErr } = await supabase.from('order_items').insert(itemsPayload);
    if (itemsErr) console.warn('Supabase order_items insert error:', itemsErr.message);
  }
}

export async function dbUpdateOrderStatus(orderId, status) {
  if (!ready()) return;
  const { error } = await supabase.from('orders').update({ status }).eq('id', orderId);
  if (error) console.warn('Supabase updateOrderStatus error:', error.message);
}

export async function dbRecordSession(userId, device = 'Current Browser · Web') {
  if (!ready() || !userId) return;
  await supabase.from('user_sessions').update({ is_current: false }).eq('user_id', userId);
  await supabase.from('user_sessions').insert({
    user_id: userId,
    device,
    location: 'India',
    is_current: true,
  });
}

export async function dbRevokeSession(userId, sessionId) {
  if (!ready() || !userId) return;
  await supabase.from('user_sessions').delete().eq('id', sessionId).eq('user_id', userId);
}

export async function dbSubmitSupportTicket(userId, ticket) {
  if (!ready() || !userId) return;
  const { error } = await supabase.from('support_tickets').insert({
    id: ticket.id,
    user_id: userId,
    category: ticket.category,
    subject: ticket.subject,
    message: ticket.message,
    status: ticket.status || 'Open',
  });
  if (error) console.warn('Supabase supportTicket error:', error.message);
}
