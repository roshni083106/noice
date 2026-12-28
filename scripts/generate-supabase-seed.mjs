import fs from 'node:fs';
import {
  CATEGORIES,
  PROMO_CODES,
  PRODUCTS,
  INITIAL_REVIEWS,
} from '../src/data/products.js';

const q = (s) => "'" + String(s ?? '').replace(/'/g, "''") + "'";
const j = (o) => q(JSON.stringify(o)) + '::jsonb';

const validDate = (str) => {
  const m = {
    Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06',
    Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12',
  };
  const parts = String(str || '').trim().split(/\s+/);
  if (parts.length !== 3) return 'NULL';
  return q(`${parts[2]}-${m[parts[1]] || '12'}-${parts[0].padStart(2, '0')}`);
};

let sql = `-- =============================================================================
-- Noise Storefront — Supabase Seed Data
-- Auto-generated from src/data/products.js by scripts/generate-supabase-seed.mjs
-- Run AFTER supabase/schema.sql in Supabase Dashboard -> SQL Editor.
-- =============================================================================

-- 1. Categories (${CATEGORIES.length})
insert into public.categories (id, label, image, is_custom, sort_order) values
${CATEGORIES.map(
  (c, i) => `  (${[q(c.id), q(c.label), q(c.image), 'false', i].join(', ')})`
).join(',\n')}
on conflict (id) do update set
  label = excluded.label,
  image = excluded.image,
  sort_order = excluded.sort_order;

-- 2. Promo Codes / Offers (${Object.keys(PROMO_CODES).length})
insert into public.promo_codes (code, title, type, value, min_order, tag, valid_till, description, active) values
${Object.values(PROMO_CODES)
  .map(
    (p) =>
      `  (${[
        q(p.code),
        q(p.title),
        q(p.type),
        p.value,
        p.minOrder || 0,
        q(p.tag || ''),
        validDate(p.validTill),
        q(p.description || ''),
        'true',
      ].join(', ')})`
  )
  .join(',\n')}
on conflict (code) do update set
  title = excluded.title,
  value = excluded.value,
  min_order = excluded.min_order,
  valid_till = excluded.valid_till,
  active = excluded.active;

-- 3. Products (${PRODUCTS.length})
insert into public.products (
  id, name, category_id, category_label, tagline, price, mrp, rating,
  reviews_count, badge, on_sale, in_stock, stock, default_color,
  colors, gallery, description, highlights, specs, in_box
) values
${PRODUCTS.map(
  (p, idx) =>
    `  (${[
      q(p.id),
      q(p.name),
      q(p.category),
      q(p.categoryLabel),
      q(p.tagline),
      p.price,
      p.mrp,
      p.rating,
      p.reviews || 0,
      q(p.badge || ''),
      Boolean(p.onSale),
      Boolean(p.inStock),
      15 + ((idx * 7) % 30),
      q(p.defaultColor),
      j(p.colors),
      j(p.gallery),
      q(p.description),
      j(p.highlights),
      j(p.specs),
      j(p.inBox),
    ].join(', ')})`
).join(',\n')}
on conflict (id) do update set
  name = excluded.name,
  price = excluded.price,
  mrp = excluded.mrp,
  on_sale = excluded.on_sale,
  stock = excluded.stock,
  colors = excluded.colors;

-- 4. Initial Sample Reviews (${INITIAL_REVIEWS.length})
insert into public.reviews (product_id, user_id, author, rating, title, comment, verified) values
${INITIAL_REVIEWS.map(
  (r) =>
    `  (${[
      q(r.productId),
      'NULL',
      q(r.author),
      r.rating,
      q(r.title),
      q(r.comment),
      Boolean(r.verified),
    ].join(', ')})`
).join(',\n')};
`;

fs.mkdirSync('./supabase', { recursive: true });
fs.writeFileSync('./supabase/seed.sql', sql, 'utf8');
console.log(
  `Generated supabase/seed.sql: ${CATEGORIES.length} categories, ${Object.keys(PROMO_CODES).length} promo codes, ${PRODUCTS.length} products, ${INITIAL_REVIEWS.length} reviews.`
);
