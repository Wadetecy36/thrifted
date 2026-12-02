import React, { useState } from 'react';
import { LogOut, UserCheck } from 'lucide-react';
import { GHANA_LOCATIONS } from '../data/mockData';
import { useMarketplace } from '../context/MarketplaceContext';
import { isValidGhanaPhone } from '../lib/format';
import { Link, useRouter } from '../lib/router';
import { GhanaLocation } from '../types/marketplace';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { user, loginDemoUser, logoutDemoUser } = useMarketplace();
  const { navigate } = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('024 555 0192');
  const [location, setLocation] = useState<GhanaLocation>('Accra');
  const [shopName, setShopName] = useState('');
  const [error, setError] = useState('');

  if (user) {
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-12">
        <div className="bg-brand-surface border border-brand-border rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-brand-green-soft text-brand-green flex items-center justify-center">
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-brand-green">Simulated Demo Profile</p>
              <h1 className="font-display font-bold text-xl text-brand-ink">{user.name}</h1>
            </div>
          </div>

          <div className="space-y-2 text-sm border-y border-brand-border py-4">
            <p className="text-brand-muted">
              Email: <span className="text-brand-ink font-medium">{user.email}</span>
            </p>
            <p className="text-brand-muted">
              Phone: <span className="text-brand-ink font-medium tabular-nums">{user.phone}</span>
            </p>
            <p className="text-brand-muted">
              Location: <span className="text-brand-ink font-medium">{user.location}</span>
            </p>
            {user.shopName && (
              <p className="text-brand-muted">
                Shop: <span className="text-brand-ink font-medium">{user.shopName}</span>
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/orders"
              className="flex-1 text-center px-4 py-2.5 rounded-lg border border-brand-border text-brand-ink text-sm font-semibold"
            >
              My Orders
            </Link>
            <Link
              to="/offers"
              className="flex-1 text-center px-4 py-2.5 rounded-lg border border-brand-border text-brand-ink text-sm font-semibold"
            >
              My Offers
            </Link>
            <Link
              to="/seller/dashboard"
              className="flex-1 text-center px-4 py-2.5 rounded-lg bg-brand-green text-white text-sm font-semibold"
            >
              Seller Dashboard
            </Link>
            <button
              type="button"
              onClick={logoutDemoUser}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-brand-border text-sm font-semibold text-brand-ink hover:bg-brand-cream cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'register' && name.trim().length < 2) {
      setError('Enter your name to create a demo profile.');
      return;
    }
    if (!email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (mode === 'register' && !isValidGhanaPhone(phone)) {
      setError('Enter a valid 10-digit Ghanaian mobile number.');
      return;
    }

    setError('');
    loginDemoUser({
      id: `user-${Date.now()}`,
      name: mode === 'register' ? name.trim() : email.split('@')[0] || 'Kwabena Demo',
      email: email.trim(),
      phone: phone.trim() || '024 555 0192',
      location,
      shopName: shopName.trim() || undefined,
    });
    navigate('/seller/dashboard');
  };

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 py-12">
      <div className="bg-brand-surface border border-brand-border rounded-2xl p-6 sm:p-8 space-y-5">
        <div>
          <h1 className="font-display font-bold text-2xl text-brand-ink">
            {mode === 'login' ? 'Sign in to THRIFTED' : 'Create a demo account'}
          </h1>
          <p className="text-xs text-brand-muted mt-1 leading-relaxed">
            Authentication is simulated locally in your browser. No real account or password is stored on a server.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {mode === 'register' && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-semibold text-brand-ink mb-1">
                Full name
              </label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ama Kwarteng"
                className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2.5 text-sm text-brand-ink"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-semibold text-brand-ink mb-1">
              Email address
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2.5 text-sm text-brand-ink"
            />
          </div>

          {mode === 'register' && (
            <>
              <div>
                <label htmlFor="auth-phone" className="block text-xs font-semibold text-brand-ink mb-1">
                  Mobile number
                </label>
                <input
                  id="auth-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="024 555 0192"
                  className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2.5 text-sm text-brand-ink tabular-nums"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="auth-loc" className="block text-xs font-semibold text-brand-ink mb-1">
                    Location
                  </label>
                  <select
                    id="auth-loc"
                    value={location}
                    onChange={(e) => setLocation(e.target.value as GhanaLocation)}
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
                  <label htmlFor="auth-shop" className="block text-xs font-semibold text-brand-ink mb-1">
                    Shop name (optional)
                  </label>
                  <input
                    id="auth-shop"
                    type="text"
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder="My Closet"
                    className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2.5 text-sm text-brand-ink"
                  />
                </div>
              </div>
            </>
          )}

          {error && <p className="text-xs text-[#C63D2F]">{error}</p>}

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-brand-green hover:bg-brand-green-dark text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {mode === 'login' ? 'Continue (Demo Sign In)' : 'Create Demo Profile'}
          </button>
        </form>

        <div className="pt-3 border-t border-brand-border text-xs text-brand-muted flex items-center justify-between">
          <span>{mode === 'login' ? 'New to THRIFTED?' : 'Already have a demo profile?'}</span>
          <Link
            to={mode === 'login' ? '/register' : '/login'}
            className="font-semibold text-brand-green hover:underline"
          >
            {mode === 'login' ? 'Create demo account' : 'Sign in'}
          </Link>
        </div>
      </div>
    </div>
  );
}
