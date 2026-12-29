import React from 'react';
import { useStore } from '../context/StoreContext.jsx';
import {
  BagIcon,
  CoinIcon,
  GridIcon,
  HomeIcon,
  UserIcon,
} from './Icons.jsx';

export default function MobileBottomNav() {
  const {
    view,
    setView,
    bagCount,
    setBagOpen,
    jumpToCatalog,
    openOffers,
    openAccount,
    currentUser,
  } = useStore();

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile quick navigation">
      <button
        type="button"
        className={`mob-tab${view === 'store' ? ' active' : ''}`}
        onClick={() => {
          setView('store');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        <HomeIcon size={18} />
        <span>Home</span>
      </button>

      <button
        type="button"
        className="mob-tab"
        onClick={() => jumpToCatalog('all', false)}
      >
        <GridIcon size={18} />
        <span>Shop</span>
      </button>

      <button
        type="button"
        className={`mob-tab${view === 'offers' ? ' active' : ''}`}
        onClick={openOffers}
      >
        <CoinIcon size={18} />
        <span>Offers</span>
      </button>

      <button
        type="button"
        className="mob-tab mob-tab-bag"
        onClick={() => setBagOpen(true)}
        aria-label={`Shopping bag (${bagCount} items)`}
      >
        <span className="mob-bag-icon-wrap">
          <BagIcon size={18} />
          {bagCount > 0 && (
            <span className="mob-bag-badge tabular">{bagCount}</span>
          )}
        </span>
        <span>Bag</span>
      </button>

      <button
        type="button"
        className={`mob-tab${
          view === 'account' ||
          view === 'login' ||
          view === 'settings' ||
          view === 'admin'
            ? ' active'
            : ''
        }`}
        onClick={() => openAccount('overview')}
      >
        <UserIcon size={18} />
        <span>{currentUser ? 'Account' : 'Login'}</span>
      </button>
    </nav>
  );
}
