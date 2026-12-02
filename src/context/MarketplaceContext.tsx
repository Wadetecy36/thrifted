import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_MESSAGES,
  INITIAL_OFFERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_SELLERS,
} from '../data/mockData';
import { formatCedi, generateOrderReference } from '../lib/format';
import {
  CartItem,
  Category,
  Condition,
  DeliveryOption,
  DemoUser,
  GarmentArtSpec,
  Gender,
  GhanaLocation,
  Offer,
  OfferEvent,
  Order,
  PaymentMethod,
  Product,
  Seller,
  SellerChatMessage,
} from '../types/marketplace';

const STORAGE_KEYS = {
  products: 'thrifted_v2_products',
  cart: 'thrifted_v2_cart',
  wishlist: 'thrifted_v2_wishlist',
  recentlyViewed: 'thrifted_v2_recent',
  orders: 'thrifted_v2_orders',
  offers: 'thrifted_v2_offers',
  messages: 'thrifted_v2_messages',
  user: 'thrifted_v2_user',
  location: 'thrifted_v2_location',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'success' | 'info' | 'error';
}

export interface NewListingInput {
  title: string;
  description: string;
  category: Category;
  gender: Gender;
  brand: string;
  price: number;
  previousPrice?: number;
  condition: Condition;
  size: string;
  location: GhanaLocation;
  stock: number;
  negotiable: boolean;
  deliveryOption: DeliveryOption;
  imageUrl?: string;
  images?: string[];
  garmentArt: GarmentArtSpec;
}

export interface CheckoutInput {
  customerName: string;
  phone: string;
  deliveryLocation: GhanaLocation;
  deliveryAddress: string;
  deliveryInstructions?: string;
  paymentMethod: PaymentMethod;
  fulfillmentMode: 'delivery' | 'pickup';
}

