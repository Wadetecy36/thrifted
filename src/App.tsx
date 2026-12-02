import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LoadingScreen } from './components/LoadingScreen';
import { MobileBottomNav } from './components/MobileBottomNav';
import { OfferModal } from './components/OfferModal';
import { MarketplaceProvider, useMarketplace } from './context/MarketplaceContext';
import { RouterProvider, useRouter } from './lib/router';
import { AddProductPage } from './pages/AddProductPage';
import { AuthPage } from './pages/AuthPages';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { HomePage } from './pages/HomePage';
import { AboutPage, ContactPage } from './pages/InfoPages';
import { OffersPage } from './pages/OffersPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { OrdersPage } from './pages/OrdersPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { SellLandingPage } from './pages/SellLandingPage';
import { SellerDashboardPage } from './pages/SellerDashboardPage';
import { SellerProfilePage } from './pages/SellerProfilePage';
import { ShopPage } from './pages/ShopPage';
import { WishlistPage } from './pages/WishlistPage';

function ToastBanner() {
  const { toast, dismissToast } = useMarketplace();
  const isError = toast?.tone === 'error';

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.96 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-16 md:bottom-4 right-4 z-50 max-w-sm bg-brand-ink text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 text-sm"
        >
          {isError ? (
            <Info className="w-4 h-4 text-brand-orange shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-brand-yellow shrink-0" />
          )}
          <span className="flex-1 leading-snug">{toast.text}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function AppRoutes() {
  const { pathname } = useRouter();
  const [showSplash, setShowSplash] = useState(true);

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  useEffect(() => {
    const handleReplay = () => setShowSplash(true);
    window.addEventListener('thrifted:replay-intro', handleReplay);
    return () => window.removeEventListener('thrifted:replay-intro', handleReplay);
  }, []);

  const renderPage = () => {
    if (pathname === '/' || pathname === '') return <HomePage />;
    if (pathname === '/shop') return <ShopPage />;
    if (pathname.startsWith('/product/')) {
      const id = decodeURIComponent(pathname.replace('/product/', ''));
      return <ProductDetailPage productId={id} />;
    }
    if (pathname.startsWith('/seller-profile/')) {
      const sellerId = decodeURIComponent(pathname.replace('/seller-profile/', ''));
      return <SellerProfilePage sellerId={sellerId} />;
    }
    if (pathname === '/offers') return <OffersPage />;
    if (pathname === '/orders') return <OrdersPage />;
    if (pathname === '/cart') return <CartPage />;
    if (pathname === '/checkout') return <CheckoutPage />;
    if (pathname.startsWith('/order-confirmation/')) {
      const ref = decodeURIComponent(pathname.replace('/order-confirmation/', ''));
      return <OrderConfirmationPage reference={ref} />;
    }
    if (pathname === '/wishlist') return <WishlistPage />;
    if (pathname === '/sell') return <SellLandingPage />;
    if (pathname === '/seller/dashboard' || pathname === '/seller/products') {
      return <SellerDashboardPage />;
    }
    if (pathname === '/seller/add') return <AddProductPage />;
    if (pathname === '/login') return <AuthPage mode="login" />;
    if (pathname === '/register') return <AuthPage mode="register" />;
    if (pathname === '/about') return <AboutPage />;
    if (pathname === '/contact') return <ContactPage />;

    return <HomePage />;
  };

  return (
    <>
      <LoadingScreen visible={showSplash} onComplete={handleSplashComplete} />
      <div className="min-h-screen flex flex-col bg-brand-cream text-brand-ink pb-14 md:pb-0">
        <Header />
        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname || '/'}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </main>
        <Footer />
        <MobileBottomNav />
        <OfferModal />
        <ToastBanner />
      </div>
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider>
        <MarketplaceProvider>
          <AppRoutes />
        </MarketplaceProvider>
      </RouterProvider>
    </MotionConfig>
  );
}
