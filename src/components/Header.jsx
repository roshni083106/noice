import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../context/StoreContext.jsx';
import {
  ActivityIcon,
  BagIcon,
  ChevronDownIcon,
  CloseIcon,
  CoinIcon,
  EarbudsIcon,
  GridIcon,
  HeadphonesIcon,
  HeartIcon,
  HomeIcon,
  LogOutIcon,
  MenuIcon,
  SearchIcon,
  SettingsIcon,
  ShieldIcon,
  SpeakerIcon,
  TagIcon,
  UserIcon,
  WatchIcon,
} from './Icons.jsx';

function getCategoryIcon(id) {
  switch (id) {
    case 'smart-watches':
      return WatchIcon;
    case 'earbuds':
      return EarbudsIcon;
    case 'headphones':
      return HeadphonesIcon;
    case 'speakers':
      return SpeakerIcon;
    case 'fitness-trackers':
      return ActivityIcon;
    default:
      return GridIcon;
  }
}

export default function Header() {
  const {
    view,
    setView,
    categories,
    selectedCategory,
    setSelectedCategory,
    saleOnly,
    setSaleOnly,
    jumpToCatalog,
    searchQuery,
    setSearchQuery,
    bagCount,
    wishlist,
    products,
    setBagOpen,
    setWishlistOpen,
    currentUser,
    userCoins,
    userSettings,
    siteTheme,
    setSiteTheme,
    openLogin,
    openAccount,
    openOffers,
    openSettings,
    openProduct,
    logout,
    showToast,
  } = useStore();

  const [menuOpen, setMenuOpen] = useState(false);
  const [catsExpanded, setCatsExpanded] = useState(true);
  const [dragOffset, setDragOffset] = useState(0); // Live px offset while dragging
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef(null);
  const inputRef = useRef(null);

  const DRAWER_W = 264;
  const activeTheme = currentUser ? userSettings.theme || siteTheme : siteTheme;
  const navCategories = categories.filter((c) => c.id !== 'all');

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  // Pointer drag handlers for left-edge handle (open) & drawer panel (close)
  const beginDrag = (e, mode) => {
    dragStartRef.current = { x: e.clientX, mode, moved: false };
    setIsDragging(true);
    setDragOffset(0);
    if (e.currentTarget.setPointerCapture) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if unsupported
      }
    }
  };

  const moveDrag = (e) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    if (Math.abs(dx) > 5) dragStartRef.current.moved = true;
    if (dragStartRef.current.mode === 'open') {
      setDragOffset(Math.max(0, Math.min(DRAWER_W, dx)));
    } else {
      setDragOffset(Math.min(0, Math.max(-DRAWER_W, dx)));
    }
  };

  const endDrag = () => {
    if (!dragStartRef.current) return;
    const { mode, moved } = dragStartRef.current;
    if (!moved) {
      if (mode === 'open') setMenuOpen(true);
    } else if (mode === 'open') {
      if (dragOffset > 70) setMenuOpen(true);
    } else {
      if (dragOffset < -70) setMenuOpen(false);
    }
    dragStartRef.current = null;
    setIsDragging(false);
    setDragOffset(0);
  };

  const drawerTransform = isDragging
    ? menuOpen
      ? `translateX(${dragOffset}px)`
      : `translateX(calc(-100% + ${dragOffset}px))`
    : menuOpen
    ? 'translateX(0)'
    : 'translateX(-100%)';

  const handleCopyPromo = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText('XMAS15').catch(() => {});
    }
    showToast('Christmas code XMAS15 copied (15% off ≥ ₹1,500)');
  };

  const handleNavClick = (categoryId, onlySale = false) => {
    setMenuOpen(false);
    jumpToCatalog(categoryId, onlySale);
  };

  const handleGoHome = () => {
    setMenuOpen(false);
    setView('store');
    setSearchQuery('');
    setSelectedCategory('all');
    setSaleOnly(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (view !== 'store') setView('store');
    if (val.trim().length === 1) {
      const el = document.getElementById('catalog');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const initials = currentUser
    ? currentUser.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0].toUpperCase())
        .join('')
    : '';

  return (
    <>
      {/* Subtle left-edge vertical drag handle to pull menu open */}
      {!menuOpen && (
        <button
          type="button"
          className="edge-drag-handle"
          aria-label="Drag or click to open menu"
          title="Drag right or click to open Menu"
          onPointerDown={(e) => beginDrag(e, 'open')}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <span className="edge-drag-grip" />
          <span className="edge-drag-label">MENU</span>
        </button>
      )}

      {/* Backdrop when menu drawer is open */}
      {(menuOpen || (isDragging && dragOffset > 12)) && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Collapsible Left Vertical Drawer (Closed by default; drag or toggle) */}
      <aside
        className={`side-nav${menuOpen ? ' open' : ''}${isDragging ? ' dragging' : ''}`}
        style={{ transform: drawerTransform }}
        aria-label="Primary vertical navigation"
        onPointerDown={(e) => {
          if (menuOpen && e.target === e.currentTarget) beginDrag(e, 'close');
        }}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div className="side-nav-brand">
          <button
            type="button"
            className="ds-wordmark"
            onClick={handleGoHome}
            aria-label="Deep Sound Home"
          >
            DEEP SOUND
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close navigation menu"
            onClick={() => setMenuOpen(false)}
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="side-nav-scroll">
          <div className="topbar-search" style={{ maxWidth: 'none' }}>
            <SearchIcon size={15} />
            <input
              ref={inputRef}
              type="search"
              placeholder="Search products..."
              value={searchQuery}
              onChange={handleSearchChange}
              aria-label="Search products"
            />
          </div>

          <div className="side-nav-group">
            <div className="side-nav-label">Menu</div>
            <button
              type="button"
              className={`side-link${
                view === 'store' && selectedCategory === 'all' && !saleOnly
                  ? ' active'
                  : ''
              }`}
              onClick={handleGoHome}
            >
              <HomeIcon size={16} />
              <span>Home</span>
            </button>

            <button
              type="button"
              className="side-link"
              onClick={() => handleNavClick('all', false)}
            >
              <GridIcon size={16} />
              <span>All Products</span>
              <span className="side-count tabular">{products.length}</span>
            </button>

            <button
              type="button"
              className={`side-link side-link-sale${
                view === 'store' && saleOnly ? ' active' : ''
              }`}
              onClick={() => handleNavClick('all', true)}
            >
              <TagIcon size={16} />
              <span>Christmas Sale</span>
              <span className="side-count tabular">
                {products.filter((p) => p.onSale).length}
              </span>
            </button>

            <button
              type="button"
              className={`side-link${view === 'offers' ? ' active' : ''}`}
              onClick={() => {
                setMenuOpen(false);
                openOffers();
              }}
            >
              <CoinIcon size={16} />
              <span>Wallet &amp; Offers</span>
              {currentUser && userCoins > 0 && (
                <span className="side-coin-badge tabular">{userCoins}</span>
              )}
            </button>
          </div>

          <div className="side-nav-group">
            <button
              type="button"
              className="side-nav-label side-nav-label-btn"
              aria-expanded={catsExpanded}
              onClick={() => setCatsExpanded((v) => !v)}
            >
              <span>Categories</span>
              <ChevronDownIcon size={13} />
            </button>

            {catsExpanded && (
              <div className="side-cats-list">
                {navCategories.map((cat) => {
                  const Icon = getCategoryIcon(cat.id);
                  const count = products.filter((p) => p.category === cat.id).length;
                  const active =
                    view === 'store' && !saleOnly && selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      className={`side-link${active ? ' active' : ''}`}
                      onClick={() => handleNavClick(cat.id, false)}
                    >
                      <Icon size={16} />
                      <span>{cat.label}</span>
                      <span className="side-count tabular">{count}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="side-nav-group">
            <div className="side-nav-label">Account</div>

            <button
              type="button"
              className={`side-link${
                view === 'account' || view === 'login' ? ' active' : ''
              }`}
              onClick={() => {
                setMenuOpen(false);
                if (currentUser) openAccount('overview');
                else openLogin('user');
              }}
            >
              <UserIcon size={16} />
              <span>{currentUser ? 'My Account' : 'User Login'}</span>
            </button>

            <button
              type="button"
              className={`side-link${view === 'settings' ? ' active' : ''}`}
              onClick={() => {
                setMenuOpen(false);
                openSettings('profile');
              }}
            >
              <SettingsIcon size={16} />
              <span>Account Settings</span>
            </button>

            <button
              type="button"
              className={`side-link${view === 'admin' ? ' active' : ''}`}
              onClick={() => {
                setMenuOpen(false);
                if (currentUser?.role === 'admin') setView('admin');
                else openLogin('admin');
              }}
            >
              <ShieldIcon size={16} />
              <span>Admin Portal</span>
            </button>
          </div>
        </div>

        <div className="side-nav-footer">
          <div className="side-theme-row" role="group" aria-label="Theme mode">
            {[
              { id: 'christmas', label: 'Xmas' },
              { id: 'light', label: 'Light' },
              { id: 'dark', label: 'Dark' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                className={`side-theme-btn${activeTheme === t.id ? ' active' : ''}`}
                onClick={() => setSiteTheme(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="side-promo-card"
            onClick={handleCopyPromo}
            title="Copy Christmas promo code"
          >
            <span>Christmas Offer · 15% Off</span>
            <code>XMAS15</code>
          </button>

          {currentUser && (
            <div className="side-user-row">
              <button
                type="button"
                className="side-user-btn"
                onClick={() => {
                  setMenuOpen(false);
                  openAccount('overview');
                }}
              >
                <span className="side-user-avatar">{initials || 'U'}</span>
                <span className="side-user-meta">
                  <strong>{currentUser.name}</strong>
                  <span>{currentUser.role === 'admin' ? 'Admin' : `${userCoins} Coins`}</span>
                </span>
              </button>
              <button
                type="button"
                className="icon-btn"
                title="Sign out"
                aria-label="Sign out"
                onClick={() => {
                  setMenuOpen(false);
                  logout();
                }}
              >
                <LogOutIcon size={15} />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Full-width Minimalist Audiophile Top Bar (matches reference) */}
      <header className="topbar ds-topbar">
        <div className="topbar-inner">
          <div className="topbar-left">
            <button
              type="button"
              className="ds-grid-trigger"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              title="Open Menu (or drag from left edge)"
            >
              {menuOpen ? <CloseIcon size={18} /> : <GridIcon size={18} />}
            </button>

            <button
              type="button"
              className="ds-wordmark"
              onClick={handleGoHome}
              aria-label="Deep Sound Home"
            >
              DEEP SOUND
            </button>
          </div>

          <nav className="ds-top-links" aria-label="Primary quick links">
            <button
              type="button"
              className="ds-top-link"
              onClick={() => {
                setView('store');
                requestAnimationFrame(() => {
                  const el = document.getElementById('feature');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                });
              }}
            >
              Feature
            </button>
            <button
              type="button"
              className="ds-top-link"
              onClick={() => handleNavClick('all', false)}
            >
              Sound
            </button>
            <button
              type="button"
              className="ds-top-link"
              onClick={openOffers}
            >
              Offers
            </button>
            <button
              type="button"
              className="ds-top-link"
              onClick={() => {
                const first = products[0];
                if (first) openProduct(first.id);
              }}
            >
              Review
            </button>
          </nav>

          <div className="topbar-actions">
            <button
              type="button"
              className="icon-btn"
              aria-label={`Wishlist (${wishlist.length} saved)`}
              onClick={() => setWishlistOpen(true)}
              title="Wishlist"
            >
              <HeartIcon size={18} />
              {wishlist.length > 0 && (
                <span className="badge-count tabular">{wishlist.length}</span>
              )}
            </button>

            <button
              type="button"
              className={`icon-btn${
                view === 'login' ||
                view === 'account' ||
                view === 'settings' ||
                view === 'admin'
                  ? ' icon-btn-active'
                  : ''
              }`}
              aria-label={currentUser ? `Account (${currentUser.name})` : 'Sign in'}
              onClick={() => openAccount('overview')}
              title={currentUser ? currentUser.name : 'Sign in'}
            >
              <UserIcon size={18} />
              {currentUser && (
                <span
                  className={`account-dot${
                    currentUser.role === 'admin' ? ' admin' : ''
                  }`}
                />
              )}
            </button>

            <button
              type="button"
              className="icon-btn ds-bag-btn"
              aria-label={`Shopping bag (${bagCount} items)`}
              onClick={() => setBagOpen(true)}
              title="Shopping Bag"
            >
              <BagIcon size={19} />
              <span className="ds-bag-badge tabular">{bagCount}</span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
