import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Handshake,
  Heart,
  MapPin,
  Maximize2,
  MessageSquare,
  ShoppingBag,
  Truck,
  ZoomIn,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatCedi, formatRelativeDate } from '../lib/format';
import { Link, useRouter } from '../lib/router';
import { ProductCard } from '../components/ProductCard';
import { ProductMedia } from '../components/ProductMedia';

const PhotoGalleryModal = lazy(() => import('../components/PhotoGalleryModal'));

export function ProductDetailPage({ productId }: { productId: string }) {
  const {
    products,
    getProductById,
    getSellerById,
    addToCart,
    addOfferToCart,
    cart,
    isInWishlist,
    toggleWishlist,
    recordProductView,
    openOfferModal,
    getBuyerOfferForProduct,
    isProductReservedForAnotherBuyer,
    buyerAcceptCounterOffer,
  } = useMarketplace();
  const { navigate } = useRouter();

  const product = getProductById(productId);
  const seller = product ? getSellerById(product.sellerId) : undefined;
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryMounted, setGalleryMounted] = useState(false);
  const [galleryMode, setGalleryMode] = useState<'full' | 'closeup'>('full');
  const [selectedQty, setSelectedQty] = useState(1);

  useEffect(() => {
    setActivePhotoIndex(0);
    setGalleryOpen(false);
    setSelectedQty(1);
    if (product) {
      recordProductView(product.id);
    }
  }, [productId, product, recordProductView]);

  const similarProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.id !== product.id && p.active !== false && p.stock > 0 && p.category === product.category)
      .slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl text-brand-ink">Item not found</h1>
        <p className="text-sm text-brand-muted">
          This listing may have been removed or is no longer available.
        </p>
        <Link
          to="/"
          className="inline-flex items-center px-5 py-2.5 rounded-lg bg-brand-green text-white text-sm font-semibold"
        >
          Back to marketplace
        </Link>
      </div>
    );
  }

  const saved = isInWishlist(product.id);
  const isSoldOut = product.stock <= 0 || product.active === false;
  const reservedForOther = isProductReservedForAnotherBuyer(product.id);
  const buyerOffer = getBuyerOfferForProduct(product.id);
  const hasAgreedOffer =
    buyerOffer &&
    buyerOffer.status === 'Accepted' &&
    !buyerOffer.consumedByOrderRef &&
    buyerOffer.agreedPrice !== undefined;

  const cartEntry = cart.find((c) => c.productId === product.id);
  const remainingAddable = Math.max(0, product.stock - (cartEntry?.quantity || 0));

  const photos =
    product.images && product.images.length > 0
      ? product.images
      : product.imageUrl
        ? [product.imageUrl]
        : [];
  const activePhotoSrc = photos[activePhotoIndex] || product.imageUrl;

  const openGallery = (mode: 'full' | 'closeup', index = activePhotoIndex) => {
    setActivePhotoIndex(index);
    setGalleryMode(mode);
    setGalleryMounted(true);
    setGalleryOpen(true);
  };

  const handleCheckoutAgreed = () => {
    if (!buyerOffer) return;
    if (addOfferToCart(buyerOffer.id)) {
      navigate('/checkout');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-8 space-y-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-brand-muted flex-wrap">
        <Link to="/" className="hover:text-brand-green">
          Marketplace
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          to={`/?category=${encodeURIComponent(product.category)}`}
          className="hover:text-brand-green"
        >
          {product.category}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-brand-ink font-medium truncate max-w-[220px]">{product.title}</span>
      </nav>

      {/* Main Two-Column PDP */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Compact Gallery Stage + Lazy Modal Triggers */}
        <div className="lg:col-span-7 space-y-2.5">
          <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-brand-border bg-brand-stone group">
            <button
              type="button"
              onClick={() => openGallery('full', activePhotoIndex)}
              aria-label={`Open full view for ${product.title}`}
              className="block w-full h-full cursor-zoom-in text-left"
            >
              <ProductMedia
                imageUrl={activePhotoSrc}
                garmentArt={product.garmentArt}
                title={product.title}
                loading="eager"
                className="w-full h-full"
              />
            </button>

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIndex((prev) => (prev - 1 + photos.length) % photos.length)
                  }
                  aria-label="Previous listing photo"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-brand-surface/90 border border-brand-border text-brand-ink hover:border-brand-green flex items-center justify-center shadow-sm cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActivePhotoIndex((prev) => (prev + 1) % photos.length)}
                  aria-label="Next listing photo"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-brand-surface/90 border border-brand-border text-brand-ink hover:border-brand-green flex items-center justify-center shadow-sm cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <span className="pointer-events-none absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md bg-brand-ink/80 text-white text-[11px] font-semibold tabular-nums">
                  {activePhotoIndex + 1} / {photos.length}
                </span>
              </>
            )}

            {/* Compact Full View & Close-Up Modal Triggers */}
            <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => openGallery('full', activePhotoIndex)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-surface/95 border border-brand-border hover:border-brand-green text-[11px] font-semibold text-brand-ink shadow-sm cursor-pointer transition-colors"
              >
                <Maximize2 className="w-3 h-3 text-brand-green" />
                <span>Full view</span>
              </button>
              <button
                type="button"
                onClick={() => openGallery('closeup', activePhotoIndex)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-surface/95 border border-brand-border hover:border-brand-green text-[11px] font-semibold text-brand-ink shadow-sm cursor-pointer transition-colors"
              >
                <ZoomIn className="w-3 h-3 text-brand-green" />
                <span>Close-up</span>
              </button>
            </div>
          </div>

          {/* Compact Lazy Thumbnail Strip (only shown for multi-photo listings) */}
          {photos.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-0.5">
              {photos.map((src, idx) => (
                <button
                  key={`${src.slice(0, 32)}-${idx}`}
                  type="button"
                  onClick={() => setActivePhotoIndex(idx)}
                  aria-label={`Show photo ${idx + 1}`}
                  className={`w-16 h-12 rounded-lg overflow-hidden border shrink-0 bg-brand-stone cursor-pointer transition-all ${
                    activePhotoIndex === idx
                      ? 'border-brand-green ring-2 ring-brand-green/35'
                      : 'border-brand-border opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={src}
                    alt={`${product.title} view ${idx + 1}`}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Contiguous Purchase & Negotiation Module */}
        <div className="lg:col-span-5 bg-brand-surface border border-brand-border rounded-xl p-5 sm:p-6 space-y-5 lg:sticky lg:top-20">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-brand-muted flex-wrap">
              <span className="font-bold text-brand-green">{product.condition}</span>
              <span aria-hidden="true">·</span>
              <span>{product.brand}</span>
              <span aria-hidden="true">·</span>
              <span>{product.gender}</span>
              <span aria-hidden="true">·</span>
              <span>Listed {formatRelativeDate(product.createdAt)}</span>
            </div>

            <h1 className="font-display font-bold text-2xl sm:text-3xl text-brand-ink leading-tight">
              {product.title}
            </h1>

            <div className="flex items-baseline gap-3 pt-1 flex-wrap">
              <span className="font-display font-extrabold text-2xl sm:text-3xl text-brand-ink tabular-nums">
                {formatCedi(hasAgreedOffer ? buyerOffer.agreedPrice! : product.price)}
              </span>
              {hasAgreedOffer ? (
                <span className="text-xs font-semibold text-brand-green">
                  Agreed price (Asking: <span className="line-through tabular-nums">{formatCedi(product.price)}</span>)
                </span>
              ) : product.previousPrice && product.previousPrice > product.price ? (
                <>
                  <span className="text-base text-brand-muted line-through tabular-nums">
                    {formatCedi(product.previousPrice)}
                  </span>
                  <span className="text-xs font-semibold text-brand-orange tabular-nums">
                    Save {formatCedi(product.previousPrice - product.price)}
                  </span>
                </>
              ) : null}
            </div>
          </div>

          {/* Key Specs */}
          <div className="grid grid-cols-3 gap-3 py-3 border-y border-brand-border text-sm">
            <div>
              <p className="text-xs text-brand-muted">Size</p>
              <p className="font-semibold text-brand-ink mt-0.5">{product.size}</p>
            </div>
            <div>
              <p className="text-xs text-brand-muted">Condition</p>
              <p className="font-semibold text-brand-ink mt-0.5">{product.condition}</p>
            </div>
            <div>
              <p className="text-xs text-brand-muted">Availability</p>
              <p
                className={`font-semibold mt-0.5 tabular-nums ${
                  isSoldOut || reservedForOther ? 'text-brand-orange' : 'text-brand-green'
                }`}
              >
                {isSoldOut ? 'Sold out' : reservedForOther ? 'Reserved' : `${product.stock} in stock`}
              </p>
            </div>
          </div>

          {/* Live Negotiation Callout (if buyer has an active offer on this item) */}
          {buyerOffer && !buyerOffer.consumedByOrderRef && (
            <div className="rounded-xl bg-brand-cream border border-brand-border p-3.5 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-brand-ink">Your negotiation: {buyerOffer.status}</span>
                <Link to="/offers" className="font-semibold text-brand-green hover:underline">
                  View history
                </Link>
              </div>
              {buyerOffer.status === 'Countered' && buyerOffer.lastActionBy === 'seller' && !isOutOfStockCheck(isSoldOut, reservedForOther) && (
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-brand-ink">
                    Seller countered at <strong className="tabular-nums">{formatCedi(buyerOffer.currentProposedPrice)}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => buyerAcceptCounterOffer(buyerOffer.id)}
                    className="px-3 py-1.5 rounded-lg bg-brand-green text-white font-semibold cursor-pointer"
                  >
                    Accept {formatCedi(buyerOffer.currentProposedPrice)}
                  </button>
                </div>
              )}
              {hasAgreedOffer && !isSoldOut && (
                <button
                  type="button"
                  onClick={handleCheckoutAgreed}
                  className="w-full py-2 rounded-lg bg-brand-green text-white font-semibold cursor-pointer"
                >
                  Checkout at agreed price ({formatCedi(buyerOffer.agreedPrice!)})
                </button>
              )}
            </div>
          )}

          {/* Primary Buy + Make an Offer + Wishlist */}
          <div className="space-y-2.5">
            {!isSoldOut && !reservedForOther && product.stock > 1 && !hasAgreedOffer && (
              <div className="flex items-center justify-between pb-1">
                <span className="text-sm font-medium text-brand-ink">Quantity</span>
                <div className="inline-flex items-center border border-brand-border rounded-lg bg-brand-cream">
                  <button
                    type="button"
                    onClick={() => setSelectedQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-9 h-9 font-semibold text-brand-ink hover:bg-brand-stone cursor-pointer"
                  >
                    −
                  </button>
                  <span className="w-9 text-center text-sm font-semibold tabular-nums">{selectedQty}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedQty((q) => Math.min(remainingAddable || 1, q + 1))}
                    aria-label="Increase quantity"
                    className="w-9 h-9 font-semibold text-brand-ink hover:bg-brand-stone cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isSoldOut || reservedForOther || remainingAddable === 0}
                onClick={() => addToCart(product.id, selectedQty)}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-brand-green hover:bg-brand-green-dark disabled:bg-brand-border disabled:text-brand-muted text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <ShoppingBag className="w-4 h-4" />
                {isSoldOut
                  ? 'Sold out'
                  : reservedForOther
                    ? 'Reserved'
                    : remainingAddable === 0
                      ? 'In cart'
                      : hasAgreedOffer
                        ? `Add at ${formatCedi(buyerOffer!.agreedPrice!)}`
                        : 'Add to cart'}
              </button>

              {product.negotiable && !isSoldOut && !reservedForOther && !hasAgreedOffer ? (
                <button
                  type="button"
                  onClick={() => openOfferModal(product.id)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 border-brand-green bg-brand-surface hover:bg-brand-green-soft text-brand-green text-sm font-bold transition-colors cursor-pointer"
                >
                  <Handshake className="w-4 h-4" />
                  Make an Offer
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
                    saved
                      ? 'border-brand-orange bg-brand-orange/10 text-brand-orange'
                      : 'border-brand-border bg-brand-surface text-brand-ink hover:border-brand-ink/40'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                  {saved ? 'Saved to wishlist' : 'Save to wishlist'}
                </button>
              )}
            </div>

            {product.negotiable && !isSoldOut && !reservedForOther && !hasAgreedOffer && (
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                  saved
                    ? 'border-brand-orange bg-brand-orange/10 text-brand-orange'
                    : 'border-brand-border bg-brand-cream text-brand-ink hover:border-brand-ink/40'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
                {saved ? 'Saved in wishlist' : 'Save to wishlist'}
              </button>
            )}

            {cartEntry && (
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-brand-green-soft text-xs font-medium text-brand-green-dark">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4" />
                  {cartEntry.quantity} in your cart
                </span>
                <Link to="/cart" className="font-semibold underline">
                  Go to cart &amp; checkout →
                </Link>
              </div>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1.5 pt-2">
            <h2 className="font-display font-semibold text-sm text-brand-ink">Item description</h2>
            <p className="text-sm text-brand-muted leading-relaxed">{product.description}</p>
            {product.garmentArt.fabricNote && (
              <p className="text-xs text-brand-muted pt-1">Material: {product.garmentArt.fabricNote}</p>
            )}
          </div>

          {/* Delivery & Pickup */}
          <div className="rounded-lg bg-brand-cream border border-brand-border p-3.5 text-xs">
            <div className="flex items-start gap-2.5">
              <Truck className="w-4 h-4 text-brand-green mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-brand-ink">{product.deliveryOption}</p>
                <p className="text-brand-muted mt-0.5">
                  Item is in <strong className="text-brand-ink">{product.location}</strong>. Illustrative rider delivery is GH₵ 25 (free over GH₵ 350).
                </p>
              </div>
            </div>
          </div>

          {/* Seller Profile Card (No fake verification claims) */}
          {seller && (
            <div className="pt-3 border-t border-brand-border space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg text-white font-display font-bold text-sm flex items-center justify-center shrink-0"
                    style={{ backgroundColor: seller.avatarColor }}
                    aria-hidden="true"
                  >
                    {seller.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div>
                    <Link
                      to={`/seller-profile/${seller.id}`}
                      className="font-display font-bold text-sm text-brand-ink hover:text-brand-green"
                    >
                      {seller.shopName}
                    </Link>
                    <p className="text-xs text-brand-muted flex items-center gap-1 mt-0.5">
                      <span>{seller.name}</span>
                      <span aria-hidden="true">·</span>
                      <MapPin className="w-3 h-3 text-brand-green" />
                      <span>{seller.location}</span>
                    </p>
                  </div>
                </div>
                <Link
                  to={`/seller-profile/${seller.id}`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-brand-border text-xs font-semibold text-brand-ink hover:border-brand-green whitespace-nowrap"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-brand-green" />
                  Profile &amp; chat
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-brand-muted">
                <span className="tabular-nums">{seller.rating.toFixed(1)} ★ demo rating</span>
                <span className="tabular-nums">{seller.completedSales} sales</span>
                <span>{seller.responseTime}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Similar Products */}
      {similarProducts.length > 0 && (
        <section className="pt-6 border-t border-brand-border">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-bold text-xl text-brand-ink">Similar in {product.category}</h2>
            <Link
              to={`/?category=${encodeURIComponent(product.category)}`}
              className="text-sm font-semibold text-brand-green hover:underline"
            >
              See more
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
            {similarProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Lazy-Loaded Gallery Modal (only fetched/mounted when buyer opens Full view or Close-up) */}
      {galleryMounted && (
        <Suspense fallback={null}>
          <PhotoGalleryModal
            open={galleryOpen}
            onClose={() => setGalleryOpen(false)}
            title={product.title}
            photos={photos}
            garmentArt={product.garmentArt}
            initialIndex={activePhotoIndex}
            initialZoomMode={galleryMode}
          />
        </Suspense>
      )}
    </div>
  );
}

function isOutOfStockCheck(soldOut: boolean, reserved: boolean) {
  return soldOut || reserved;
}
