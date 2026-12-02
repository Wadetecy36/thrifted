import { ArrowRight, Heart } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { Link } from '../lib/router';
import { ProductCard } from '../components/ProductCard';

export function WishlistPage() {
  const { wishlist, getProductById } = useMarketplace();
  const savedProducts = wishlist
    .map((id) => getProductById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-end justify-between gap-4 pb-6 border-b border-brand-border mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-brand-ink">Saved Wishlist</h1>
          <p className="text-sm text-brand-muted mt-1 tabular-nums">
            {savedProducts.length} saved {savedProducts.length === 1 ? 'item' : 'items'}
          </p>
        </div>
        <Link to="/shop" className="text-sm font-semibold text-brand-green hover:underline">
          Browse more finds
        </Link>
      </div>

      {savedProducts.length === 0 ? (
        <div className="bg-brand-surface border border-brand-border rounded-xl p-12 text-center space-y-4 max-w-xl mx-auto">
          <div className="w-12 h-12 rounded-xl bg-brand-stone text-brand-orange flex items-center justify-center mx-auto">
            <Heart className="w-6 h-6" />
          </div>
          <h2 className="font-display font-bold text-xl text-brand-ink">Your wishlist is empty</h2>
          <p className="text-sm text-brand-muted">
            Tap the heart icon on any clothing item, shoe, or bag to save it for later.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand-green text-white text-sm font-semibold"
          >
            Explore THRIFTED
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
