import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext.jsx';
import { formatINR } from '../data/products.js';
import SectionDrawer from './SectionDrawer.jsx';
import {
  ArrowLeftIcon,
  CloseIcon,
  FolderPlusIcon,
  LogOutIcon,
  MessageIcon,
  MinusIcon,
  PackageIcon,
  PlusIcon,
  SearchIcon,
  ShieldIcon,
  StarIcon,
  TrashIcon,
  TrendingUpIcon,
  UsersIcon,
} from './Icons.jsx';

const ORDER_STATUSES = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];

const IMAGE_PRESETS = [
  { label: 'Watch Obsidian', url: './images/watch-obsidian-square.jpg' },
  { label: 'Watch Graphite', url: './images/watch-round-graphite.jpg' },
  { label: 'Watch Olive', url: './images/watch-olive.jpg' },
  { label: 'Earbuds Charcoal', url: './images/earbuds-charcoal.jpg' },
  { label: 'Earbuds Matte Black', url: './images/earbuds-matte-black.jpg' },
  { label: 'Earbuds Titanium', url: './images/earbuds-titanium.jpg' },
  { label: 'Headphones Sand', url: './images/headphones-sand.jpg' },
  { label: 'Headphones Silver', url: './images/headphones-silver.jpg' },
  { label: 'Headphones Slate', url: './images/headphones-slate.jpg' },
  { label: 'Speaker Cylinder', url: './images/speaker-cylinder.jpg' },
  { label: 'Speaker Ash', url: './images/speaker-ash.jpg' },
  { label: 'Tracker Obsidian', url: './images/tracker-obsidian.jpg' },
  { label: 'Tracker Slate', url: './images/tracker-slate.jpg' },
];

const ADMIN_NAV = [
  { id: 'dashboard', label: 'Sales Dashboard', Icon: TrendingUpIcon },
  { id: 'inventory', label: 'Inventory', Icon: PackageIcon },
  { id: 'orders', label: 'Orders', Icon: PackageIcon },
  { id: 'users', label: 'Customers', Icon: UsersIcon },
  { id: 'reviews', label: 'Reviews', Icon: MessageIcon },
];

const DASH_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'trends', label: 'Revenue & Trends' },
  { id: 'categories', label: 'Category Mix' },
  { id: 'fulfillment', label: 'Fulfillment' },
];

const TREND_BASELINES = {
  '7D': {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    revenue: [42500, 38200, 51900, 48400, 62300, 79800, 68400],
    orders: [14, 12, 18, 16, 21, 27, 23],
  },
  '30D': {
    labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'],
    revenue: [218000, 246000, 231000, 289000, 314000, 342000],
    orders: [74, 83, 79, 98, 108, 116],
  },
  '6M': {
    labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    revenue: [612000, 684000, 745000, 920000, 1185000, 1340000],
    orders: [210, 238, 256, 315, 402, 468],
  },
  '1Y': {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    revenue: [480000, 515000, 560000, 535000, 608000, 642000, 612000, 684000, 745000, 920000, 1185000, 1340000],
    orders: [165, 174, 192, 181, 206, 224, 210, 238, 256, 315, 402, 468],
  },
};

