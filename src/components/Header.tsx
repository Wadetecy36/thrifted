import { Heart, Handshake, Package, ShoppingBag, User } from 'lucide-react';
import { motion } from 'motion/react';
import { useMarketplace } from '../context/MarketplaceContext';
import { Link, useRouter } from '../lib/router';
import { BrandLogo } from './BrandLogo';

export function Header() {
  const {
    cartCount,
    wishlist,
    orders,
    user,
    actionableBuyerOffersCount,
    pendingSellerOffersCount,
  } = useMarketplace();
  const { pathname } = useRouter();

  const totalOfferAlerts = actionableBuyerOffersCount + pendingSellerOffersCount;

  return (
    <header className="md:sticky md:top-0 z-40 bg-brand-surface border-b border-brand-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        {/* Left: THRIFTED Brand Logo */}
        <Link
          to="/"
          ariaLabel="THRIFTED Home"
          className="inline-flex items-center whitespace-nowrap shrink-0 transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
        >
          <BrandLogo size="md" tone="dark" />
        </Link>

        {/* Center: Quiet Marketplace Tagline (Jiji-style) */}
        <p className="hidden lg:block text-xs font-medium tracking-widest text-brand-muted uppercase whitespace-nowrap">
          Sell faster, shop smarter across Ghana
        </p>

        {/* Right: Clean Text Links + Essential Icons + Orange SELL Button */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <Link
            to="/orders"
            ariaLabel={`My Orders (${orders.length})`}
            className={`hidden sm:inline-flex items-center gap-1 text-xs sm:text-sm font-medium whitespace-nowrap hover:text-brand-green transition-colors ${
              pathname === '/orders' ? 'text-brand-green font-semibold' : 'text-brand-ink'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Orders</span>
          </Link>

          <Link
            to="/offers"
            ariaLabel={`Offers (${totalOfferAlerts} updates)`}
            className={`relative inline-flex items-center gap-1 text-xs sm:text-sm font-medium whitespace-nowrap hover:text-brand-green transition-colors ${
              pathname === '/offers' ? 'text-brand-green font-semibold' : 'text-brand-ink'
            }`}
          >
            <Handshake className="w-4 h-4" />
            <span className="hidden sm:inline">Offers</span>
            {totalOfferAlerts > 0 && (
              <span className="min-w-[16px] h-4 px-1 rounded-full bg-brand-orange text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {totalOfferAlerts}
              </span>
            )}
          </Link>

          <Link
            to="/wishlist"
            ariaLabel={`Wishlist (${wishlist.length})`}
            className="hidden sm:inline-flex relative items-center gap-1 text-sm font-medium text-brand-ink hover:text-brand-green transition-colors"
          >
            <Heart className="w-4 h-4" />
            <span className="tabular-nums text-xs text-brand-muted">({wishlist.length})</span>
          </Link>

          <Link
            to="/cart"
            ariaLabel={`Cart (${cartCount})`}
            className="relative inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-brand-ink hover:text-brand-green transition-colors whitespace-nowrap"
          >
            <ShoppingBag className="w-4 h-4 text-brand-green" />
            <span className="hidden sm:inline">Cart</span>
            <span className="tabular-nums text-xs font-bold text-brand-green">({cartCount})</span>
          </Link>

          <div className="hidden md:flex items-center gap-1.5 text-xs text-brand-muted whitespace-nowrap">
            {user ? (
              <Link
                to="/seller/dashboard"
                className="inline-flex items-center gap-1 text-sm font-medium text-brand-ink hover:text-brand-green"
              >
                <User className="w-4 h-4" />
                <span>{user.name.split(' ')[0]}</span>
              </Link>
            ) : (
              <>
                <Link to="/login" className="hover:text-brand-green text-brand-ink font-medium">
                  Sign in
                </Link>
                <span aria-hidden="true">|</span>
                <Link to="/register" className="hover:text-brand-green text-brand-ink font-medium">
                  Registration
                </Link>
              </>
            )}
          </div>

          <motion.div whileTap={{ scale: 0.96 }} className="shrink-0">
            <Link
              to="/seller/add"
              className="inline-flex items-center px-4 sm:px-5 py-2 rounded-lg bg-brand-yellow hover:bg-brand-yellow/90 text-brand-ink text-xs font-extrabold tracking-wide uppercase transition-colors whitespace-nowrap shrink-0"
            >
              SELL
            </Link>
          </motion.div>
        </div>
      </div>
    </header>
  );
}
