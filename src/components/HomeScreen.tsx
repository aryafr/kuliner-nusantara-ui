import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bike, ChevronDown, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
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

const ITEMS_PER_PAGE = 3;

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
  const [pageIndex, setPageIndex] = useState(0);
  const [pageDirection, setPageDirection] = useState<1 | -1>(1);

  useEffect(() => {
    setPageIndex(0);
    setPageDirection(1);
  }, [activeCategory]);

  // Silently prefetch next page + first page of other categories during idle time
  useEffect(() => {
    const catDishes = DISHES.filter((d) => d.category === activeCategory);
    const nextStart = (pageIndex + 1) * ITEMS_PER_PAGE;
    const nextPageImages = catDishes
      .slice(nextStart, nextStart + ITEMS_PER_PAGE)
      .map((d) => d.image);

    const siblingFirstPage = CATEGORIES.filter((c) => c.id !== activeCategory)
      .flatMap((c) =>
        DISHES.filter((d) => d.category === c.id)
          .slice(0, ITEMS_PER_PAGE)
          .map((d) => d.image)
      );

    const toPrefetch = [...new Set([...nextPageImages, ...siblingFirstPage])];
    const timer = window.setTimeout(() => {
      for (const src of toPrefetch) {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
      }
    }, 350);

    return () => window.clearTimeout(timer);
  }, [activeCategory, pageIndex]);

  const categoryDishes = DISHES.filter((d) => d.category === activeCategory);
  const totalPages = Math.max(1, Math.ceil(categoryDishes.length / ITEMS_PER_PAGE));
  const safePage = Math.min(pageIndex, totalPages - 1);

  const pageSlice = categoryDishes.slice(
    safePage * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE + ITEMS_PER_PAGE
  );

  // ORIGINAL INVERTED HIERARCHY:
  // Spotlight Chef's Pick Horizontal Card ON TOP (item 0),
  // followed by 2-Column Editorial Vertical Cards BELOW (items 1 & 2).
  const spotlightDish = pageSlice.length === 3 || pageSlice.length === 1 ? pageSlice[0] : null;
  const gridDishes =
    pageSlice.length === 3
      ? pageSlice.slice(1, 3)
      : pageSlice.length === 2
        ? pageSlice.slice(0, 2)
        : [];

  function goToPage(next: number) {
    const clamped = Math.max(0, Math.min(totalPages - 1, next));
    if (clamped === safePage) return;
    setPageDirection(clamped > safePage ? 1 : -1);
    setPageIndex(clamped);
  }

  const liveOrder = orders.find((o) => o.status !== 'Tiba') ?? null;

  return (
    <div className="phone-glass-home relative flex h-full min-h-0 w-full max-w-[390px] flex-col justify-between overflow-visible rounded-[32px] px-5 pt-4.5 pb-4 lg:h-auto lg:min-h-[784px] lg:w-[360px] lg:max-w-[360px] lg:rounded-[38px] lg:px-6 lg:pt-7 lg:pb-5.5">
      {/* Break-out Floating Cart Badge protruding top-right */}
      <FloatingCartBadge
        count={cartCount}
        onClick={onOpenCart}
        pulseKey={cartPulseKey}
      />

      {/* Subtle Batik Kawung geometric heritage corner pattern */}
      <div
        aria-hidden="true"
        className="kawung-pattern pointer-events-none absolute inset-0 rounded-[32px] opacity-80 lg:rounded-[38px]"
        style={{
          maskImage: 'radial-gradient(circle at 85% 12%, black 0%, transparent 56%)',
          WebkitMaskImage: 'radial-gradient(circle at 85% 12%, black 0%, transparent 56%)',
        }}
      />

      <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-visible">
        {/* Clean Editorial Header: Menu | Location Pill (with right clearance for floating cart) */}
        <header className="flex items-center gap-2.5 pr-11">
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={onOpenMenuDrawer}
            aria-label="Buka jelajah menu"
            className="group flex h-9 w-9 shrink-0 cursor-pointer flex-col items-center justify-center gap-[5px] rounded-full border border-white/65 bg-white/48 backdrop-blur-md transition-colors hover:bg-white/80"
          >
            <span className="h-[1.8px] w-[16px] rounded-full bg-[#182820] transition-all group-hover:w-[18px]" />
            <span className="ml-2.5 h-[1.8px] w-[10px] self-start rounded-full bg-[#C86D3B] transition-all group-hover:w-[16px]" />
          </motion.button>

          <button
            type="button"
            onClick={onOpenAddressPicker}
            aria-label="Pilih alamat dan cabang dapur"
            className="flex min-w-0 cursor-pointer items-center gap-1 rounded-full border border-white/65 bg-white/48 px-3 py-1.5 text-[10.5px] font-semibold text-[#1E2A24] backdrop-blur-md transition-colors hover:bg-white/75"
          >
            <MapPin className="h-3 w-3 shrink-0 text-[#C86D3B]" />
            <span className="truncate">
              {selectedAddress.label} • {selectedAddress.branchName}
            </span>
            <ChevronDown className="h-3 w-3 shrink-0 opacity-60" />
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
              className="flex min-h-0 flex-1 flex-col justify-between overflow-visible"
            >
              <div>
                {/* LokaRasa Editorial Brand Title */}
                <section className="mt-2.5 lg:mt-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h1 className="font-editorial flex items-baseline gap-1 text-[23px] leading-[1.1] font-bold tracking-[-0.02em] text-[#182820] sm:text-[25px] lg:text-[26px]">
                        LokaRasa
                        <span
                          aria-hidden="true"
                          className="inline-block h-1.5 w-1.5 rounded-full bg-[#C86D3B]"
                        />
                      </h1>
                      <p className="mt-0.5 text-[11px] font-medium text-[#6C6760] lg:mt-1 lg:text-[11.5px]">
                        Rempah warisan, disajikan modern
                      </p>
                    </div>

                    {liveOrder && (
                      <motion.button
                        type="button"
                        initial={{ scale: 0.85, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        whileTap={{ scale: 0.94 }}
                        onClick={() => onOpenOrderTracking(liveOrder)}
                        className="mt-1 flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#182820] px-2.5 py-1 text-[9.5px] font-bold text-[#D1DFCE] shadow-md"
                      >
                        <Bike className="h-3 w-3 text-[#D99B52]" />
                        Lacak
                      </motion.button>
                    )}
                  </div>
                </section>

                {/* Horizontal Segmented Category Capsule Rail */}
                <section
                  aria-label="Kategori makanan Indonesia"
                  className="mt-3 flex items-center gap-1 rounded-[18px] border border-white/65 bg-white/42 p-1 backdrop-blur-md lg:mt-4"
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
              </div>

              {/* Paginated Cards — Generous spacing between Spotlight Card & 2-Column Grid */}
              <AnimatePresence mode="wait" custom={pageDirection}>
                <motion.div
                  key={`${activeCategory}-page-${safePage}`}
                  initial={{ opacity: 0, x: pageDirection * 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: pageDirection * -24 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                  className="mt-3.5 flex flex-1 flex-col justify-center space-y-4 overflow-visible lg:mt-5 lg:min-h-[378px] lg:flex-none lg:justify-start lg:space-y-6"
                >
                  {spotlightDish && (
                    <div className="overflow-visible">
                      <FoodCardHorizontal
                        dish={spotlightDish}
                        onSelect={onSelectDish}
                        enableLayoutMorph={enableLayoutMorph}
                      />
                    </div>
                  )}

                  {gridDishes.length > 0 && (
                    <div className="grid grid-cols-2 gap-3.5 overflow-visible lg:gap-4">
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
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Minimalist Frosted Pagination Controls */}
              {totalPages > 1 && (
                <div
                  aria-label="Navigasi halaman menu"
                  className="mt-1.5 flex shrink-0 items-center justify-between px-1 lg:mt-3"
                >
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.88 }}
                    disabled={safePage === 0}
                    onClick={() => goToPage(safePage - 1)}
                    aria-label="Halaman menu sebelumnya"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/65 bg-white/52 text-[#182820] backdrop-blur-md transition-all hover:bg-white/85 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.2} />
                  </motion.button>

                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: totalPages }, (_, idx) => {
                      const active = idx === safePage;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => goToPage(idx)}
                          aria-label={`Halaman ${idx + 1}`}
                          aria-current={active ? 'page' : undefined}
                          className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                            active
                              ? 'w-5 bg-[#C86D3B]'
                              : 'w-1.5 bg-[#182820]/20 hover:bg-[#182820]/45'
                          }`}
                        />
                      );
                    })}
                    <span className="ml-1.5 text-[10px] font-bold text-[#5E6660]">
                      {safePage + 1}/{totalPages}
                    </span>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.88 }}
                    disabled={safePage >= totalPages - 1}
                    onClick={() => goToPage(safePage + 1)}
                    aria-label="Halaman menu berikutnya"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/65 bg-white/52 text-[#182820] backdrop-blur-md transition-all hover:bg-white/85 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.2} />
                  </motion.button>
                </div>
              )}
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

      {/* Floating Bottom Deep Pandan Dock */}
      <div className="relative z-10 mt-2.5 shrink-0 lg:mt-4">
        <FloatingBottomNav
          activeTab={activeTab}
          onChange={onChangeTab}
          layoutGroupId={`bottom-nav-${layoutNamespace}`}
        />
      </div>
    </div>
  );
}
