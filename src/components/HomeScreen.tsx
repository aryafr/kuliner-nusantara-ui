import { motion, AnimatePresence } from 'framer-motion';
import { Bike, ChevronDown, MapPin } from 'lucide-react';
import { CATEGORIES, DISHES } from '../data/menu';
import type {
  AddonItem,
  CategoryId,
  ChatMessage,
  DeliveryAddress,
  DishItem,
  LoyaltyStamp,
  NavTabId,
  OrderRecord,
  PromoVoucher,
  SpiceLevel,
  UserProfile,
} from '../types/food';
import { CategoryPill } from './CategoryPill';
import { ChatView } from './ChatView';
import { FloatingBottomNav } from './FloatingBottomNav';
import { FloatingCartBadge } from './FloatingCartBadge';
import { FoodCardHorizontal } from './FoodCardHorizontal';
import { FoodCardVertical } from './FoodCardVertical';
import { ProfileView } from './ProfileView';
import { WalletView } from './WalletView';

export interface HomeScreenProps {
  user: UserProfile;
  storageMode: 'neon-postgres' | 'local-persistent';
  activeCategory: CategoryId;
  onSelectCategory: (id: CategoryId) => void;
  activeTab: NavTabId;
  onChangeTab: (tab: NavTabId) => void;
  favorites: Record<string, boolean>;
  onToggleFavorite: (id: string) => void;
  onSelectDish: (dish: DishItem) => void;
  cartCount: number;
  cartPulseKey: number;
  onOpenCart: () => void;
  onOpenMenuDrawer: () => void;
  selectedAddress: DeliveryAddress;
  onOpenAddressPicker: () => void;
  onTopUp: (amount: number) => void;
  vouchers: PromoVoucher[];
  activeVoucher: PromoVoucher | null;
  onSelectVoucher: (voucher: PromoVoucher | null) => void;
  orders: OrderRecord[];
  loyaltyStamps: LoyaltyStamp[];
  chatMessages: ChatMessage[];
  chatSending?: boolean;
  onSendChat: (text: string) => void;
  onAddRecommendedToCart: (
    dish: DishItem,
    spiceLevel: SpiceLevel,
    addons: AddonItem[]
  ) => void;
  onChangeDefaultSpice: (level: SpiceLevel) => void;
  onOpenAuth: () => void;
  onOpenOrderTracking: (order: OrderRecord) => void;
  onClaimLoyaltyVoucher: () => void;
  enableLayoutMorph?: boolean;
  layoutNamespace?: string;
}

