import { useState } from 'react';
import { Heart, Home, LayoutGrid, PlusCircle, User, X } from 'lucide-react';
import { CATEGORIES } from '../data/mockData';
import { useMarketplace } from '../context/MarketplaceContext';
import { Link, useRouter } from '../lib/router';

export function MobileBottomNav() {
  const { wishlist, user } = useMarketplace();
  const { pathname, navigate } = useRouter();
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  return (
    <>
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-brand-surface border-t border-brand-border grid grid-cols-5 items-center"
      >
        <Link
          to="/"
          className={`flex flex-col items-center justify-center gap-0.5 h-full text-[11px] font-medium ${
            pathname === '/' ? 'text-brand-green font-semibold' : 'text-brand-muted'
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </Link>

        <button
          type="button"
          onClick={() => setCategoriesOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 h-full text-[11px] font-medium text-brand-muted hover:text-brand-green cursor-pointer"
        >
          <LayoutGrid className="w-5 h-5" />
          <span>Categories</span>
        </button>

        <Link
          to="/seller/add"
          className="flex flex-col items-center justify-center gap-0.5 h-full text-[11px] font-semibold text-brand-orange"
        >
          <PlusCircle className="w-5 h-5" />
          <span>Sell</span>
        </Link>

        <Link
          to="/wishlist"
          className={`relative flex flex-col items-center justify-center gap-0.5 h-full text-[11px] font-medium ${
            pathname === '/wishlist' ? 'text-brand-green font-semibold' : 'text-brand-muted'
          }`}
        >
          <Heart className="w-5 h-5" />
          <span>Wishlist</span>
          {wishlist.length > 0 && (
            <span className="absolute top-1.5 right-4 w-2 h-2 rounded-full bg-brand-orange" aria-hidden="true" />
          )}
        </Link>

        <Link
          to={user ? '/seller/dashboard' : '/offers'}
          className={`flex flex-col items-center justify-center gap-0.5 h-full text-[11px] font-medium ${
            pathname.startsWith('/seller') || pathname === '/offers' || pathname === '/orders' || pathname === '/login'
              ? 'text-brand-green font-semibold'
              : 'text-brand-muted'
          }`}
        >
          <User className="w-5 h-5" />
          <span>Account</span>
        </Link>
      </nav>

      {/* Mobile Categories Quick Sheet */}
      {categoriesOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex items-end bg-black/45">
          <div className="bg-brand-surface w-full rounded-t-2xl border-t border-brand-border p-5 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-brand-ink">Browse Categories</h2>
              <button
                type="button"
                onClick={() => setCategoriesOpen(false)}
                aria-label="Close categories"
                className="p-2 text-brand-ink cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setCategoriesOpen(false);
                  navigate('/');
                }}
                className="p-3 rounded-xl border border-brand-border bg-brand-cream text-left text-sm font-semibold text-brand-ink cursor-pointer"
              >
                All Items
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategoriesOpen(false);
                    navigate(`/?category=${encodeURIComponent(cat)}`);
                  }}
                  className="p-3 rounded-xl border border-brand-border bg-brand-cream hover:border-brand-green text-left text-sm font-semibold text-brand-ink cursor-pointer"
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="pt-2 border-t border-brand-border grid grid-cols-3 gap-2 text-xs">
              <Link
                to="/orders"
                onClick={() => setCategoriesOpen(false)}
                className="py-2.5 rounded-lg border border-brand-border text-center font-semibold text-brand-ink"
              >
                My Orders
              </Link>
              <Link
                to="/seller/dashboard"
                onClick={() => setCategoriesOpen(false)}
                className="py-2.5 rounded-lg border border-brand-border text-center font-semibold text-brand-ink"
              >
                Seller Hub
              </Link>
              <Link
                to="/login"
                onClick={() => setCategoriesOpen(false)}
                className="py-2.5 rounded-lg border border-brand-border text-center font-semibold text-brand-ink"
              >
                Account
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