/* Clean flat SVG Line Chart with interactive hover points & zero gradients */
function LineChart({
  labels,
  values,
  secondaryValues = null,
  formatValue = (v) => String(v),
  height = 240,
  primaryLabel = 'Series',
  secondaryLabel = 'Target',
}) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const width = 680;
  const padL = 56;
  const padR = 24;
  const padT = 22;
  const padB = 34;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;

  const allVals = secondaryValues ? [...values, ...secondaryValues] : values;
  const rawMax = Math.max(10, ...allVals);
  const maxVal = rawMax * 1.15;
  const ticks = [0, 0.25, 0.5, 0.75, 1];

  const getX = (i) =>
    values.length <= 1 ? padL + chartW / 2 : padL + (i / (values.length - 1)) * chartW;
  const getY = (v) => padT + chartH - (v / maxVal) * chartH;

  const linePath = values
    .map((v, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(v).toFixed(1)}`)
    .join(' ');

  const secPath = secondaryValues
    ? secondaryValues
        .map((v, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(v).toFixed(1)}`)
        .join(' ')
    : '';

  const activeIdx = hoverIdx !== null ? hoverIdx : values.length - 1;

  return (
    <div className="linechart-wrap">
      <div className="linechart-tooltip-bar tabular">
        <span className="linechart-point-label">
          <strong>{labels[activeIdx]}</strong>
        </span>
        <span className="linechart-legend-item">
          <span className="linechart-swatch primary" />
          {primaryLabel}: <strong>{formatValue(values[activeIdx])}</strong>
        </span>
        {secondaryValues && (
          <span className="linechart-legend-item">
            <span className="linechart-swatch secondary" />
            {secondaryLabel}: <strong>{formatValue(secondaryValues[activeIdx])}</strong>
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="linechart-svg"
        role="img"
        aria-label={`${primaryLabel} line graph`}
        onMouseLeave={() => setHoverIdx(null)}
      >
        {/* Horizontal Gridlines & Y-Axis Labels */}
        {ticks.map((t) => {
          const val = Math.round(maxVal * t);
          const y = getY(val);
          return (
            <g key={t}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                className="lc-grid"
                strokeDasharray={t === 0 ? undefined : '4 4'}
              />
              <text x={padL - 10} y={y + 4} textAnchor="end" className="lc-axis-text">
                {val >= 100000
                  ? `${(val / 100000).toFixed(1)}L`
                  : val >= 1000
                  ? `${Math.round(val / 1000)}k`
                  : val}
              </text>
            </g>
          );
        })}

        {/* Vertical Hover Guideline */}
        <line
          x1={getX(activeIdx)}
          y1={padT}
          x2={getX(activeIdx)}
          y2={padT + chartH}
          className="lc-hover-guide"
        />

        {/* Secondary Target Line */}
        {secPath && (
          <path d={secPath} fill="none" className="lc-line-secondary" strokeDasharray="5 5" />
        )}

        {/* Primary Line */}
        <path d={linePath} fill="none" className="lc-line-primary" />

        {/* Data Points + X-Axis Labels */}
        {values.map((v, i) => {
          const x = getX(i);
          const y = getY(v);
          const isCurrent = i === activeIdx;
          return (
            <g
              key={labels[i] + i}
              onMouseEnter={() => setHoverIdx(i)}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x={x - chartW / Math.max(2, values.length) / 2}
                y={padT}
                width={chartW / Math.max(1, values.length)}
                height={chartH + 24}
                fill="transparent"
              />
              <circle
                cx={x}
                cy={y}
                r={isCurrent ? 5.5 : 3.5}
                className={isCurrent ? 'lc-dot active' : 'lc-dot'}
              />
              <text
                x={x}
                y={height - 10}
                textAnchor="middle"
                className={isCurrent ? 'lc-axis-text active' : 'lc-axis-text'}
              >
                {labels[i]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function AdminView() {
  const {
    currentUser,
    categories,
    addCategory,
    removeCategory,
    products,
    addProduct,
    removeProduct,
    updateProduct,
    orders,
    users,
    reviews,
    deleteReview,
    isSupabaseConfigured,
    supabaseAuthActive,
    logout,
    openLogin,
    openProduct,
    setView,
    updateOrderStatus,
  } = useStore();

  const [tab, setTab] = useState('dashboard'); // 'dashboard' | 'inventory' | 'orders' | 'users' | 'reviews'
  const [dashTab, setDashTab] = useState('overview'); // 'overview' | 'trends' | 'categories' | 'fulfillment'
  const [timeframe, setTimeframe] = useState('6M');

  // Inventory filters & pagination
  const [invCategory, setInvCategory] = useState('all');
  const [invSearch, setInvSearch] = useState('');
  const [invStatus, setInvStatus] = useState('all');
  const [invPage, setInvPage] = useState(1);
  const [invPerPage, setInvPerPage] = useState(6);

  // Add Product modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [addError, setAddError] = useState('');
  const [savingProd, setSavingProd] = useState(false);
  const [newProd, setNewProd] = useState({
    name: '',
    category: 'smart-watches',
    tagline: '',
    price: '',
    mrp: '',
    stock: '25',
    badge: 'New',
    colorName: 'Obsidian Black',
    colorHex: '#1C1C1E',
    image: './images/watch-obsidian-square.jpg',
    description: '',
  });

  // Add Category modal
  const [showCatModal, setShowCatModal] = useState(false);
  const [catError, setCatError] = useState('');
  const [savingCat, setSavingCat] = useState(false);
  const [newCat, setNewCat] = useState({
    label: '',
    image: './images/hero-showcase.jpg',
  });

  // Delete product confirmation modal
  const [deleteTarget, setDeleteTarget] = useState(null);

  const productCategories = categories.filter((c) => c.id !== 'all');

  const analytics = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'Cancelled');
    const liveRevenue = activeOrders.reduce((s, o) => s + (o.total || 0), 0);
    const totalOrders = orders.length;
    const unitsSold = activeOrders.reduce(
      (s, o) => s + o.items.reduce((is, i) => is + i.quantity, 0),
      0
    );
    const totalDiscounts = activeOrders.reduce(
      (s, o) => s + (o.discount || 0) + (o.coinsDiscount || 0),
      0
    );
    const inventoryValue = products.reduce(
      (s, p) => s + p.price * (typeof p.stock === 'number' ? p.stock : 0),
      0
    );
    const lowStockCount = products.filter(
      (p) => (typeof p.stock === 'number' ? p.stock : 0) <= 10
    ).length;
    const outOfStockCount = products.filter(
      (p) => (typeof p.stock === 'number' ? p.stock : 0) === 0
    ).length;

    const statusCounts = ORDER_STATUSES.reduce((acc, st) => {
      acc[st] = orders.filter((o) => (o.status || 'Processing') === st).length;
      return acc;
    }, {});

    const byCategory = productCategories.map((cat) => {
      const items = products.filter((p) => p.category === cat.id);
      const stockUnits = items.reduce(
        (s, p) => s + (typeof p.stock === 'number' ? p.stock : 0),
        0
      );
      const stockValue = items.reduce(
        (s, p) => s + p.price * (typeof p.stock === 'number' ? p.stock : 0),
        0
      );
      const avgPrice =
        items.length > 0
          ? items.reduce((s, p) => s + p.price, 0) / items.length
          : 0;
      return {
        id: cat.id,
        label: cat.label,
        count: items.length,
        onSale: items.filter((p) => p.onSale).length,
        stockUnits,
        stockValue,
        avgPrice,
        custom: Boolean(cat.custom),
      };
    });

    // Trend series adds live placed order revenue/count onto the latest period
    const base = TREND_BASELINES[timeframe] || TREND_BASELINES['6M'];
    const revSeries = base.revenue.map((v, i) =>
      i === base.revenue.length - 1 ? v + liveRevenue : v
    );
    const ordSeries = base.orders.map((v, i) =>
      i === base.orders.length - 1 ? v + totalOrders : v
    );
    const revTarget = revSeries.map((v) => Math.round(v * 0.92));

    const periodRevenue = revSeries.reduce((s, v) => s + v, 0);
    const periodOrders = ordSeries.reduce((s, v) => s + v, 0);
    const avgOrderValue =
      periodOrders > 0 ? Math.round(periodRevenue / periodOrders) : 0;

    const topRated = [...products]
      .sort((a, b) => b.rating - a.rating || b.reviews - a.reviews)
      .slice(0, 5);

    return {
      liveRevenue,
      periodRevenue,
      periodOrders,
      avgOrderValue,
      totalOrders,
      unitsSold,
      totalDiscounts,
      inventoryValue,
      lowStockCount,
      outOfStockCount,
      statusCounts,
      byCategory,
      labels: base.labels,
      revSeries,
      revTarget,
      ordSeries,
      topRated,
    };
  }, [orders, products, productCategories, timeframe]);

  const filteredInventory = useMemo(() => {
    return products.filter((p) => {
      if (invCategory !== 'all' && p.category !== invCategory) return false;
      const stock = typeof p.stock === 'number' ? p.stock : 0;
      if (invStatus === 'in-stock' && stock <= 0) return false;
      if (invStatus === 'low-stock' && (stock === 0 || stock > 10)) return false;
      if (invStatus === 'out-of-stock' && stock > 0) return false;
      if (invStatus === 'on-sale' && !p.onSale) return false;
      if (invSearch.trim()) {
        const q = invSearch.toLowerCase().trim();
        return (
          p.name.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, invCategory, invStatus, invSearch]);

  const totalPages = Math.max(1, Math.ceil(filteredInventory.length / invPerPage));
  const safePage = Math.min(invPage, totalPages);
  const startIdx = (safePage - 1) * invPerPage;
  const pagedInventory = filteredInventory.slice(startIdx, startIdx + invPerPage);

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <section className="portal-page">
        <div className="container">
          <div className="confirm-card">
            <div className="portal-guard-icon">
              <ShieldIcon size={22} />
            </div>
            <h1>Admin access required</h1>
            <p>
              Sign in with an administrator account to access the Sales Dashboard
              and Inventory console.
            </p>
            <div className="portal-guard-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => openLogin('admin')}
              >
                Open Admin Login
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

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (newProd.name.trim().length < 2) {
      setAddError('Product name is required.');
      return;
    }
    if (newProd.tagline.trim().length < 4) {
      setAddError('Enter a short product tagline.');
      return;
    }
    const price = Number(newProd.price);
    const mrp = Number(newProd.mrp || newProd.price);
    if (!price || price <= 0) {
      setAddError('Enter a valid selling price.');
      return;
    }
    if (mrp < price) {
      setAddError('MRP must be greater than or equal to the selling price.');
      return;
    }
    const cat = productCategories.find((c) => c.id === newProd.category);
    setSavingProd(true);
    setAddError('');
    try {
      const res = await addProduct({
        ...newProd,
        categoryLabel: cat?.label || 'Electronics',
        price,
        mrp,
        stock: Math.max(0, Number(newProd.stock) || 0),
      });
      if (!res?.ok) {
        setAddError(res?.error || 'Could not save product to Supabase.');
        return;
      }
      setShowAddModal(false);
      setInvCategory('all');
      setInvPage(1);
      setNewProd({
        name: '',
        category: productCategories[0]?.id || 'smart-watches',
        tagline: '',
        price: '',
        mrp: '',
        stock: '25',
        badge: 'New',
        colorName: 'Obsidian Black',
        colorHex: '#1C1C1E',
        image: './images/watch-obsidian-square.jpg',
        description: '',
      });
    } finally {
      setSavingProd(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    setSavingCat(true);
    setCatError('');
    try {
      const res = await addCategory(newCat);
      if (!res.ok) {
        setCatError(res.error);
        return;
      }
      setShowCatModal(false);
      setNewCat({ label: '', image: './images/hero-showcase.jpg' });
      setInvCategory(res.category.id);
      setInvPage(1);
    } finally {
      setSavingCat(false);
    }
  };

  return (
    <section className="portal-page portal-page-admin">
      <div className="container">
        <div className="pdp-topbar">
          <button
            type="button"
            className="checkout-back"
            style={{ marginBottom: 0 }}
            onClick={() => {
              setView('store');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <ArrowLeftIcon size={15} />
            Back to Storefront
          </button>
          <div className="portal-header-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setTab('inventory');
                setShowCatModal(true);
              }}
            >
              <FolderPlusIcon size={14} />
              Add Category
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setTab('inventory');
                setShowAddModal(true);
              }}
            >
              <PlusIcon size={14} />
              Add Product
            </button>
          </div>
        </div>

        <div className="settings-page-head">
          <h1>Admin Console</h1>
          <p>
            Sales analytics, categorized inventory management, orders, and reviews.
          </p>
        </div>

        {isSupabaseConfigured && !supabaseAuthActive && (
          <div className="auth-alert auth-alert-error" style={{ marginBottom: 16 }}>
            <strong>Local Demo Session Active:</strong> You are not signed in via{' '}
            <strong>Supabase Auth</strong>, so Row Level Security (RLS) will block
            adding/editing/removing products in your database. Create your admin user
            in <em>Supabase → Authentication → Users</em>, run{' '}
            <code>
              update public.profiles set role = &apos;admin&apos; where email =
              &apos;{currentUser.email}&apos;;
            </code>{' '}
            in SQL Editor, then sign out and sign back in.
          </div>
        )}

        {/* Collapsible Left Vertical Drawer for Admin Sections */}
        <SectionDrawer
          buttonLabel="Admin Menu"
          title={currentUser.name}
          subtitle="Store Administrator"
          avatar={
            <div className="portal-avatar portal-avatar-admin" style={{ width: 34, height: 34 }}>
              <ShieldIcon size={15} />
            </div>
          }
          items={ADMIN_NAV.map((item) => ({
            ...item,
            badge:
              item.id === 'inventory'
                ? products.length
                : item.id === 'orders'
                ? orders.length
                : item.id === 'users'
                ? users.length
                : item.id === 'reviews'
                ? reviews.length
                : null,
          }))}
          activeId={tab}
          onSelect={setTab}
          footer={
            <button
              type="button"
              className="btn btn-secondary btn-sm btn-block"
              onClick={logout}
            >
              <LogOutIcon size={14} />
              Sign Out
            </button>
          }
        />

        <div className="settings-panel">
            {/* 1. PROFESSIONAL SALES DASHBOARD */}
            {tab === 'dashboard' && (
              <div className="admin-dash-stack">
                {/* Dashboard Sub-Navigation Bar + Timeframe */}
                <div className="dash-nav-bar">
                  <div className="dash-nav-tabs" role="tablist" aria-label="Dashboard views">
                    {DASH_TABS.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        role="tab"
                        aria-selected={dashTab === t.id}
                        className={`dash-nav-btn${dashTab === t.id ? ' active' : ''}`}
                        onClick={() => setDashTab(t.id)}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <div className="dash-timeframe" role="group" aria-label="Select timeframe">
                    {Object.keys(TREND_BASELINES).map((tf) => (
                      <button
                        key={tf}
                        type="button"
                        className={`tf-btn${timeframe === tf ? ' active' : ''}`}
                        onClick={() => setTimeframe(tf)}
                      >
                        {tf}
                      </button>
                    ))}
                  </div>
                </div>

                {/* KPI Strip */}
                <div className="kpi-grid">
                  <div className="kpi-card">
                    <div className="kpi-label">Revenue ({timeframe})</div>
                    <div className="kpi-value tabular">
                      {formatINR(analytics.periodRevenue)}
                    </div>
                    <div className="kpi-hint kpi-positive">
                      Live orders: {formatINR(analytics.liveRevenue)}
                    </div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-label">Orders ({timeframe})</div>
                    <div className="kpi-value tabular">
                      {analytics.periodOrders.toLocaleString('en-IN')}
                    </div>
                    <div className="kpi-hint tabular">
                      Avg value: {formatINR(analytics.avgOrderValue)}
                    </div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-label">Inventory Value</div>
                    <div className="kpi-value tabular">
                      {formatINR(analytics.inventoryValue)}
                    </div>
                    <div className="kpi-hint tabular">
                      {products.length} SKUs · {productCategories.length} categories
                    </div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-label">Stock Alerts</div>
                    <div className="kpi-value tabular">
                      {analytics.lowStockCount}
                    </div>
                    <div className="kpi-hint tabular">
                      {analytics.outOfStockCount} out of stock
                    </div>
                  </div>
                </div>

                {/* Overview & Trends: Line Graphs */}
                {(dashTab === 'overview' || dashTab === 'trends') && (
                  <div className={dashTab === 'trends' ? 'admin-dash-stack' : 'dash-charts-grid'}>
                    <div className="portal-card">
                      <div className="portal-card-head">
                        <div>
                          <h2>Revenue Trend ({timeframe})</h2>
                          <p className="portal-card-sub">
                            Baseline demo series with live placed order revenue added to the latest period.
                          </p>
                        </div>
                      </div>
                      <LineChart
                        labels={analytics.labels}
                        values={analytics.revSeries}
                        secondaryValues={analytics.revTarget}
                        primaryLabel="Revenue"
                        secondaryLabel="Target"
                        formatValue={(v) => formatINR(v)}
                        height={250}
                      />
                    </div>

                    <div className="portal-card">
                      <div className="portal-card-head">
                        <div>
                          <h2>Orders Volume ({timeframe})</h2>
                          <p className="portal-card-sub">
                            Completed order count trajectory across the selected period.
                          </p>
                        </div>
                      </div>
                      <LineChart
                        labels={analytics.labels}
                        values={analytics.ordSeries}
                        primaryLabel="Orders"
                        formatValue={(v) => `${v} orders`}
                        height={250}
                      />
                    </div>
                  </div>
                )}

                {/* Category Mix */}
                {(dashTab === 'overview' || dashTab === 'categories') && (
                  <div className="portal-card">
                    <div className="portal-card-head">
                      <div>
                        <h2>Category Performance &amp; Stock Mix</h2>
                        <p className="portal-card-sub">
                          Click any category to inspect or edit its products in Inventory.
                        </p>
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          setTab('inventory');
                          setShowCatModal(true);
                        }}
                      >
                        <FolderPlusIcon size={14} />
                        Add Category
                      </button>
                    </div>
                    <div className="table-wrap">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Category</th>
                            <th>SKUs</th>
                            <th>Stock Units</th>
                            <th>Avg Price</th>
                            <th>Stock Value</th>
                            <th>On Sale</th>
                          </tr>
                        </thead>
                        <tbody>
                          {analytics.byCategory.map((cat) => (
                            <tr key={cat.id}>
                              <td>
                                <button
                                  type="button"
                                  className="bar-cat-btn"
                                  onClick={() => {
                                    setInvCategory(cat.id);
                                    setInvPage(1);
                                    setTab('inventory');
                                  }}
                                >
                                  {cat.label}
                                </button>
                              </td>
                              <td className="tabular">{cat.count}</td>
                              <td className="tabular">{cat.stockUnits}</td>
                              <td className="tabular">{formatINR(cat.avgPrice)}</td>
                              <td className="tabular">
                                <strong>{formatINR(cat.stockValue)}</strong>
                              </td>
                              <td className="tabular">{cat.onSale}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Fulfillment & Top Products */}
                {(dashTab === 'overview' || dashTab === 'fulfillment') && (
                  <div className="dash-charts-grid">
                    <div className="portal-card">
                      <div className="portal-card-head">
                        <h2>Order Fulfillment Status</h2>
                      </div>
                      <div className="status-breakdown">
                        {ORDER_STATUSES.map((st) => {
                          const count = analytics.statusCounts[st] || 0;
                          const pct =
                            analytics.totalOrders > 0
                              ? Math.round((count / analytics.totalOrders) * 100)
                              : 0;
                          return (
                            <div key={st} className="status-breakdown-row">
                              <span className={`status-pill status-${st.toLowerCase()}`}>
                                {st}
                              </span>
                              <div className="bar-chart-track">
                                <div
                                  className="bar-chart-fill"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <strong className="tabular">{count}</strong>
                            </div>
                          );
                        })}
                      </div>
                      <div className="dash-mini-metrics tabular">
                        <div>
                          <span>Live Orders</span>
                          <strong>{analytics.totalOrders}</strong>
                        </div>
                        <div>
                          <span>Units Sold</span>
                          <strong>{analytics.unitsSold}</strong>
                        </div>
                        <div>
                          <span>Discounts</span>
                          <strong>{formatINR(analytics.totalDiscounts)}</strong>
                        </div>
                      </div>
                    </div>

                    <div className="portal-card">
                      <div className="portal-card-head">
                        <h2>Top Rated Products</h2>
                      </div>
                      <div className="top-products-list">
                        {analytics.topRated.map((p) => (
                          <div key={p.id} className="top-product-row">
                            <img src={p.colors[0].image} alt={p.name} />
                            <div>
                              <button
                                type="button"
                                className="bar-cat-btn"
                                onClick={() => openProduct(p.id)}
                              >
                                {p.name}
                              </button>
                              <span className="table-sub">
                                {p.categoryLabel} · {p.stock ?? 0} in stock
                              </span>
                            </div>
                            <div className="top-product-right tabular">
                              <strong>{formatINR(p.price)}</strong>
                              <span className="product-rating">
                                <StarIcon size={12} /> {p.rating.toFixed(1)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 2. INVENTORY MANAGEMENT */}
            {tab === 'inventory' && (
              <div className="portal-card">
                <div className="portal-card-head">
                  <div>
                    <h2>Inventory Management</h2>
                    <p className="portal-card-sub">
                      Categorize products, create new categories, adjust stock, and navigate pages.
                    </p>
                  </div>
                  <div className="portal-header-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setCatError('');
                        setShowCatModal(true);
                      }}
                    >
                      <FolderPlusIcon size={14} />
                      Add Category
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        setAddError('');
                        setShowAddModal(true);
                      }}
                    >
                      <PlusIcon size={14} />
                      Add Product
                    </button>
                  </div>
                </div>

                {/* Categorized Inventory Navigation Pills */}
                <div className="inv-cat-nav" role="group" aria-label="Inventory categories">
                  <button
                    type="button"
                    className={`pill${invCategory === 'all' ? ' active' : ''}`}
                    onClick={() => {
                      setInvCategory('all');
                      setInvPage(1);
                    }}
                  >
                    All ({products.length})
                  </button>
                  {productCategories.map((cat) => {
                    const count = products.filter((p) => p.category === cat.id).length;
                    return (
                      <div key={cat.id} className="cat-pill-wrap">
                        <button
                          type="button"
                          className={`pill${invCategory === cat.id ? ' active' : ''}`}
                          onClick={() => {
                            setInvCategory(cat.id);
                            setInvPage(1);
                          }}
                        >
                          {cat.label} ({count})
                        </button>
                        {cat.custom && count === 0 && (
                          <button
                            type="button"
                            className="cat-pill-remove"
                            title={`Remove empty category ${cat.label}`}
                            aria-label={`Remove ${cat.label}`}
                            onClick={() => removeCategory(cat.id)}
                          >
                            <CloseIcon size={11} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Search & Status Toolbar */}
                <div className="inv-toolbar">
                  <div className="inv-search-wrap">
                    <SearchIcon size={15} />
                    <input
                      type="search"
                      placeholder="Search product name, tagline, or category..."
                      value={invSearch}
                      onChange={(e) => {
                        setInvSearch(e.target.value);
                        setInvPage(1);
                      }}
                    />
                  </div>
                  <div className="inv-filter-right">
                    <select
                      className="sort-select"
                      value={invStatus}
                      aria-label="Filter stock status"
                      onChange={(e) => {
                        setInvStatus(e.target.value);
                        setInvPage(1);
                      }}
                    >
                      <option value="all">All Status</option>
                      <option value="in-stock">In Stock</option>
                      <option value="low-stock">Low Stock (≤ 10)</option>
                      <option value="out-of-stock">Out of Stock</option>
                      <option value="on-sale">On Sale</option>
                    </select>
                    <select
                      className="sort-select"
                      value={invPerPage}
                      aria-label="Items per page"
                      onChange={(e) => {
                        setInvPerPage(Number(e.target.value));
                        setInvPage(1);
                      }}
                    >
                      <option value={6}>6 / page</option>
                      <option value={8}>8 / page</option>
                      <option value={12}>12 / page</option>
                    </select>
                  </div>
                </div>

                {pagedInventory.length === 0 ? (
                  <div className="portal-empty">
                    <p>No products in this category yet.</p>
                    <div className="portal-guard-actions">
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          if (invCategory !== 'all') {
                            setNewProd((p) => ({ ...p, category: invCategory }));
                          }
                          setShowAddModal(true);
                        }}
                      >
                        <PlusIcon size={14} />
                        Add Product Here
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          setInvCategory('all');
                          setInvSearch('');
                          setInvStatus('all');
                          setInvPage(1);
                        }}
                      >
                        Show All Products
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>Category</th>
                          <th>Price / MRP</th>
                          <th>Stock</th>
                          <th>Status</th>
                          <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pagedInventory.map((product) => {
                          const stock =
                            typeof product.stock === 'number' ? product.stock : 0;
                          const stockBadge =
                            stock === 0
                              ? { cls: 'status-cancelled', label: 'Out of Stock' }
                              : stock <= 10
                              ? { cls: 'status-sale', label: 'Low Stock' }
                              : product.onSale
                              ? { cls: 'status-shipped', label: 'On Sale' }
                              : { cls: 'status-delivered', label: 'In Stock' };
                          return (
                            <tr key={product.id}>
                              <td>
                                <div className="table-product">
                                  <img
                                    src={product.colors[0].image}
                                    alt={product.name}
                                  />
                                  <div>
                                    <button
                                      type="button"
                                      className="bar-cat-btn"
                                      onClick={() => openProduct(product.id)}
                                    >
                                      {product.name}
                                    </button>
                                    <span className="table-sub">
                                      {product.colors.length} finish · ★ {product.rating}
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td>{product.categoryLabel}</td>
                              <td className="tabular">
                                <strong>{formatINR(product.price)}</strong>
                                {product.mrp > product.price && (
                                  <span className="table-sub" style={{ textDecoration: 'line-through' }}>
                                    {formatINR(product.mrp)}
                                  </span>
                                )}
                              </td>
                              <td>
                                <div className="inv-stock-stepper">
                                  <button
                                    type="button"
                                    aria-label={`Decrease stock for ${product.name}`}
                                    onClick={() =>
                                      updateProduct(product.id, {
                                        stock: Math.max(0, stock - 1),
                                      })
                                    }
                                  >
                                    <MinusIcon size={11} />
                                  </button>
                                  <span className="tabular">{stock}</span>
                                  <button
                                    type="button"
                                    aria-label={`Increase stock for ${product.name}`}
                                    onClick={() =>
                                      updateProduct(product.id, { stock: stock + 1 })
                                    }
                                  >
                                    <PlusIcon size={11} />
                                  </button>
                                </div>
                              </td>
                              <td>
                                <span className={`status-pill ${stockBadge.cls}`}>
                                  {stockBadge.label}
                                </span>
                              </td>
                              <td>
                                <div className="inv-row-actions">
                                  <button
                                    type="button"
                                    className="btn btn-secondary btn-sm"
                                    style={{ height: 30, padding: '0 10px', fontSize: 11.5 }}
                                    onClick={() =>
                                      updateProduct(product.id, {
                                        onSale: !product.onSale,
                                        badge: !product.onSale ? 'Sale' : '',
                                      })
                                    }
                                  >
                                    {product.onSale ? 'End Sale' : 'Mark Sale'}
                                  </button>
                                  <button
                                    type="button"
                                    className="btn-ghost"
                                    style={{ color: '#b91c1c' }}
                                    aria-label={`Remove ${product.name}`}
                                    onClick={() => setDeleteTarget(product)}
                                  >
                                    <TrashIcon size={15} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {filteredInventory.length > 0 && (
                  <div className="pagination-bar" aria-label="Inventory page navigation">
                    <span className="table-sub tabular">
                      Showing {startIdx + 1}–
                      {Math.min(startIdx + invPerPage, filteredInventory.length)} of{' '}
                      {filteredInventory.length} products
                    </span>
                    <div className="pagination-controls">
                      <button
                        type="button"
                        className="page-btn"
                        disabled={safePage <= 1}
                        onClick={() => setInvPage((p) => Math.max(1, p - 1))}
                      >
                        Previous
                      </button>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                        (num) => (
                          <button
                            key={num}
                            type="button"
                            className={`page-btn tabular${num === safePage ? ' active' : ''}`}
                            aria-current={num === safePage ? 'page' : undefined}
                            onClick={() => setInvPage(num)}
                          >
                            {num}
                          </button>
                        )
                      )}
                      <button
                        type="button"
                        className="page-btn"
                        disabled={safePage >= totalPages}
                        onClick={() => setInvPage((p) => Math.min(totalPages, p + 1))}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 3. ORDERS */}
            {tab === 'orders' && (
              <div className="portal-card">
                <div className="portal-card-head">
                  <h2>Customer Orders</h2>
                </div>
                {orders.length === 0 ? (
                  <div className="portal-empty">
                    <p>No storefront orders yet. Place a test order from the store to manage it here.</p>
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => setView('store')}>
                      Visit Storefront
                    </button>
                  </div>
                ) : (
                  <div className="table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Customer</th>
                          <th>Date</th>
                          <th>Items</th>
                          <th>Coins</th>
                          <th>Total</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((order) => (
                          <tr key={order.id}>
                            <td className="tabular"><strong>{order.id}</strong></td>
                            <td>
                              <div>{order.shipping?.fullName || 'Guest'}</div>
                              <span className="table-sub">{order.shipping?.email || '—'}</span>
                            </td>
                            <td>{order.date}</td>
                            <td className="tabular">{order.items.reduce((s, i) => s + i.quantity, 0)}</td>
                            <td className="tabular">
                              {order.coinsEarned > 0 ? `+${order.coinsEarned}` : '0'}
                              {order.coinsRedeemed > 0 ? ` / −${order.coinsRedeemed}` : ''}
                            </td>
                            <td className="tabular"><strong>{formatINR(order.total)}</strong></td>
                            <td>
                              <select
                                aria-label={`Status for order ${order.id}`}
                                className="status-select"
                                value={order.status || 'Processing'}
                                onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                              >
                                {ORDER_STATUSES.map((st) => (
                                  <option key={st} value={st}>{st}</option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* 4. CUSTOMERS */}
            {tab === 'users' && (
              <div className="portal-card">
                <div className="portal-card-head">
                  <h2>Registered Accounts</h2>
                </div>
                <div className="table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Sound Coins</th>
                        <th>Joined</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id}>
                          <td><strong>{u.name}</strong></td>
                          <td>{u.email}</td>
                          <td>
                            <span className={`status-pill ${u.role === 'admin' ? 'status-admin' : 'status-processing'}`}>
                              {u.role === 'admin' ? 'Admin' : 'Customer'}
                            </span>
                          </td>
                          <td className="tabular">{u.coins || 0}</td>
                          <td>{u.joined || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 5. REVIEWS */}
            {tab === 'reviews' && (
              <div className="portal-card">
                <div className="portal-card-head">
                  <h2>Customer Reviews Moderation</h2>
                </div>
                {reviews.length === 0 ? (
                  <div className="portal-empty"><p>No customer reviews posted yet.</p></div>
                ) : (
                  <div className="table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>Reviewer</th>
                          <th>Rating</th>
                          <th>Headline</th>
                          <th>Date</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reviews.map((rev) => {
                          const prod = products.find((p) => p.id === rev.productId);
                          return (
                            <tr key={rev.id}>
                              <td><strong>{prod ? prod.name : rev.productId}</strong></td>
                              <td>{rev.author}</td>
                              <td className="tabular">
                                <span className="product-rating"><StarIcon size={12} /> {rev.rating}.0</span>
                              </td>
                              <td>
                                <div>{rev.title}</div>
                                <span className="table-sub">
                                  {rev.comment.slice(0, 72)}{rev.comment.length > 72 ? '…' : ''}
                                </span>
                              </td>
                              <td>{rev.date}</td>
                              <td>
                                <button
                                  type="button"
                                  className="btn-ghost"
                                  style={{ color: '#b91c1c' }}
                                  aria-label="Delete review"
                                  onClick={() => deleteReview(rev.id)}
                                >
                                  <TrashIcon size={15} />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
      </div>

      {/* Add Category Modal */}
      {showCatModal && (
        <div className="overlay" role="dialog" aria-modal="true" aria-label="Add new category" onClick={() => setShowCatModal(false)}>
          <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-dialog-head">
              <h3>Add New Inventory Category</h3>
              <button type="button" className="icon-btn" aria-label="Close modal" onClick={() => setShowCatModal(false)}>
                <CloseIcon size={17} />
              </button>
            </div>
            {catError && (
              <div className="auth-alert auth-alert-error" style={{ marginBottom: 14 }}>
                {catError}
              </div>
            )}
            <form className="auth-form" onSubmit={handleAddCategory}>
              <div className="field">
                <label htmlFor="cat-name">Category Name</label>
                <input
                  id="cat-name"
                  type="text"
                  placeholder="e.g. Soundbars, Smart Rings, Chargers"
                  value={newCat.label}
                  onChange={(e) => setNewCat((c) => ({ ...c, label: e.target.value }))}
                />
              </div>
              <div className="field">
                <label htmlFor="cat-img">Cover Image Asset</label>
                <div className="ap-img-row">
                  <img src={newCat.image} alt="" className="ap-img-preview" />
                  <select
                    id="cat-img"
                    value={newCat.image}
                    onChange={(e) => setNewCat((c) => ({ ...c, image: e.target.value }))}
                  >
                    <option value="./images/hero-showcase.jpg">Store Showcase</option>
                    {IMAGE_PRESETS.map((img) => (
                      <option key={img.url} value={img.url}>{img.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="confirm-dialog-actions">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowCatModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={savingCat}>
                  <FolderPlusIcon size={14} />
                  {savingCat ? 'Saving...' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="overlay" role="dialog" aria-modal="true" aria-label="Add new product" onClick={() => setShowAddModal(false)}>
          <div className="confirm-dialog admin-add-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-dialog-head">
              <h3>Add New Product to Inventory</h3>
              <button type="button" className="icon-btn" aria-label="Close modal" onClick={() => setShowAddModal(false)}>
                <CloseIcon size={17} />
              </button>
            </div>
            {addError && (
              <div className="auth-alert auth-alert-error" style={{ marginBottom: 14 }}>
                {addError}
              </div>
            )}
            <form className="form-grid" onSubmit={handleAddProduct}>
              <div className="field field-full">
                <label htmlFor="ap-name">Product Name</label>
                <input id="ap-name" type="text" placeholder="e.g. ColorFit Nova Pro" value={newProd.name} onChange={(e) => setNewProd((p) => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="field">
                <label htmlFor="ap-cat">Category</label>
                <select id="ap-cat" value={newProd.category} onChange={(e) => setNewProd((p) => ({ ...p, category: e.target.value }))}>
                  {productCategories.map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="ap-badge">Badge</label>
                <select id="ap-badge" value={newProd.badge} onChange={(e) => setNewProd((p) => ({ ...p, badge: e.target.value }))}>
                  <option value="New">New</option>
                  <option value="Sale">Sale</option>
                  <option value="Bestseller">Bestseller</option>
                  <option value="None">None</option>
                </select>
              </div>
              <div className="field field-full">
                <label htmlFor="ap-tagline">Short Tagline</label>
                <input id="ap-tagline" type="text" placeholder='e.g. 1.96" AMOLED & 10-day battery' value={newProd.tagline} onChange={(e) => setNewProd((p) => ({ ...p, tagline: e.target.value }))} />
              </div>
              <div className="field">
                <label htmlFor="ap-price">Selling Price (₹)</label>
                <input id="ap-price" type="number" min={1} placeholder="2999" value={newProd.price} onChange={(e) => setNewProd((p) => ({ ...p, price: e.target.value }))} />
              </div>
              <div className="field">
                <label htmlFor="ap-mrp">MRP (₹)</label>
                <input id="ap-mrp" type="number" min={1} placeholder="4999" value={newProd.mrp} onChange={(e) => setNewProd((p) => ({ ...p, mrp: e.target.value }))} />
              </div>
              <div className="field">
                <label htmlFor="ap-stock">Initial Stock Units</label>
                <input id="ap-stock" type="number" min={0} value={newProd.stock} onChange={(e) => setNewProd((p) => ({ ...p, stock: e.target.value }))} />
              </div>
              <div className="field">
                <label htmlFor="ap-color">Finish Name</label>
                <input id="ap-color" type="text" value={newProd.colorName} onChange={(e) => setNewProd((p) => ({ ...p, colorName: e.target.value }))} />
              </div>
              <div className="field field-full">
                <label htmlFor="ap-img">Product Image Asset</label>
                <div className="ap-img-row">
                  <img src={newProd.image} alt="" className="ap-img-preview" />
                  <select id="ap-img" value={newProd.image} onChange={(e) => setNewProd((p) => ({ ...p, image: e.target.value }))}>
                    {IMAGE_PRESETS.map((img) => (
                      <option key={img.url} value={img.url}>{img.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="field field-full">
                <label htmlFor="ap-desc">Description (optional)</label>
                <textarea id="ap-desc" rows={2} placeholder="Brief product overview..." value={newProd.description} onChange={(e) => setNewProd((p) => ({ ...p, description: e.target.value }))} />
              </div>
              <div className="field-full confirm-dialog-actions" style={{ marginTop: 6 }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={savingProd}>
                  <PlusIcon size={14} /> {savingProd ? 'Saving...' : 'Add to Inventory'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Product Confirmation Modal */}
      {deleteTarget && (
        <div className="overlay" role="dialog" aria-modal="true" onClick={() => setDeleteTarget(null)}>
          <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-dialog-head">
              <h3>Remove product?</h3>
              <button type="button" className="icon-btn" aria-label="Close modal" onClick={() => setDeleteTarget(null)}>
                <CloseIcon size={17} />
              </button>
            </div>
            <p className="confirm-dialog-desc">
              Remove <strong>{deleteTarget.name}</strong> ({deleteTarget.categoryLabel}) from the live catalog?
            </p>
            <div className="confirm-dialog-actions">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => { removeProduct(deleteTarget.id); setDeleteTarget(null); }}>
                Remove Product
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