export function HomeScreen({
  user,
  storageMode,
  activeCategory,
  onSelectCategory,
  activeTab,
  onChangeTab,
  favorites,
  onToggleFavorite,
  onSelectDish,
  cartCount,
  cartPulseKey,
  onOpenCart,
  onOpenMenuDrawer,
  selectedAddress,
  onOpenAddressPicker,
  onTopUp,
  vouchers,
  activeVoucher,
  onSelectVoucher,
  orders,
  loyaltyStamps,
  chatMessages,
  chatSending = false,
  onSendChat,
  onAddRecommendedToCart,
  onChangeDefaultSpice,
  onOpenAuth,
  onOpenOrderTracking,
  onClaimLoyaltyVoucher,
  enableLayoutMorph = true,
  layoutNamespace = 'main',
}: HomeScreenProps) {
  const categoryDishes = DISHES.filter((d) => d.category === activeCategory);
  const featuredDish =
    categoryDishes.find((d) => d.featured) ??
    categoryDishes[categoryDishes.length - 1];
  const gridDishes = categoryDishes
    .filter((d) => d.id !== featuredDish?.id)
    .slice(0, 2);

  const liveOrder = orders.find((o) => o.status !== 'Tiba') ?? null;

  return (
    <div className="phone-glass-home relative flex min-h-[710px] w-full max-w-[356px] flex-col justify-between overflow-visible rounded-[38px] px-6 pt-7 pb-5">
      {/* Asymmetrical Black Floating Cart Button protruding top-right */}
      <FloatingCartBadge
        count={cartCount}
        onClick={onOpenCart}
        pulseKey={cartPulseKey}
      />

      <div className="flex-1 overflow-visible">
        {/* Minimalist 2-line menu header + Compact Address/Branch Selector Pill */}
        <header className="flex items-center gap-2.5 pr-9">
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={onOpenMenuDrawer}
            aria-label="Buka jelajah menu"
            className="group flex h-9 w-8 shrink-0 cursor-pointer flex-col items-start justify-center gap-[5px]"
          >
            <span className="h-[2px] w-[20px] rounded-full bg-[#141414] transition-all group-hover:w-[22px]" />
            <span className="h-[2px] w-[12px] rounded-full bg-[#141414] transition-all group-hover:w-[18px]" />
          </motion.button>

          <button
            type="button"
            onClick={onOpenAddressPicker}
            aria-label="Pilih alamat dan cabang dapur"
            className="flex min-w-0 cursor-pointer items-center gap-1 rounded-full border border-white/60 bg-white/40 px-2.5 py-1 text-[10.5px] font-semibold text-[#222222] backdrop-blur-md transition-colors hover:bg-white/70"
          >
            <MapPin className="h-3 w-3 shrink-0 text-[#0D0D0D]" />
            <span className="truncate">
              {selectedAddress.label} • {selectedAddress.branchName}
            </span>
            <ChevronDown className="h-3 w-3 shrink-0 opacity-65" />
          </button>
        </header>

        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div
              key="tab-home"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              className="overflow-visible"
            >
              {/* Title & Subtitle + Optional Live Order Tracking Pill */}
              <section className="mt-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h1 className="text-[23.5px] leading-[1.15] font-bold tracking-[-0.025em] text-[#111111]">
                      Kuliner Nusantara
                    </h1>
                    <p className="mt-1 text-[12px] font-medium text-[#7A7571]">
                      Masakan segar, halal, &amp; kaya rempah
                    </p>
                  </div>

                  {liveOrder && (
                    <motion.button
                      type="button"
                      initial={{ scale: 0.85, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => onOpenOrderTracking(liveOrder)}
                      className="mt-0.5 flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#0D0D0D] px-2.5 py-1 text-[9.5px] font-bold text-[#D4DEC8] shadow-md"
                    >
                      <Bike className="h-3 w-3" />
                      Lacak
                    </motion.button>
                  )}
                </div>
              </section>

              {/* Category Row: 4 Rounded-Square Frosted Buttons */}
              <section
                aria-label="Kategori makanan Indonesia"
                className="mt-5 flex items-center justify-between gap-3"
              >
                {CATEGORIES.map((cat) => (
                  <CategoryPill
                    key={cat.id}
                    id={cat.id}
                    label={cat.label}
                    active={activeCategory === cat.id}
                    layoutGroupId={`category-pill-${layoutNamespace}`}
                    onSelect={onSelectCategory}
                  />
                ))}
              </section>

              {/* 2-Column Product Grid + Featured Horizontal Card */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCategory}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                  className="mt-5 space-y-5 overflow-visible"
                >
                  <div className="grid grid-cols-2 gap-4 overflow-visible">
                    {gridDishes.map((dish) => (
                      <FoodCardVertical
                        key={dish.id}
                        dish={dish}
                        isFavorite={Boolean(favorites[dish.id])}
                        onToggleFavorite={onToggleFavorite}
                        onSelect={onSelectDish}
                        enableLayoutMorph={enableLayoutMorph}
                      />
                    ))}
                  </div>

                  {featuredDish && (
                    <div className="pt-1 overflow-visible">
                      <FoodCardHorizontal
                        dish={featuredDish}
                        onSelect={onSelectDish}
                        enableLayoutMorph={enableLayoutMorph}
                      />
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}

          {activeTab === 'wallet' && (
            <WalletView
              key="tab-wallet"
              balance={user.walletBalance}
              onTopUp={onTopUp}
              vouchers={vouchers}
              activeVoucher={activeVoucher}
              onSelectVoucher={onSelectVoucher}
              orders={orders}
            />
          )}

          {activeTab === 'chat' && (
            <ChatView
              key="tab-chat"
              messages={chatMessages}
              sending={chatSending}
              onSendMessage={onSendChat}
              onAddRecommendedToCart={onAddRecommendedToCart}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              key="tab-profile"
              user={user}
              storageMode={storageMode}
              favorites={favorites}
              orders={orders}
              loyaltyStamps={loyaltyStamps}
              onChangeDefaultSpice={onChangeDefaultSpice}
              onSelectDish={onSelectDish}
              onOpenAuth={onOpenAuth}
              onOpenOrderTracking={onOpenOrderTracking}
              onClaimLoyaltyVoucher={onClaimLoyaltyVoucher}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Floating Bottom Black Pill Dock */}
      <div className="mt-6">
        <FloatingBottomNav
          activeTab={activeTab}
          onChange={onChangeTab}
          layoutGroupId={`bottom-nav-${layoutNamespace}`}
        />
      </div>
    </div>
  );
}
