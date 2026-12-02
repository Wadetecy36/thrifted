import React, { useEffect, useState } from 'react';
import { AlertTriangle, Handshake, Lock, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatCedi } from '../lib/format';
import { Link } from '../lib/router';
import { ProductMedia } from './ProductMedia';

export function OfferModal() {
  const {
    offerModalProductId,
    closeOfferModal,
    getProductById,
    getSellerById,
    getBuyerOfferForProduct,
    createOffer,
  } = useMarketplace();

  const product = offerModalProductId ? getProductById(offerModalProductId) : undefined;
  const seller = product ? getSellerById(product.sellerId) : undefined;
  const existingOffer = product ? getBuyerOfferForProduct(product.id) : undefined;

  const [proposedPrice, setProposedPrice] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (product) {
      const suggested = Math.max(10, Math.round(product.price * 0.85));
      setProposedPrice(String(suggested));
      setMessage('');
      setError('');
    }
  }, [product]);

  useEffect(() => {
    if (!offerModalProductId) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeOfferModal();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [offerModalProductId, closeOfferModal]);

  const numericPrice = product ? Number(proposedPrice) : 0;
  const isValidPositive = Boolean(product) && Number.isFinite(numericPrice) && numericPrice > 0;
  const isSignificantlyBelow = Boolean(product) && isValidPositive && numericPrice < (product?.price ?? 0) * 0.6;
  const hasActiveNegotiation =
    existingOffer &&
    !existingOffer.consumedByOrderRef &&
    (existingOffer.status === 'Pending' ||
      existingOffer.status === 'Countered' ||
      existingOffer.status === 'Accepted');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    if (!isValidPositive) {
      setError('Please enter a valid offer amount greater than GH₵ 0.');
      return;
    }
    setError('');
    const created = createOffer(product.id, numericPrice, message);
    if (created) {
      closeOfferModal();
    }
  };

  return (
    <AnimatePresence>
      {offerModalProductId && product && (
        <motion.div
          key="offer-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={closeOfferModal}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="offer-modal-title"
        >
          <motion.div
            key="offer-modal-card"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-brand-surface w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl border border-brand-border shadow-xl overflow-hidden max-h-[92vh] overflow-y-auto"
          >
        <div className="px-5 py-4 border-b border-brand-border flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Handshake className="w-5 h-5 text-brand-green" />
            <h2 id="offer-modal-title" className="font-display font-bold text-lg text-brand-ink">
              Make an Offer
            </h2>
          </div>
          <button
            type="button"
            onClick={closeOfferModal}
            aria-label="Close offer modal"
            className="p-2 text-brand-muted hover:text-brand-ink cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Product Summary */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-brand-cream border border-brand-border">
            <div className="w-16 aspect-[4/3] rounded-lg overflow-hidden bg-brand-stone shrink-0 border border-brand-border">
              <ProductMedia
                imageUrl={product.imageUrl}
                garmentArt={product.garmentArt}
                title={product.title}
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display font-semibold text-sm text-brand-ink truncate">
                {product.title}
              </p>
              <p className="text-xs text-brand-muted mt-0.5">
                {product.condition} · Size {product.size} · {seller?.shopName || product.location}
              </p>
              <p className="text-xs font-semibold text-brand-ink mt-1 tabular-nums">
                Asking price: {formatCedi(product.price)}
              </p>
            </div>
          </div>

          {hasActiveNegotiation ? (
            <div className="rounded-xl bg-brand-green-soft p-4 space-y-2.5 text-sm">
              <p className="font-semibold text-brand-green-dark">
                You already have an active negotiation on this item ({existingOffer.status}).
              </p>
              <p className="text-xs text-brand-ink tabular-nums">
                Current proposed price: {formatCedi(existingOffer.agreedPrice ?? existingOffer.currentProposedPrice)}
              </p>
              <Link
                to="/offers"
                onClick={closeOfferModal}
                className="inline-flex items-center justify-center w-full py-2.5 rounded-lg bg-brand-green text-white text-xs font-semibold"
              >
                Manage negotiation in Offers
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label htmlFor="offer-amount" className="block text-xs font-semibold text-brand-ink mb-1">
                  Your proposed price (GH₵) *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-brand-muted">
                    GH₵
                  </span>
                  <input
                    id="offer-amount"
                    type="number"
                    min="1"
                    step="1"
                    value={proposedPrice}
                    onChange={(e) => setProposedPrice(e.target.value)}
                    className="w-full pl-12 pr-3 py-2.5 rounded-lg border border-brand-border bg-brand-cream text-base font-bold text-brand-ink tabular-nums"
                  />
                </div>
                {error && <p className="text-xs text-[#C63D2F] mt-1">{error}</p>}
              </div>

              {/* Low-offer warning (still allows submission) */}
              {isSignificantlyBelow && (
                <div className="rounded-lg bg-brand-orange/10 border border-brand-orange/40 p-3 flex items-start gap-2 text-xs text-brand-ink">
                  <AlertTriangle className="w-4 h-4 text-brand-orange shrink-0 mt-0.5" />
                  <p>
                    This offer is more than 40% below the seller’s asking price ({formatCedi(product.price)}). You can still send it, though the seller may send a counteroffer.
                  </p>
                </div>
              )}

              <div>
                <label htmlFor="offer-message" className="block text-xs font-semibold text-brand-ink mb-1">
                  Message to seller (optional)
                </label>
                <textarea
                  id="offer-message"
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="e.g. Can I pick this up in Madina today if we agree on this price?"
                  className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2 text-sm text-brand-ink"
                />
              </div>

              <div className="text-[11px] text-brand-muted flex items-start gap-1.5">
                <Lock className="w-3.5 h-3.5 text-brand-green shrink-0 mt-0.5" />
                <span>
                  Private negotiation between you and the seller. This prototype stores offers locally in your browser and does not message real external users.
                </span>
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={closeOfferModal}
                  className="flex-1 py-2.5 rounded-lg border border-brand-border text-sm font-semibold text-brand-ink hover:bg-brand-cream cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-lg bg-brand-green hover:bg-brand-green-dark text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Submit offer
                </button>
              </div>
            </form>
          )}
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
