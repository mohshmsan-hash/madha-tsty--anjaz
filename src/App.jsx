import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { VisualSearchModal } from './components/VisualSearchModal';
import { GlobalModals } from './components/GlobalModals';
import { WafiAssistant } from './components/WafiAssistant';
import { StorePage } from './pages/StorePage';
import { HomePage } from './pages/HomePage';
import { ReelsPage } from './pages/ReelsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { AccountPage } from './pages/AccountPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { PolicyPage } from './pages/PolicyPage';

function AppShell() {
  const { route } = useStore();

  const renderPage = () => {
    switch (route.page) {
      case 'home':
        return <HomePage />;
      case 'reels':
        return <ReelsPage />;
      case 'product':
        return <ProductDetailPage />;
      case 'cart':
        return <CartPage />;
      case 'favorites':
        return <FavoritesPage />;
      case 'account':
        return <AccountPage />;
      case 'categories':
        return <CategoriesPage />;
      case 'policy':
        return <PolicyPage />;
      case 'store':
      default:
        return <StorePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f3f4f6] text-[#111827]">
      <Header />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
      <MobileBottomNav />
      <WafiAssistant />
      <VisualSearchModal />
      <GlobalModals />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
