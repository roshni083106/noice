import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext.jsx';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import CategoryGrid from './components/CategoryGrid.jsx';
import CatalogSection from './components/CatalogSection.jsx';
import SaleBanner from './components/SaleBanner.jsx';
import TrustStrip from './components/TrustStrip.jsx';
import ProductPage from './components/ProductPage.jsx';
import WalletOffersView from './components/WalletOffersView.jsx';
import BagDrawer from './components/BagDrawer.jsx';
import WishlistDrawer from './components/WishlistDrawer.jsx';
import CheckoutView from './components/CheckoutView.jsx';
import LoginView from './components/LoginView.jsx';
import AccountView from './components/AccountView.jsx';
import SettingsView from './components/SettingsView.jsx';
import AdminView from './components/AdminView.jsx';
import Footer from './components/Footer.jsx';
import Toast from './components/Toast.jsx';
import MobileBottomNav from './components/MobileBottomNav.jsx';

function StoreShell() {
  const { view } = useStore();

  return (
    <div className="app-shell">
      <Header />
      <div className="app-main-col">
        <main className="app-main">
          {view === 'store' && (
            <>
              <Hero />
              <CategoryGrid />
              <CatalogSection />
              <SaleBanner />
              <TrustStrip />
            </>
          )}
          {view === 'product' && <ProductPage />}
          {view === 'offers' && <WalletOffersView />}
          {(view === 'checkout' || view === 'confirmation') && <CheckoutView />}
          {view === 'login' && <LoginView />}
          {view === 'account' && <AccountView />}
          {view === 'settings' && <SettingsView />}
          {view === 'admin' && <AdminView />}
        </main>
        <Footer />
      </div>

      <BagDrawer />
      <WishlistDrawer />
      <Toast />
      <MobileBottomNav />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <StoreShell />
    </StoreProvider>
  );
}
