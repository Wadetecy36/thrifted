export type Category =
  | "Women's Clothing"
  | "Men's Clothing"
  | "Shoes"
  | "Bags"
  | "Accessories"
  | "Streetwear"
  | "Vintage"
  | "Sportswear";

export type GhanaLocation =
  | 'Accra'
  | 'Madina'
  | 'Osu'
  | 'East Legon'
  | 'Kasoa'
  | 'Tema'
  | 'Kumasi'
  | 'Takoradi'
  | 'Cape Coast';

export type Condition = 'NEW' | 'SLIGHTLY USED' | 'USED';

export type Gender = 'Women' | 'Men' | 'Unisex';

export type DeliveryOption = 'Pickup & Rider Delivery' | 'Pickup only' | 'Rider Delivery';

export type PaymentMethod = 'MTN Mobile Money' | 'Telecel Cash' | 'AT Money';

export type GarmentSilhouette =
  | 'jacket'
  | 'tshirt'
  | 'shirt'
  | 'hoodie'
  | 'dress'
  | 'skirt'
  | 'trousers'
  | 'shorts'
  | 'sneakers'
  | 'loafers'
  | 'sandals'
  | 'bag'
  | 'tote'
  | 'backpack'
  | 'cap'
  | 'sunglasses'
  | 'belt'
  | 'jersey';

export interface GarmentArtSpec {
  silhouette: GarmentSilhouette;
  primaryColor: string;
  secondaryColor?: string;
  accentColor?: string;
  pattern?: 'solid' | 'striped' | 'colorblock' | 'plaid' | 'ribbed';
  fabricNote?: string;
}

export interface Seller {
  id: string;
  name: string;
  shopName: string;
  location: GhanaLocation;
  joinedYear: number;
  bio: string;
  avatarColor: string;
  responseTime: string;
  rating: number;
  completedSales: number;
}

export interface Product {
  id: string;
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
  sellerId: string;
  stock: number;
  negotiable: boolean;
  popularity: number;
  createdAt: string;
  deliveryOption: DeliveryOption;
  imageUrl?: string;
  images?: string[];
  garmentArt: GarmentArtSpec;
  isUserListing?: boolean;
  active?: boolean;
}

export type OfferStatus =
  | 'Pending'
  | 'Countered'
  | 'Accepted'
  | 'Rejected'
  | 'Withdrawn'
  | 'Expired';

export interface OfferEvent {
  id: string;
  actor: 'buyer' | 'seller';
  action: 'offered' | 'countered' | 'accepted' | 'rejected' | 'withdrawn' | 'expired';
  amount: number;
  message?: string;
  timestamp: string;
}

export interface Offer {
  id: string;
  productId: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  askingPrice: number;
  currentProposedPrice: number;
  agreedPrice?: number;
  status: OfferStatus;
  lastActionBy: 'buyer' | 'seller';
  history: OfferEvent[];
  createdAt: string;
  updatedAt: string;
  consumedByOrderRef?: string;
}

export interface SellerChatMessage {
  id: string;
  sellerId: string;
  productId?: string;
  sender: 'buyer' | 'seller';
  senderName: string;
  text: string;
  timestamp: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  agreedPrice?: number;
  offerId?: string;
}

export interface OrderItem {
  productId: string;
  title: string;
  price: number;
  originalPrice?: number;
  offerId?: string;
  quantity: number;
  size: string;
  sellerId: string;
  location: GhanaLocation;
  imageUrl?: string;
  garmentArt: GarmentArtSpec;
}

export interface Order {
  reference: string;
  customerName: string;
  phone: string;
  deliveryLocation: GhanaLocation;
  deliveryAddress: string;
  deliveryInstructions?: string;
  paymentMethod: PaymentMethod;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  createdAt: string;
  status: 'Confirmed (Demo)' | 'Preparing Rider (Demo)' | 'Delivered (Demo)';
}

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: GhanaLocation;
  shopName?: string;
}
