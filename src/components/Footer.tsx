import {
  Briefcase,
  Footprints,
  Glasses,
  Handshake,
  Heart,
  HelpCircle,
  Info,
  LayoutGrid,
  LifeBuoy,
  LogIn,
  MapPin,
  Package,
  Play,
  PlusCircle,
  RotateCcw,
  Search,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Store,
  Tag,
  UserPlus,
  Wallet,
  Watch,
} from 'lucide-react';
import { CATEGORIES, GHANA_LOCATIONS } from '../data/mockData';
import { useMarketplace } from '../context/MarketplaceContext';
import { Link } from '../lib/router';
import { Category } from '../types/marketplace';
import { BrandLogo } from './BrandLogo';

const CATEGORY_ICONS: Record<Category, typeof Shirt> = {
  "Women's Clothing": Sparkles,
  "Men's Clothing": Shirt,
  Shoes: Footprints,
  Bags: ShoppingBag,
  Accessories: Glasses,
  Streetwear: Briefcase,
  Vintage: Watch,
  Sportswear: Tag,
};

export function Footer() {
  const { resetDemoData } = useMarketplace();

  return (
    <footer className="bg-brand-surface border-t border-brand-border mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-6">
          {/* Brand Summary */}
          <div className="lg:col-span-3 space-y-4">
            <Link to="/" ariaLabel="THRIFTED Home" className="inline-flex items-center">
              <BrandLogo size="sm" tone="dark" />
            </Link>
            <p className="text-sm text-brand-muted leading-relaxed">
              Ghana’s peer-to-peer marketplace for affordable pre-owned clothing, shoes, bags, and accessories across Accra, Kumasi, Takoradi, and beyond.
            </p>
            <div className="rounded-xl bg-brand-cream border border-brand-border p-3 space-y-1.5 text-xs text-brand-muted">
              <div className="flex items-center gap-2 font-semibold text-brand-ink">
                <Wallet className="w-3.5 h-3.5 text-brand-green shrink-0" />
                <span>Simulated MoMo Checkout (GH₵)</span>
              </div>
              <p className="leading-snug">
                MTN MoMo · Telecel Cash · AT Money. Local browser prototype storage.
              </p>
            </div>
          </div>

          {/* Shop Categories */}
          <div className="lg:col-span-2">
            <h3 className="font-display font-bold text-xs uppercase tracking-wider text-brand-ink mb-3.5 flex items-center gap-1.5">
              <LayoutGrid className="w-3.5 h-3.5 text-brand-green shrink-0" />
              <span>Categories</span>
            </h3>
            <ul className="space-y-2 text-sm text-brand-muted">
              {CATEGORIES.map((category) => {
                const Icon = CATEGORY_ICONS[category];
                return (
                  <li key={category}>
                    <Link
                      to={`/?category=${encodeURIComponent(category)}`}
                      className="group inline-flex items-center gap-2 hover:text-brand-green transition-colors"
                    >
                      <Icon className="w-3.5 h-3.5 text-brand-muted/80 group-hover:text-brand-green shrink-0 transition-colors" />
                      <span>{category}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Buying & Discovery */}
          <div className="lg:col-span-2">
            <h3 className="font-display font-bold text-xs uppercase tracking-wider text-brand-ink mb-3.5 flex items-center gap-1.5">
              <ShoppingBag className="w-3.5 h-3.5 text-brand-green shrink-0" />
              <span>Buying</span>
            </h3>
            <ul className="space-y-2 text-sm text-brand-muted">
              <li>
                <Link
                  to="/"
                  className="group inline-flex items-center gap-2 hover:text-brand-green transition-colors"
                >
                  <Search className="w-3.5 h-3.5 text-brand-muted/80 group-hover:text-brand-green shrink-0 transition-colors" />
                  <span>All Thrift Finds</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/offers"
                  className="group inline-flex items-center gap-2 hover:text-brand-green transition-colors"
                >
                  <Handshake className="w-3.5 h-3.5 text-brand-muted/80 group-hover:text-brand-green shrink-0 transition-colors" />
                  <span>My Offers</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/orders"
                  className="group inline-flex items-center gap-2 hover:text-brand-green transition-colors"
                >
                  <Package className="w-3.5 h-3.5 text-brand-muted/80 group-hover:text-brand-green shrink-0 transition-colors" />
                  <span>My Orders</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/wishlist"
                  className="group inline-flex items-center gap-2 hover:text-brand-green transition-colors"
                >
                  <Heart className="w-3.5 h-3.5 text-brand-muted/80 group-hover:text-brand-green shrink-0 transition-colors" />
                  <span>Saved Wishlist</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/cart"
                  className="group inline-flex items-center gap-2 hover:text-brand-green transition-colors"
                >
                  <ShoppingCart className="w-3.5 h-3.5 text-brand-muted/80 group-hover:text-brand-green shrink-0 transition-colors" />
                  <span>Shopping Cart</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Selling & Support */}
          <div className="lg:col-span-2">
            <h3 className="font-display font-bold text-xs uppercase tracking-wider text-brand-ink mb-3.5 flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5 text-brand-orange shrink-0" />
              <span>Selling &amp; Help</span>
            </h3>
            <ul className="space-y-2 text-sm text-brand-muted">
              <li>
                <Link
                  to="/sell"
                  className="group inline-flex items-center gap-2 hover:text-brand-green transition-colors"
                >
                  <Tag className="w-3.5 h-3.5 text-brand-muted/80 group-hover:text-brand-green shrink-0 transition-colors" />
                  <span>Sell on THRIFTED</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/seller/dashboard"
                  className="group inline-flex items-center gap-2 hover:text-brand-green transition-colors"
                >
                  <Store className="w-3.5 h-3.5 text-brand-muted/80 group-hover:text-brand-green shrink-0 transition-colors" />
                  <span>Seller Dashboard</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/seller/add"
                  className="group inline-flex items-center gap-2 hover:text-brand-green transition-colors"
                >
                  <PlusCircle className="w-3.5 h-3.5 text-brand-muted/80 group-hover:text-brand-green shrink-0 transition-colors" />
                  <span>List a New Item</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="group inline-flex items-center gap-2 hover:text-brand-green transition-colors"
                >
                  <Info className="w-3.5 h-3.5 text-brand-muted/80 group-hover:text-brand-green shrink-0 transition-colors" />
                  <span>About THRIFTED</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="group inline-flex items-center gap-2 hover:text-brand-green transition-colors"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-brand-muted/80 group-hover:text-brand-green shrink-0 transition-colors" />
                  <span>Contact &amp; Help</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Ghana Locations & Demo Controls */}
          <div className="lg:col-span-3 space-y-4">
            <div>
              <h3 className="font-display font-bold text-xs uppercase tracking-wider text-brand-ink mb-3.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-brand-green shrink-0" />
                <span>Popular Locations</span>
              </h3>
              <ul className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm text-brand-muted">
                {GHANA_LOCATIONS.map((loc) => (
                  <li key={loc}>
                    <Link
                      to={`/?location=${encodeURIComponent(loc)}`}
                      className="group inline-flex items-center gap-1.5 hover:text-brand-green transition-colors"
                    >
                      <MapPin className="w-3 h-3 text-brand-green/60 group-hover:text-brand-green shrink-0 transition-colors" />
                      <span className="truncate">{loc}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-brand-border flex flex-wrap gap-2">
              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-brand-border text-xs font-medium text-brand-ink hover:bg-brand-cream transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-brand-muted" />
                Reset Demo Data
              </button>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('thrifted:replay-intro'))}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-brand-border text-xs font-medium text-brand-ink hover:bg-brand-cream transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 text-brand-green" />
                Replay Intro
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Account Strip */}
        <div className="mt-10 pt-6 border-t border-brand-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-brand-muted">
          <p>© {new Date().getFullYear()} THRIFTED Ghana. Simulated e-commerce marketplace prototype.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/login" className="inline-flex items-center gap-1.5 hover:text-brand-green transition-colors">
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </Link>
            <Link to="/register" className="inline-flex items-center gap-1.5 hover:text-brand-green transition-colors">
              <UserPlus className="w-3.5 h-3.5" />
              <span>Register</span>
            </Link>
            <Link to="/contact" className="inline-flex items-center gap-1.5 hover:text-brand-green transition-colors">
              <LifeBuoy className="w-3.5 h-3.5" />
              <span>Support</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
