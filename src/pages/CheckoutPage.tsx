import React, { useState } from 'react';
import { Handshake, Lock, ShieldAlert, Smartphone } from 'lucide-react';
import { GHANA_LOCATIONS } from '../data/mockData';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatCedi, isValidGhanaPhone } from '../lib/format';
import { Link, useRouter } from '../lib/router';
import { GhanaLocation, PaymentMethod } from '../types/marketplace';

const PAYMENT_OPTIONS: { method: PaymentMethod; note: string; accent: string }[] = [
  { method: 'MTN Mobile Money', note: 'Simulated MoMo prompt confirmation', accent: 'bg-brand-yellow text-brand-ink' },
  { method: 'Telecel Cash', note: 'Simulated Telecel Cash checkout', accent: 'bg-[#D93829] text-white' },
  { method: 'AT Money', note: 'Simulated AirtelTigo Money checkout', accent: 'bg-[#1D4E89] text-white' },
];

export function CheckoutPage() {
  const { cart, getProductById, cartSubtotal, user, placeDemoOrder } = useMarketplace();
  const { navigate } = useRouter();

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [deliveryLocation, setDeliveryLocation] = useState<GhanaLocation>(user?.location || 'Accra');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryInstructions, setDeliveryInstructions] = useState('');
  const [fulfillmentMode, setFulfillmentMode] = useState<'delivery' | 'pickup'>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('MTN Mobile Money');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const detailedItems = cart
    .map((c) => {
      const product = getProductById(c.productId);
      if (!product) return null;
      return { ...c, product };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  if (detailedItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl text-brand-ink">No items to check out</h1>
        <p className="text-sm text-brand-muted">Add at least one thrift item to your cart before checking out.</p>
        <Link
          to="/"
          className="inline-flex items-center px-5 py-2.5 rounded-lg bg-brand-green text-white text-sm font-semibold"
        >
          Browse marketplace
        </Link>
      </div>
    );
  }

  const deliveryFee = fulfillmentMode === 'pickup' ? 0 : cartSubtotal >= 350 ? 0 : 25;
  const total = cartSubtotal + deliveryFee;

  const validate = () => {
    const next: Record<string, string> = {};
    if (customerName.trim().length < 2) next.customerName = 'Please enter your full name.';
    if (!isValidGhanaPhone(phone)) {
      next.phone = 'Enter a valid 10-digit Ghanaian number (e.g. 024 123 4567).';
    }
    if (fulfillmentMode === 'delivery' && deliveryAddress.trim().length < 5) {
      next.deliveryAddress = 'Enter your street, hostel, or closest landmark.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const order = placeDemoOrder({
      customerName,
      phone,
      deliveryLocation,
      deliveryAddress:
        fulfillmentMode === 'pickup'
          ? `Local pickup in ${deliveryLocation} (${deliveryAddress.trim() || 'Arrange pickup spot with seller'})`
          : deliveryAddress,
      deliveryInstructions,
      paymentMethod,
      fulfillmentMode,
    });

    if (order) {
      navigate(`/order-confirmation/${encodeURIComponent(order.reference)}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <Link to="/cart" className="text-xs font-semibold text-brand-green hover:underline">
          ← Back to cart
        </Link>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-brand-ink mt-1">
          Checkout (Demo Simulation)
        </h1>
      </div>

      <div className="mb-6 rounded-xl bg-brand-stone border border-brand-border p-4 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-brand-orange shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-brand-ink space-y-0.5">
          <p className="font-semibold">Simulated Mobile Money Checkout — No Real Payment Processed</p>
          <p className="text-brand-muted">
            Do not enter MoMo PINs, OTPs, or financial credentials. Confirming creates a local demo order saved in your browser.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-brand-surface border border-brand-border rounded-xl p-5 sm:p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-brand-ink">1. Contact &amp; delivery</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="chk-name" className="block text-xs font-semibold text-brand-ink mb-1">
                  Full name *
                </label>
                <input
                  id="chk-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Akua Mensah"
                  className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2.5 text-sm text-brand-ink"
                />
                {errors.customerName && <p className="text-xs text-[#C63D2F] mt-1">{errors.customerName}</p>}
              </div>

              <div>
                <label htmlFor="chk-phone" className="block text-xs font-semibold text-brand-ink mb-1">
                  Mobile number *
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 024 123 4567"
                  className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2.5 text-sm text-brand-ink tabular-nums"
                />
                {errors.phone && <p className="text-xs text-[#C63D2F] mt-1">{errors.phone}</p>}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-brand-ink mb-2">Delivery method</span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFulfillmentMode('delivery')}
                  className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                    fulfillmentMode === 'delivery'
                      ? 'border-brand-green bg-brand-green-soft'
                      : 'border-brand-border bg-brand-cream'
                  }`}
                >
                  <p className="text-sm font-semibold text-brand-ink">Rider Delivery</p>
                  <p className="text-xs text-brand-muted mt-0.5 tabular-nums">
                    {cartSubtotal >= 350 ? 'Free over GH₵ 350' : 'GH₵ 25 illustrative fee'}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setFulfillmentMode('pickup')}
                  className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                    fulfillmentMode === 'pickup'
                      ? 'border-brand-green bg-brand-green-soft'
                      : 'border-brand-border bg-brand-cream'
                  }`}
                >
                  <p className="text-sm font-semibold text-brand-ink">Local Pickup</p>
                  <p className="text-xs text-brand-muted mt-0.5">GH₵ 0 · Meet seller locally</p>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="chk-loc" className="block text-xs font-semibold text-brand-ink mb-1">
                  City / Area *
                </label>
                <select
                  id="chk-loc"
                  value={deliveryLocation}
                  onChange={(e) => setDeliveryLocation(e.target.value as GhanaLocation)}
                  className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2.5 text-sm text-brand-ink"
                >
                  {GHANA_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="chk-addr" className="block text-xs font-semibold text-brand-ink mb-1">
                  {fulfillmentMode === 'pickup' ? 'Preferred meetup landmark (optional)' : 'Address / Landmark *'}
                </label>
                <input
                  id="chk-addr"
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="e.g. Near Madina Market, White Gate"
                  className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2.5 text-sm text-brand-ink"
                />
                {errors.deliveryAddress && (
                  <p className="text-xs text-[#C63D2F] mt-1">{errors.deliveryAddress}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="chk-notes" className="block text-xs font-semibold text-brand-ink mb-1">
                Delivery instructions (optional)
              </label>
              <textarea
                id="chk-notes"
                rows={2}
                value={deliveryInstructions}
                onChange={(e) => setDeliveryInstructions(e.target.value)}
                placeholder="Call when at the gate, or preferred delivery time..."
                className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2 text-sm text-brand-ink"
              />
            </div>
          </section>

          <section className="bg-brand-surface border border-brand-border rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-bold text-lg text-brand-ink">2. Mobile Money option (Demo)</h2>
              <Smartphone className="w-4 h-4 text-brand-green" />
            </div>

            <div className="space-y-2.5">
              {PAYMENT_OPTIONS.map((opt) => {
                const selected = paymentMethod === opt.method;
                return (
                  <label
                    key={opt.method}
                    className={`flex items-center justify-between gap-3 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                      selected
                        ? 'border-brand-green bg-brand-green-soft'
                        : 'border-brand-border bg-brand-cream hover:border-brand-ink/30'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={selected}
                        onChange={() => setPaymentMethod(opt.method)}
                        className="accent-brand-green w-4 h-4"
                      />
                      <div>
                        <p className="text-sm font-semibold text-brand-ink">{opt.method}</p>
                        <p className="text-xs text-brand-muted">{opt.note}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${opt.accent}`}>
                      {opt.method.split(' ')[0]}
                    </span>
                  </label>
                );
              })}
            </div>

            <p className="text-xs text-brand-muted flex items-center gap-1.5 pt-1">
              <Lock className="w-3.5 h-3.5 text-brand-green shrink-0" />
              No PIN or OTP will be requested. Pressing confirm completes a simulated order only.
            </p>
          </section>
        </div>

        <aside className="lg:col-span-5 bg-brand-surface border border-brand-border rounded-xl p-5 sm:p-6 space-y-4 lg:sticky lg:top-20">
          <h2 className="font-display font-bold text-lg text-brand-ink">Order review</h2>

          <div className="divide-y divide-brand-border max-h-72 overflow-y-auto pr-1">
            {detailedItems.map(({ product, quantity, agreedPrice }) => {
              const unitPrice = agreedPrice ?? product.price;
              return (
                <div key={product.id} className="py-3 flex items-start justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-brand-ink truncate">{product.title}</p>
                    <p className="text-xs text-brand-muted">
                      Size {product.size} · Qty {quantity} · {product.location}
                    </p>
                    {agreedPrice !== undefined && (
                      <p className="text-[11px] font-semibold text-brand-green inline-flex items-center gap-1 mt-0.5">
                        <Handshake className="w-3 h-3" />
                        Agreed offer price (Asking: {formatCedi(product.price)})
                      </p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-semibold text-brand-ink tabular-nums block">
                      {formatCedi(unitPrice * quantity)}
                    </span>
                    {agreedPrice !== undefined && (
                      <span className="text-[11px] text-brand-muted line-through tabular-nums">
                        {formatCedi(product.price * quantity)}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-brand-border space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-brand-muted">Subtotal</span>
              <span className="font-semibold tabular-nums">{formatCedi(cartSubtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-brand-muted">
                {fulfillmentMode === 'pickup' ? 'Local pickup' : 'Illustrative rider delivery'}
              </span>
              <span className="font-semibold tabular-nums">
                {deliveryFee === 0 ? 'Free' : formatCedi(deliveryFee)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-brand-border text-base font-display font-bold text-brand-ink">
              <span>Total due (Simulated)</span>
              <span className="tabular-nums text-brand-green">{formatCedi(total)}</span>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-brand-green hover:bg-brand-green-dark text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Confirm demo order · {formatCedi(total)}
          </button>
        </aside>
      </form>
    </div>
  );
}
