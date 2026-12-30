export type CategoryId = 'bakaran' | 'jajanan' | 'minuman' | 'nusantara';

export type NavTabId = 'home' | 'wallet' | 'chat' | 'profile';

export type SpiceLevel = 'original' | 'sedang' | 'pedas';

export type PaymentMethod = 'dompet' | 'qris' | 'va';

export type OrderStatus =
  | 'Diterima'
  | 'Dimasak di Dapur'
  | 'Diantar Kurir'
  | 'Tiba';

export type RegionStampKey = 'jawa' | 'lombok' | 'bali' | 'padang' | 'sulawesi';

export interface AddonItem {
  id: string;
  name: string;
  price: number;
  kind: 'sambal' | 'topping';
}

export interface DishItem {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  prepTime: string;
  region: string;
  regionKey: RegionStampKey;
  calories: string;
  caloriesNum: number;
  description: string;
  image: string;
  category: CategoryId;
  featured?: boolean;
  isSpicy?: boolean;
  hasPeanut?: boolean;
  heroScale?: number;
  cardScale?: number;
}

export interface CartItem {
  dish: DishItem;
  quantity: number;
  spiceLevel: SpiceLevel;
  addons: AddonItem[];
}

export interface PromoVoucher {
  code: string;
  title: string;
  description: string;
  discountPercent: number;
  minSpend: number;
  freeDelivery?: boolean;
}

export interface DeliveryAddress {
  id: string;
  label: string;
  recipient: string;
  detail: string;
  branchName: string;
  distanceKm: number;
  deliveryFee: number;
  isSelected: boolean;
}

export interface LoyaltyStamp {
  regionKey: RegionStampKey;
  regionLabel: string;
  unlockedAt: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  voucherCode?: string;
  addressLabel: string;
  branchName: string;
  courierName: string;
  courierPlate: string;
  etaMinutes: number;
  scheduledSlot?: string | null;
  isGroupOrder?: boolean;
}

export interface ChatRecommendation {
  dishId: string;
  spiceLevel: SpiceLevel;
  addonIds: string[];
  reason: string;
}

export interface ChatMessage {
  id: string;
  sender: 'chef' | 'user';
  text: string;
  time: string;
  recommendation?: ChatRecommendation | null;
  recommendations?: ChatRecommendation[];
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  tier: string;
  walletBalance: number;
  loyaltyPoints: number;
  defaultSpice: SpiceLevel;
  isAuthenticated: boolean;
}

export interface BootstrapPayload {
  storageMode: 'neon-postgres' | 'local-persistent';
  user: UserProfile;
  favorites: Record<string, boolean>;
  addresses: DeliveryAddress[];
  orders: OrderRecord[];
  loyaltyStamps: LoyaltyStamp[];
  chatMessages: ChatMessage[];
}
