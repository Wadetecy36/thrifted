import React from 'react';
import { Camera, Handshake, Heart, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatCedi } from '../lib/format';
import { Link } from '../lib/router';
import { Product } from '../types/marketplace';
import { ProductMedia } from './ProductMedia';

export function ProductCard({
  product,
  layout = 'grid',
}: {
  product: Product;
  layout?: 'grid' | 'list';
}) {
  const {
    isInWishlist,
    toggleWishlist,
    getSellerById,
    openOfferModal,
    getBuyerOfferForProduct,
    isProductReservedForAnotherBuyer,
  } = useMarketplace();

  const saved = isInWishlist(product.id);
  const seller = getSellerById(product.sellerId);
  const isSoldOut = product.stock <= 0 || product.active === false;
  const reservedForOther = isProductReservedForAnotherBuyer(product.id);
  const buyerOffer = getBuyerOfferForProduct(product.id);
  const primaryPhoto = product.images?.[0] || product.imageUrl;
  const photoCount = product.images?.length ?? (product.imageUrl ? 1 : 0);

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const handleOfferClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openOfferModal(product.id);
  };

  const offerControl = !isSoldOut && !reservedForOther && product.negotiable ? (
    buyerOffer &&
    !buyerOffer.consumedByOrderRef &&
    buyerOffer.status !== 'Rejected' &&
    buyerOffer.status !== 'Withdrawn' &&
    buyerOffer.status !== 'Expired' ? (
      <Link
        to="/offers"
        className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-green hover:underline"
      >
        <Handshake className="w-3 h-3 shrink-0" />
        {buyerOffer.status === 'Accepted'
          ? `Agreed ${formatCedi(buyerOffer.agreedPrice ?? buyerOffer.currentProposedPrice)}`
          : buyerOffer.status === 'Countered'
            ? `Counter ${formatCedi(buyerOffer.currentProposedPrice)}`
            : `Offer ${formatCedi(buyerOffer.currentProposedPrice)}`}
      </Link>
    ) : (
      <button
        type="button"
        onClick={handleOfferClick}
        className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-green hover:underline cursor-pointer"
      >
        <Handshake className="w-3 h-3 shrink-0" />
        Make an Offer
      </button>
    )
  ) : (
    <span className="text-[11px] text-brand-muted">
      {isSoldOut ? 'Sold out' : reservedForOther ? 'Reserved' : 'Fixed price'}
    </span>
  );

  if (layout === 'list') {
    return (
      <motion.article
        whileHover={{ y: -2 }}
        transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
        className="bg-brand-surface border border-brand-border hover:border-brand-green rounded-lg overflow-hidden flex transition-colors"
      >
        <Link
          to={`/product/${product.id}`}
          className="w-32 sm:w-44 aspect-[4/3] bg-brand-stone shrink-0 relative overflow-hidden"
        >
          <ProductMedia
            imageUrl={primaryPhoto}
            garmentArt={product.garmentArt}
            title={product.title}
            className="w-full h-full"
          />
          {photoCount > 1 && (
            <span className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-brand-ink/80 text-white text-[10px] font-semibold tabular-nums">
              <Camera className="w-2.5 h-2.5" />
              {photoCount}
            </span>
          )}
        </Link>

        <div className="p-3 sm:p-4 flex-1 min-w-0 flex flex-col justify-between gap-2">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="font-display font-bold text-base sm:text-lg text-brand-green tabular-nums">
                  {formatCedi(product.price)}
                </span>
                {product.previousPrice && product.previousPrice > product.price && (
                  <span className="text-xs text-brand-muted line-through tabular-nums">
                    {formatCedi(product.previousPrice)}
                  </span>
                )}
              </div>
              <Link
                to={`/product/${product.id}`}
                className="font-medium text-sm sm:text-base text-brand-ink hover:text-brand-green transition-colors line-clamp-1 mt-0.5 block"
              >
                {product.title}
              </Link>
              <p className="text-xs text-brand-muted mt-1">
                {product.condition} · Size {product.size} · {product.brand}
              </p>
            </div>

            <button
              type="button"
              onClick={handleWishlistClick}
              aria-label={saved ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
              className={`p-2 rounded-lg border shrink-0 cursor-pointer transition-colors ${
                saved
                  ? 'border-brand-orange text-brand-orange bg-brand-orange/5'
                  : 'border-brand-border text-brand-muted hover:text-brand-orange'
              }`}
            >
              <motion.span
                className="inline-flex"
                animate={{ scale: saved ? [1, 1.25, 1] : 1 }}
                transition={{ duration: 0.22 }}
              >
                <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
              </motion.span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-brand-border text-xs">
            <div className="flex items-center gap-3 min-w-0">
              <span className="inline-flex items-center gap-1 text-brand-muted truncate">
                <MapPin className="w-3 h-3 text-brand-green shrink-0" />
                {product.location}
              </span>
              {seller && (
                <Link
                  to={`/seller-profile/${seller.id}`}
                  className="text-brand-muted hover:text-brand-green truncate hidden sm:inline"
                >
                  {seller.shopName}
                </Link>
              )}
            </div>
            {offerControl}
          </div>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
      className="group bg-brand-surface border border-brand-border hover:border-brand-green rounded-lg overflow-hidden flex flex-col transition-colors"
    >
      {/* Clean Image Top */}
      <div className="relative aspect-[4/3] bg-brand-stone overflow-hidden">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <ProductMedia
            imageUrl={primaryPhoto}
            garmentArt={product.garmentArt}
            title={product.title}
            className="w-full h-full group-hover:scale-[1.02] transition-transform duration-200"
          />
        </Link>

        {isSoldOut ? (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-brand-ink/85 text-white text-[10px] font-semibold">
            Sold out
          </span>
        ) : reservedForOther ? (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-brand-ink/85 text-white text-[10px] font-semibold">
            Offer accepted
          </span>
        ) : null}

        {photoCount > 1 && (
          <span className="pointer-events-none absolute bottom-2 left-2 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-brand-ink/80 text-white text-[10px] font-semibold tabular-nums">
            <Camera className="w-2.5 h-2.5" />
            {photoCount}
          </span>
        )}

        <button
          type="button"
          onClick={handleWishlistClick}
          aria-label={saved ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
          className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
            saved
              ? 'bg-brand-surface border-brand-orange text-brand-orange'
              : 'bg-brand-surface/90 border-brand-border text-brand-ink hover:text-brand-orange'
          }`}
        >
          <motion.span
            className="inline-flex"
            animate={{ scale: saved ? [1, 1.25, 1] : 1 }}
            transition={{ duration: 0.22 }}
          >
            <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
          </motion.span>
        </button>
      </div>

      {/* Jiji-simple Card Body: Price -> Title -> Condition/Location -> Make an Offer */}
      <div className="p-3 flex-1 flex flex-col justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="font-display font-bold text-base text-brand-green tabular-nums">
              {formatCedi(product.price)}
            </span>
            {product.previousPrice && product.previousPrice > product.price && (
              <span className="text-[11px] text-brand-muted line-through tabular-nums">
                {formatCedi(product.previousPrice)}
              </span>
            )}
          </div>

          <Link
            to={`/product/${product.id}`}
            className="text-[13px] font-medium leading-snug text-brand-ink hover:text-brand-green transition-colors line-clamp-2 block"
          >
            {product.title}
          </Link>

          <p className="text-[11px] text-brand-muted truncate">
            {product.condition} · Size {product.size} · {product.location}
          </p>
        </div>

        <div className="pt-2 border-t border-brand-border flex items-center justify-between gap-2">
          {seller ? (
            <Link
              to={`/seller-profile/${seller.id}`}
              className="text-[11px] text-brand-muted hover:text-brand-green truncate"
            >
              {seller.shopName}
            </Link>
          ) : (
            <span />
          )}
          <div className="shrink-0">{offerControl}</div>
        </div>
      </div>
    </motion.article>
  );
}