interface MarketplaceContextValue {
  products: Product[];
  sellers: Seller[];
  cart: CartItem[];
  wishlist: string[];
  recentlyViewed: string[];
  orders: Order[];
  offers: Offer[];
  messages: SellerChatMessage[];
  user: DemoUser | null;
  currentBuyerId: string;
  currentBuyerName: string;
  selectedLocation: GhanaLocation | 'All Ghana';
  toast: ToastMessage | null;
  offerModalProductId: string | null;
  openOfferModal: (productId: string) => void;
  closeOfferModal: () => void;
  setSelectedLocation: (loc: GhanaLocation | 'All Ghana') => void;
  addToCart: (productId: string, qty?: number) => boolean;
  addOfferToCart: (offerId: string) => boolean;
  updateCartQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  recordProductView: (productId: string) => void;
  clearRecentlyViewed: () => void;
  getSellerById: (sellerId: string) => Seller | undefined;
  getProductById: (productId: string) => Product | undefined;
  getBuyerOfferForProduct: (productId: string) => Offer | undefined;
  isProductReservedForAnotherBuyer: (productId: string) => boolean;
  createOffer: (productId: string, amount: number, message?: string) => Offer | null;
  sellerAcceptOffer: (offerId: string, message?: string) => boolean;
  sellerRejectOffer: (offerId: string, message?: string) => boolean;
  sellerCounterOffer: (offerId: string, amount: number, message?: string) => boolean;
  buyerAcceptCounterOffer: (offerId: string) => boolean;
  buyerCounterOffer: (offerId: string, amount: number, message?: string) => boolean;
  buyerRejectOrWithdrawOffer: (offerId: string, mode: 'reject' | 'withdraw') => boolean;
  sendMessageToSeller: (sellerId: string, text: string, productId?: string) => void;
  placeDemoOrder: (input: CheckoutInput) => Order | null;
  advanceOrderStatus: (reference: string) => void;
  addSellerProduct: (input: NewListingInput) => Product;
  toggleProductAvailability: (productId: string) => void;
  deleteSellerProduct: (productId: string) => void;
  loginDemoUser: (user: DemoUser) => void;
  logoutDemoUser: () => void;
  resetDemoData: () => void;
  showToast: (text: string, tone?: 'success' | 'info' | 'error') => void;
  dismissToast: () => void;
  cartCount: number;
  cartSubtotal: number;
  illustrativeDeliveryFee: number;
  actionableBuyerOffersCount: number;
  pendingSellerOffersCount: number;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

export const DEMO_SELLER_ID = 'seller-ama';

export function MarketplaceProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(() =>
    loadFromStorage<Product[]>(STORAGE_KEYS.products, INITIAL_PRODUCTS)
  );
  const [sellers] = useState<Seller[]>(INITIAL_SELLERS);
  const [cart, setCart] = useState<CartItem[]>(() => loadFromStorage<CartItem[]>(STORAGE_KEYS.cart, []));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    loadFromStorage<string[]>(STORAGE_KEYS.wishlist, ['prod-01', 'prod-04'])
  );
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() =>
    loadFromStorage<string[]>(STORAGE_KEYS.recentlyViewed, [])
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    loadFromStorage<Order[]>(STORAGE_KEYS.orders, INITIAL_ORDERS)
  );
  const [offers, setOffers] = useState<Offer[]>(() =>
    loadFromStorage<Offer[]>(STORAGE_KEYS.offers, INITIAL_OFFERS)
  );
  const [messages, setMessages] = useState<SellerChatMessage[]>(() =>
    loadFromStorage<SellerChatMessage[]>(STORAGE_KEYS.messages, INITIAL_MESSAGES)
  );
  const [user, setUser] = useState<DemoUser | null>(() =>
    loadFromStorage<DemoUser | null>(STORAGE_KEYS.user, null)
  );
  const [selectedLocation, setSelectedLocationState] = useState<GhanaLocation | 'All Ghana'>(() =>
    loadFromStorage<GhanaLocation | 'All Ghana'>(STORAGE_KEYS.location, 'All Ghana')
  );
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [offerModalProductId, setOfferModalProductId] = useState<string | null>(null);

  const currentBuyerId = user?.id || 'buyer-demo';
  const currentBuyerName = user?.name || 'Demo Shopper';

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
    } catch {
      // Ignore quota errors
    }
  }, [products]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.recentlyViewed, JSON.stringify(recentlyViewed));
  }, [recentlyViewed]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.offers, JSON.stringify(offers));
  }, [offers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.user);
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.location, JSON.stringify(selectedLocation));
  }, [selectedLocation]);

  const showToast = useCallback((text: string, tone: 'success' | 'info' | 'error' = 'success') => {
    const id = Date.now();
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);
  const openOfferModal = useCallback((productId: string) => setOfferModalProductId(productId), []);
  const closeOfferModal = useCallback(() => setOfferModalProductId(null), []);

  const setSelectedLocation = useCallback((loc: GhanaLocation | 'All Ghana') => {
    setSelectedLocationState(loc);
  }, []);

  const getProductById = useCallback(
    (productId: string) => products.find((p) => p.id === productId),
    [products]
  );

  const getSellerById = useCallback(
    (sellerId: string) => sellers.find((s) => s.id === sellerId),
    [sellers]
  );

  const getBuyerOfferForProduct = useCallback(
    (productId: string) => {
      const matching = offers
        .filter((o) => o.productId === productId && o.buyerId === currentBuyerId)
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
      return matching[0];
    },
    [offers, currentBuyerId]
  );

  const isProductReservedForAnotherBuyer = useCallback(
    (productId: string) => {
      const product = products.find((p) => p.id === productId);
      if (!product || product.stock > 1) return false;
      return offers.some(
        (o) =>
          o.productId === productId &&
          o.status === 'Accepted' &&
          !o.consumedByOrderRef &&
          o.buyerId !== currentBuyerId
      );
    },
    [offers, products, currentBuyerId]
  );

  const addToCart = useCallback(
    (productId: string, qty = 1): boolean => {
      const product = products.find((p) => p.id === productId);
      if (!product || product.stock <= 0 || product.active === false) {
        showToast('This item is currently sold out.', 'error');
        return false;
      }

      if (isProductReservedForAnotherBuyer(productId)) {
        showToast('This single-piece listing already has an accepted offer.', 'error');
        return false;
      }

      const buyerAcceptedOffer = offers.find(
        (o) =>
          o.productId === productId &&
          o.buyerId === currentBuyerId &&
          o.status === 'Accepted' &&
          !o.consumedByOrderRef &&
          o.agreedPrice !== undefined
      );

      const existing = cart.find((item) => item.productId === productId);
      const currentQty = existing ? existing.quantity : 0;
      const nextQty = currentQty + qty;

      if (nextQty > product.stock) {
        showToast(`Only ${product.stock} in stock for this item.`, 'info');
        return false;
      }

      setCart((prev) => {
        if (existing) {
          return prev.map((item) =>
            item.productId === productId
              ? {
                  ...item,
                  quantity: nextQty,
                  agreedPrice: buyerAcceptedOffer?.agreedPrice ?? item.agreedPrice,
                  offerId: buyerAcceptedOffer?.id ?? item.offerId,
                }
              : item
          );
        }
        return [
          ...prev,
          {
            productId,
            quantity: qty,
            agreedPrice: buyerAcceptedOffer?.agreedPrice,
            offerId: buyerAcceptedOffer?.id,
          },
        ];
      });

      if (buyerAcceptedOffer?.agreedPrice) {
        showToast(
          `Added "${product.title}" at your agreed price (${formatCedi(buyerAcceptedOffer.agreedPrice)}).`,
          'success'
        );
      } else {
        showToast(`Added "${product.title}" to cart.`, 'success');
      }
      return true;
    },
    [cart, products, offers, currentBuyerId, isProductReservedForAnotherBuyer, showToast]
  );

  const addOfferToCart = useCallback(
    (offerId: string): boolean => {
      const offer = offers.find((o) => o.id === offerId);
      if (!offer || offer.status !== 'Accepted' || offer.agreedPrice === undefined) {
        showToast('This offer is not ready for checkout.', 'error');
        return false;
      }
      if (offer.consumedByOrderRef) {
        showToast('This accepted offer has already been used in an order.', 'info');
        return false;
      }

      const product = products.find((p) => p.id === offer.productId);
      if (!product || product.stock <= 0 || product.active === false) {
        showToast('Sorry, this listing is no longer available in stock.', 'error');
        return false;
      }

      setCart((prev) => {
        const filtered = prev.filter((item) => item.productId !== product.id);
        return [
          ...filtered,
          {
            productId: product.id,
            quantity: 1,
            agreedPrice: offer.agreedPrice,
            offerId: offer.id,
          },
        ];
      });

      showToast(`Locked in ${formatCedi(offer.agreedPrice)} for "${product.title}".`, 'success');
      return true;
    },
    [offers, products, showToast]
  );

  const updateCartQty = useCallback(
    (productId: string, qty: number) => {
      const product = products.find((p) => p.id === productId);
      if (!product) return;
      if (qty <= 0) {
        setCart((prev) => prev.filter((item) => item.productId !== productId));
        return;
      }
      const cartItem = cart.find((c) => c.productId === productId);
      if (cartItem?.offerId && qty > 1) {
        showToast('Agreed offer pricing applies to 1 unit.', 'info');
        return;
      }
      const clamped = Math.min(qty, Math.max(1, product.stock));
      if (qty > product.stock) {
        showToast(`Maximum available stock is ${product.stock}.`, 'info');
      }
      setCart((prev) =>
        prev.map((item) => (item.productId === productId ? { ...item, quantity: clamped } : item))
      );
    },
    [cart, products, showToast]
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      setCart((prev) => prev.filter((item) => item.productId !== productId));
      showToast('Item removed from cart.', 'info');
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const createOffer = useCallback(
    (productId: string, amount: number, message?: string): Offer | null => {
      const product = products.find((p) => p.id === productId);
      if (!product || product.stock <= 0 || product.active === false) {
        showToast('This listing is no longer available.', 'error');
        return null;
      }
      if (!product.negotiable) {
        showToast('This item has a fixed asking price.', 'info');
        return null;
      }
      if (!Number.isFinite(amount) || amount <= 0) {
        showToast('Enter a valid offer amount greater than GH₵ 0.', 'error');
        return null;
      }
      if (isProductReservedForAnotherBuyer(productId)) {
        showToast('Another offer has already been accepted on this single-stock item.', 'error');
        return null;
      }

      const duplicate = offers.find(
        (o) =>
          o.productId === productId &&
          o.buyerId === currentBuyerId &&
          (o.status === 'Pending' || o.status === 'Countered' || (o.status === 'Accepted' && !o.consumedByOrderRef))
      );
      if (duplicate) {
        showToast('You already have an active negotiation on this listing.', 'info');
        return null;
      }

      const now = new Date().toISOString();
      const roundedAmount = Math.round(amount);
      const newOffer: Offer = {
        id: `offer-${Date.now()}`,
        productId: product.id,
        buyerId: currentBuyerId,
        buyerName: currentBuyerName,
        sellerId: product.sellerId,
        askingPrice: product.price,
        currentProposedPrice: roundedAmount,
        status: 'Pending',
        lastActionBy: 'buyer',
        createdAt: now,
        updatedAt: now,
        history: [
          {
            id: `ev-${Date.now()}`,
            actor: 'buyer',
            action: 'offered',
            amount: roundedAmount,
            message: message?.trim() || undefined,
            timestamp: now,
          },
        ],
      };

      setOffers((prev) => [newOffer, ...prev]);
      showToast(`Offer of ${formatCedi(roundedAmount)} sent (Demo).`, 'success');
      return newOffer;
    },
    [products, offers, currentBuyerId, currentBuyerName, isProductReservedForAnotherBuyer, showToast]
  );

  const expireCompetingOffers = (list: Offer[], acceptedOffer: Offer, now: string): Offer[] => {
    const product = products.find((p) => p.id === acceptedOffer.productId);
    if (!product || product.stock > 1) return list;

    return list.map((o) => {
      if (
        o.id !== acceptedOffer.id &&
        o.productId === acceptedOffer.productId &&
        (o.status === 'Pending' || o.status === 'Countered')
      ) {
        const expEvent: OfferEvent = {
          id: `ev-exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          actor: 'seller',
          action: 'expired',
          amount: o.currentProposedPrice,
          message: 'Item reserved under another accepted offer.',
          timestamp: now,
        };
        return {
          ...o,
          status: 'Expired',
          updatedAt: now,
          history: [...o.history, expEvent],
        };
      }
      return o;
    });
  };

  const sellerAcceptOffer = useCallback(
    (offerId: string, message?: string): boolean => {
      const target = offers.find((o) => o.id === offerId);
      if (!target || (target.status !== 'Pending' && target.status !== 'Countered')) return false;

      const product = products.find((p) => p.id === target.productId);
      if (!product || product.stock <= 0 || product.active === false) {
        showToast('Cannot accept offer: item is out of stock.', 'error');
        return false;
      }

      const alreadyAcceptedOther =
        product.stock <= 1 &&
        offers.some(
          (o) =>
            o.id !== offerId &&
            o.productId === target.productId &&
            o.status === 'Accepted' &&
            !o.consumedByOrderRef
        );

      if (alreadyAcceptedOther) {
        showToast('An accepted offer is already active on this single-stock item.', 'error');
        return false;
      }

      const now = new Date().toISOString();
      const ev: OfferEvent = {
        id: `ev-${Date.now()}`,
        actor: 'seller',
        action: 'accepted',
        amount: target.currentProposedPrice,
        message: message?.trim() || 'Offer accepted. Proceed to checkout at the agreed price.',
        timestamp: now,
      };

      setOffers((prev) => {
        const updated = prev.map((o) =>
          o.id === offerId
            ? {
                ...o,
                status: 'Accepted' as const,
                agreedPrice: o.currentProposedPrice,
                lastActionBy: 'seller' as const,
                updatedAt: now,
                history: [...o.history, ev],
              }
            : o
        );
        return expireCompetingOffers(updated, target, now);
      });

      showToast(`Accepted offer at ${formatCedi(target.currentProposedPrice)}.`, 'success');
      return true;
    },
    [offers, products, showToast]
  );

  const sellerRejectOffer = useCallback(
    (offerId: string, message?: string): boolean => {
      const target = offers.find((o) => o.id === offerId);
      if (!target || (target.status !== 'Pending' && target.status !== 'Countered')) return false;

      const now = new Date().toISOString();
      const ev: OfferEvent = {
        id: `ev-${Date.now()}`,
        actor: 'seller',
        action: 'rejected',
        amount: target.currentProposedPrice,
        message: message?.trim() || undefined,
        timestamp: now,
      };

      setOffers((prev) =>
        prev.map((o) =>
          o.id === offerId
            ? {
                ...o,
                status: 'Rejected',
                lastActionBy: 'seller',
                updatedAt: now,
                history: [...o.history, ev],
              }
            : o
        )
      );
      showToast('Offer declined.', 'info');
      return true;
    },
    [offers, showToast]
  );

  const sellerCounterOffer = useCallback(
    (offerId: string, amount: number, message?: string): boolean => {
      const target = offers.find((o) => o.id === offerId);
      if (!target || (target.status !== 'Pending' && target.status !== 'Countered')) return false;
      if (!Number.isFinite(amount) || amount <= 0) {
        showToast('Enter a valid counteroffer amount.', 'error');
        return false;
      }

      const product = products.find((p) => p.id === target.productId);
      if (!product || product.stock <= 0 || product.active === false) {
        showToast('Cannot counter: item is no longer in stock.', 'error');
        return false;
      }

      const now = new Date().toISOString();
      const rounded = Math.round(amount);
      const ev: OfferEvent = {
        id: `ev-${Date.now()}`,
        actor: 'seller',
        action: 'countered',
        amount: rounded,
        message: message?.trim() || undefined,
        timestamp: now,
      };

      setOffers((prev) =>
        prev.map((o) =>
          o.id === offerId
            ? {
                ...o,
                status: 'Countered',
                currentProposedPrice: rounded,
                lastActionBy: 'seller',
                updatedAt: now,
                history: [...o.history, ev],
              }
            : o
        )
      );

      showToast(`Counteroffer of ${formatCedi(rounded)} sent to buyer.`, 'success');
      return true;
    },
    [offers, products, showToast]
  );

  const buyerAcceptCounterOffer = useCallback(
    (offerId: string): boolean => {
      const target = offers.find((o) => o.id === offerId);
      if (!target || target.status !== 'Countered' || target.lastActionBy !== 'seller') return false;

      const product = products.find((p) => p.id === target.productId);
      if (!product || product.stock <= 0 || product.active === false) {
        showToast('Sorry, this listing is now sold out.', 'error');
        return false;
      }

      const alreadyAcceptedOther =
        product.stock <= 1 &&
        offers.some(
          (o) =>
            o.id !== offerId &&
            o.productId === target.productId &&
            o.status === 'Accepted' &&
            !o.consumedByOrderRef
        );

      if (alreadyAcceptedOther) {
        showToast('Another offer was already accepted for this item.', 'error');
        return false;
      }

      const now = new Date().toISOString();
      const ev: OfferEvent = {
        id: `ev-${Date.now()}`,
        actor: 'buyer',
        action: 'accepted',
        amount: target.currentProposedPrice,
        message: 'Counteroffer accepted by buyer.',
        timestamp: now,
      };

      setOffers((prev) => {
        const updated = prev.map((o) =>
          o.id === offerId
            ? {
                ...o,
                status: 'Accepted' as const,
                agreedPrice: o.currentProposedPrice,
                lastActionBy: 'buyer' as const,
                updatedAt: now,
                history: [...o.history, ev],
              }
            : o
        );
        return expireCompetingOffers(updated, target, now);
      });

      showToast(`Agreed price ${formatCedi(target.currentProposedPrice)} locked in.`, 'success');
      return true;
    },
    [offers, products, showToast]
  );

  const buyerCounterOffer = useCallback(
    (offerId: string, amount: number, message?: string): boolean => {
      const target = offers.find((o) => o.id === offerId);
      if (!target || target.status !== 'Countered' || target.lastActionBy !== 'seller') return false;
      if (!Number.isFinite(amount) || amount <= 0) {
        showToast('Enter a valid counteroffer amount.', 'error');
        return false;
      }

      const now = new Date().toISOString();
      const rounded = Math.round(amount);
      const ev: OfferEvent = {
        id: `ev-${Date.now()}`,
        actor: 'buyer',
        action: 'countered',
        amount: rounded,
        message: message?.trim() || undefined,
        timestamp: now,
      };

      setOffers((prev) =>
        prev.map((o) =>
          o.id === offerId
            ? {
                ...o,
                status: 'Pending',
                currentProposedPrice: rounded,
                lastActionBy: 'buyer',
                updatedAt: now,
                history: [...o.history, ev],
              }
            : o
        )
      );

      showToast(`New offer of ${formatCedi(rounded)} sent to seller.`, 'success');
      return true;
    },
    [offers, showToast]
  );

  const buyerRejectOrWithdrawOffer = useCallback(
    (offerId: string, mode: 'reject' | 'withdraw'): boolean => {
      const target = offers.find((o) => o.id === offerId);
      if (!target || (target.status !== 'Pending' && target.status !== 'Countered')) return false;

      const now = new Date().toISOString();
      const ev: OfferEvent = {
        id: `ev-${Date.now()}`,
        actor: 'buyer',
        action: mode === 'reject' ? 'rejected' : 'withdrawn',
        amount: target.currentProposedPrice,
        timestamp: now,
      };

      setOffers((prev) =>
        prev.map((o) =>
          o.id === offerId
            ? {
                ...o,
                status: mode === 'reject' ? 'Rejected' : 'Withdrawn',
                lastActionBy: 'buyer',
                updatedAt: now,
                history: [...o.history, ev],
              }
            : o
        )
      );
      showToast(mode === 'reject' ? 'Counteroffer declined.' : 'Offer withdrawn.', 'info');
      return true;
    },
    [offers, showToast]
  );

  const sendMessageToSeller = useCallback(
    (sellerId: string, text: string, productId?: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const seller = sellers.find((s) => s.id === sellerId);
      const now = new Date().toISOString();

      const buyerMsg: SellerChatMessage = {
        id: `msg-${Date.now()}`,
        sellerId,
        productId,
        sender: 'buyer',
        senderName: currentBuyerName,
        text: trimmed,
        timestamp: now,
      };

      const autoReply: SellerChatMessage = {
        id: `msg-reply-${Date.now() + 1}`,
        sellerId,
        productId,
        sender: 'seller',
        senderName: seller?.name || 'Seller',
        text: `Thanks for reaching out (simulated reply). ${seller?.location || 'Local'} pickup and rider delivery are available—feel free to send an offer if negotiable.`,
        timestamp: new Date(Date.now() + 1000).toISOString(),
      };

      setMessages((prev) => [...prev, buyerMsg, autoReply]);
      showToast('Message added to local demo conversation.', 'success');
    },
    [sellers, currentBuyerName, showToast]
  );

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        const next = exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
        showToast(exists ? 'Removed from wishlist.' : 'Saved to wishlist.', 'info');
        return next;
      });
    },
    [showToast]
  );

  const isInWishlist = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const recordProductView = useCallback((productId: string) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 6));
  }, []);

  const clearRecentlyViewed = useCallback(() => {
    setRecentlyViewed([]);
  }, []);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return sum;
      const unitPrice = item.agreedPrice ?? product.price;
      return sum + unitPrice * item.quantity;
    }, 0);
  }, [cart, products]);

  const illustrativeDeliveryFee = useMemo(() => {
    if (cart.length === 0) return 0;
    return cartSubtotal >= 350 ? 0 : 25;
  }, [cart.length, cartSubtotal]);

  const actionableBuyerOffersCount = useMemo(
    () =>
      offers.filter(
        (o) =>
          o.buyerId === currentBuyerId &&
          !o.consumedByOrderRef &&
          ((o.status === 'Countered' && o.lastActionBy === 'seller') || o.status === 'Accepted')
      ).length,
    [offers, currentBuyerId]
  );

  const pendingSellerOffersCount = useMemo(
    () => offers.filter((o) => o.status === 'Pending' && o.lastActionBy === 'buyer').length,
    [offers]
  );

  const placeDemoOrder = useCallback(
    (input: CheckoutInput): Order | null => {
      if (cart.length === 0) return null;

      // Verify stock & offer validity before confirming
      for (const c of cart) {
        const p = products.find((prod) => prod.id === c.productId);
        if (!p || p.stock < c.quantity || p.active === false) {
          showToast(
            `"${p?.title || 'An item'}" is no longer available in the requested quantity.`,
            'error'
          );
          return null;
        }
        if (c.offerId) {
          const offer = offers.find((o) => o.id === c.offerId);
          if (!offer || offer.status !== 'Accepted' || offer.consumedByOrderRef) {
            showToast(`Agreed offer for "${p.title}" is no longer valid.`, 'error');
            return null;
          }
        }
      }

      const orderItems = cart
        .map((c) => {
          const p = products.find((prod) => prod.id === c.productId);
          if (!p) return null;
          const unitPrice = c.agreedPrice ?? p.price;
          return {
            productId: p.id,
            title: p.title,
            price: unitPrice,
            originalPrice: c.agreedPrice ? p.price : undefined,
            offerId: c.offerId,
            quantity: Math.min(c.quantity, Math.max(1, p.stock)),
            size: p.size,
            sellerId: p.sellerId,
            location: p.location,
            imageUrl: p.images?.[0] || p.imageUrl,
            garmentArt: p.garmentArt,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      if (orderItems.length === 0) return null;

      const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const deliveryFee = input.fulfillmentMode === 'pickup' ? 0 : subtotal >= 350 ? 0 : 25;
      const total = subtotal + deliveryFee;

      const newOrder: Order = {
        reference: generateOrderReference(),
        customerName: input.customerName.trim(),
        phone: input.phone.trim(),
        deliveryLocation: input.deliveryLocation,
        deliveryAddress: input.deliveryAddress.trim(),
        deliveryInstructions: input.deliveryInstructions?.trim() || undefined,
        paymentMethod: input.paymentMethod,
        items: orderItems,
        subtotal,
        deliveryFee,
        total,
        createdAt: new Date().toISOString(),
        status: 'Confirmed (Demo)',
      };

      setOrders((prev) => [newOrder, ...prev]);

      // Reduce mock stock and close offers if item becomes sold out
      const now = new Date().toISOString();
      const soldOutProductIds = new Set<string>();

      setProducts((prev) =>
        prev.map((prod) => {
          const ordered = orderItems.find((oi) => oi.productId === prod.id);
          if (!ordered) return prod;
          const remaining = Math.max(0, prod.stock - ordered.quantity);
          if (remaining === 0) soldOutProductIds.add(prod.id);
          return {
            ...prod,
            stock: remaining,
            active: remaining > 0,
          };
        })
      );

      setOffers((prev) =>
        prev.map((o) => {
          const matchedOrderItem = orderItems.find((oi) => oi.offerId === o.id);
          if (matchedOrderItem) {
            return { ...o, consumedByOrderRef: newOrder.reference, updatedAt: now };
          }
          if (
            soldOutProductIds.has(o.productId) &&
            (o.status === 'Pending' || o.status === 'Countered')
          ) {
            return {
              ...o,
              status: 'Expired',
              updatedAt: now,
              history: [
                ...o.history,
                {
                  id: `ev-sold-${Date.now()}`,
                  actor: 'seller',
                  action: 'expired',
                  amount: o.currentProposedPrice,
                  message: 'Listing sold out.',
                  timestamp: now,
                },
              ],
            };
          }
          return o;
        })
      );

      setCart([]);
      showToast(`Order ${newOrder.reference} confirmed (Demo).`, 'success');
      return newOrder;
    },
    [cart, products, offers, showToast]
  );

  const advanceOrderStatus = useCallback(
    (reference: string) => {
      setOrders((prev) =>
        prev.map((order) => {
          if (order.reference !== reference) return order;
          const nextStatus: Order['status'] =
            order.status === 'Confirmed (Demo)'
              ? 'Preparing Rider (Demo)'
              : 'Delivered (Demo)';
          return { ...order, status: nextStatus };
        })
      );
      showToast(`Updated demo status for ${reference}.`, 'info');
    },
    [showToast]
  );

  const addSellerProduct = useCallback(
    (input: NewListingInput): Product => {
      const sellerId = DEMO_SELLER_ID;
      const newProduct: Product = {
        id: `prod-user-${Date.now()}`,
        title: input.title.trim(),
        description: input.description.trim(),
        category: input.category,
        gender: input.gender,
        brand: input.brand.trim() || 'Local / Unbranded',
        price: input.price,
        previousPrice: input.previousPrice,
        condition: input.condition,
        size: input.size,
        location: input.location,
        sellerId,
        stock: input.stock,
        negotiable: input.negotiable,
        popularity: 75,
        createdAt: new Date().toISOString(),
        deliveryOption: input.deliveryOption,
        imageUrl: input.images?.[0] || input.imageUrl,
        images: input.images && input.images.length > 0 ? input.images : input.imageUrl ? [input.imageUrl] : undefined,
        garmentArt: input.garmentArt,
        isUserListing: true,
        active: input.stock > 0,
      };

      setProducts((prev) => [newProduct, ...prev]);
      showToast(`"${newProduct.title}" is now live in the marketplace.`, 'success');
      return newProduct;
    },
    [showToast]
  );

  const toggleProductAvailability = useCallback(
    (productId: string) => {
      setProducts((prev) =>
        prev.map((prod) => {
          if (prod.id !== productId) return prod;
          const currentlyActive = prod.active !== false && prod.stock > 0;
          return {
            ...prod,
            active: !currentlyActive,
            stock: !currentlyActive ? Math.max(1, prod.stock) : 0,
          };
        })
      );
      showToast('Listing availability updated.', 'info');
    },
    [showToast]
  );

  const deleteSellerProduct = useCallback(
    (productId: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setCart((prev) => prev.filter((c) => c.productId !== productId));
      setWishlist((prev) => prev.filter((w) => w !== productId));
      showToast('Listing removed.', 'info');
    },
    [showToast]
  );

  const loginDemoUser = useCallback(
    (demoUser: DemoUser) => {
      setUser(demoUser);
      showToast(`Signed in as ${demoUser.name} (Demo account).`, 'success');
    },
    [showToast]
  );

  const logoutDemoUser = useCallback(() => {
    setUser(null);
    showToast('Signed out of demo account.', 'info');
  }, [showToast]);

  const resetDemoData = useCallback(() => {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    setProducts(INITIAL_PRODUCTS);
    setCart([]);
    setWishlist(['prod-01', 'prod-04']);
    setRecentlyViewed([]);
    setOrders(INITIAL_ORDERS);
    setOffers(INITIAL_OFFERS);
    setMessages(INITIAL_MESSAGES);
    setUser(null);
    setSelectedLocationState('All Ghana');
    showToast('Demo data restored to defaults.', 'info');
  }, [showToast]);

  const value: MarketplaceContextValue = {
    products,
    sellers,
    cart,
    wishlist,
    recentlyViewed,
    orders,
    offers,
    messages,
    user,
    currentBuyerId,
    currentBuyerName,
    selectedLocation,
    toast,
    offerModalProductId,
    openOfferModal,
    closeOfferModal,
    setSelectedLocation,
    addToCart,
    addOfferToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    toggleWishlist,
    isInWishlist,
    recordProductView,
    clearRecentlyViewed,
    getSellerById,
    getProductById,
    getBuyerOfferForProduct,
    isProductReservedForAnotherBuyer,
    createOffer,
    sellerAcceptOffer,
    sellerRejectOffer,
    sellerCounterOffer,
    buyerAcceptCounterOffer,
    buyerCounterOffer,
    buyerRejectOrWithdrawOffer,
    sendMessageToSeller,
    placeDemoOrder,
    advanceOrderStatus,
    addSellerProduct,
    toggleProductAvailability,
    deleteSellerProduct,
    loginDemoUser,
    logoutDemoUser,
    resetDemoData,
    showToast,
    dismissToast,
    cartCount,
    cartSubtotal,
    illustrativeDeliveryFee,
    actionableBuyerOffersCount,
    pendingSellerOffersCount,
  };

  return <MarketplaceContext.Provider value={value}>{children}</MarketplaceContext.Provider>;
}

export function useMarketplace(): MarketplaceContextValue {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error('useMarketplace must be used inside MarketplaceProvider');
  }
  return ctx;
}
