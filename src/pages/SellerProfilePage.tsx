import React, { useState } from 'react';
import { MapPin, MessageSquare, Send } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatRelativeDate } from '../lib/format';
import { Link } from '../lib/router';
import { ProductCard } from '../components/ProductCard';

export function SellerProfilePage({ sellerId }: { sellerId: string }) {
  const { products, getSellerById, messages, sendMessageToSeller } = useMarketplace();
  const seller = getSellerById(sellerId);
  const [draft, setDraft] = useState('');

  if (!seller) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl text-brand-ink">Seller not found</h1>
        <Link to="/" className="inline-flex px-5 py-2.5 rounded-lg bg-brand-green text-white text-sm font-semibold">
          Back to marketplace
        </Link>
      </div>
    );
  }

  const sellerListings = products.filter(
    (p) => p.sellerId === seller.id && p.active !== false && p.stock > 0
  );

  const thread = messages.filter((m) => m.sellerId === seller.id);
  const initials = seller.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendMessageToSeller(seller.id, draft);
    setDraft('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <Link to="/" className="text-xs font-semibold text-brand-green hover:underline">
        ← Back to all listings
      </Link>

      {/* Seller Header + Conversation Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-brand-surface border border-brand-border rounded-xl p-6 space-y-4">
          <div className="flex items-start gap-4">
            <div
              className="w-16 h-16 rounded-xl text-white font-display font-extrabold text-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: seller.avatarColor }}
              aria-hidden="true"
            >
              {initials}
            </div>
            <div className="space-y-1">
              <h1 className="font-display font-bold text-2xl text-brand-ink">{seller.shopName}</h1>
              <p className="text-sm text-brand-muted flex items-center gap-2 flex-wrap">
                <span className="font-medium text-brand-ink">{seller.name}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-brand-green" />
                  {seller.location}
                </span>
                <span aria-hidden="true">·</span>
                <span>Joined {seller.joinedYear}</span>
              </p>
            </div>
          </div>

          <p className="text-sm text-brand-ink leading-relaxed">{seller.bio}</p>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-brand-border text-sm">
            <div>
              <p className="text-xs text-brand-muted">Active listings</p>
              <p className="font-display font-bold text-lg text-brand-ink tabular-nums">
                {sellerListings.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-brand-muted">Demo rating</p>
              <p className="font-display font-bold text-lg text-brand-ink tabular-nums">
                {seller.rating.toFixed(1)} ★
              </p>
            </div>
            <div>
              <p className="text-xs text-brand-muted">Completed sales (Demo)</p>
              <p className="font-display font-bold text-lg text-brand-ink tabular-nums">
                {seller.completedSales}
              </p>
            </div>
          </div>
        </div>

        {/* Simulated Contact Seller Chat */}
        <div className="lg:col-span-5 bg-brand-surface border border-brand-border rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-brand-border flex items-center justify-between gap-2 bg-brand-cream/60">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-brand-green" />
              <h2 className="font-display font-bold text-sm text-brand-ink">
                Message {seller.name}
              </h2>
            </div>
            <span className="text-[11px] text-brand-muted">Simulated local chat</span>
          </div>

          <div className="p-4 space-y-3 max-h-56 overflow-y-auto bg-brand-cream/30">
            {thread.length === 0 ? (
              <p className="text-xs text-brand-muted text-center py-6">
                Ask about sizing, condition, or pickup in {seller.location}.
              </p>
            ) : (
              thread.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'buyer' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                      msg.sender === 'buyer'
                        ? 'bg-brand-green text-white'
                        : 'bg-brand-surface border border-brand-border text-brand-ink'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[10px] text-brand-muted mt-0.5">
                    {msg.senderName} · {formatRelativeDate(msg.timestamp)}
                  </span>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleSend} className="p-3 border-t border-brand-border flex gap-2 bg-brand-surface">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Message ${seller.name}...`}
              aria-label={`Message ${seller.name}`}
              className="flex-1 rounded-lg border border-brand-border bg-brand-cream px-3 py-2 text-xs text-brand-ink"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="px-3.5 py-2 rounded-lg bg-brand-green hover:bg-brand-green-dark text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Send
            </button>
          </form>
        </div>
      </div>

      {/* Seller Active Listings */}
      <section className="space-y-4">
        <h2 className="font-display font-bold text-xl text-brand-ink">
          Listings from {seller.shopName} ({sellerListings.length})
        </h2>
        {sellerListings.length === 0 ? (
          <p className="text-sm text-brand-muted">This seller currently has no active listings.</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {sellerListings.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
