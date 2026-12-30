import { useEffect, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { Columns2, Moon, Palette, Smartphone, Sun } from 'lucide-react';
import { AddressPickerModal } from './components/AddressPickerModal';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { CaseStudyDrawer } from './components/CaseStudyDrawer';
import { HomeScreen } from './components/HomeScreen';
import { MenuDrawer } from './components/MenuDrawer';
import { OrderTrackingSheet } from './components/OrderTrackingSheet';
import { ProductDetailScreen } from './components/ProductDetailScreen';
import {
  DEFAULT_ADDRESSES,
  DISHES,
  INITIAL_CHAT_MESSAGES,
  PROMO_VOUCHERS,
  formatRupiah,
} from './data/menu';
import {
  api,
  setStoredToken,
  subscribeOrderStatus,
} from './lib/api';
import type {
  AddonItem,
  BootstrapPayload,
  CartItem,
  CategoryId,
  ChatMessage,
  DeliveryAddress,
  DishItem,
  LoyaltyStamp,
  NavTabId,
  OrderRecord,
  PaymentMethod,
  PromoVoucher,
  SpiceLevel,
  UserProfile,
} from './types/food';

type ViewMode = 'showcase' | 'interactive';
type AmbientTheme = 'warm' | 'night';

const FALLBACK_USER: UserProfile = {
  id: 'user-guest-arya',
  email: 'arya@nusantara.id',
  name: 'Arya Nusantara',
  tier: 'Member Emas',
  walletBalance: 485000,
  loyaltyPoints: 120,
  defaultSpice: 'sedang',
  isAuthenticated: false,
};

export function App() {
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [viewMode, setViewMode] = useState<ViewMode>('showcase');
  const [ambientTheme, setAmbientTheme] = useState<AmbientTheme>('warm');
  const [caseStudyOpen, setCaseStudyOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<CategoryId>('nusantara');
  const [activeTab, setActiveTab] = useState<NavTabId>('home');
  const [selectedDish, setSelectedDish] = useState<DishItem>(
    () => DISHES.find((d) => d.id === 'rendang-padang') ?? DISHES[0]
  );
  const [mobileScreen, setMobileScreen] = useState<'home' | 'detail'>('home');

  // Hydrated full-stack state
  const [storageMode, setStorageMode] = useState<
    'neon-postgres' | 'local-persistent'
  >('local-persistent');
  const [user, setUser] = useState<UserProfile>(FALLBACK_USER);
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [addresses, setAddresses] = useState<DeliveryAddress[]>(DEFAULT_ADDRESSES);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loyaltyStamps, setLoyaltyStamps] = useState<LoyaltyStamp[]>([
    { regionKey: 'jawa', regionLabel: 'Jawa', unlockedAt: 'Stempel Awal' },
  ]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(
    INITIAL_CHAT_MESSAGES
  );
  const [chatSending, setChatSending] = useState(false);

  // Cart & UI Modal states
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartPulseKey, setCartPulseKey] = useState(0);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [activeVoucher, setActiveVoucher] = useState<PromoVoucher | null>(
    PROMO_VOUCHERS[0]
  );

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [spicyOnly, setSpicyOnly] = useState(false);
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const selectedAddress =
    addresses.find((a) => a.isSelected) ?? addresses[0] ?? DEFAULT_ADDRESSES[0];
  const trackingOrder =
    orders.find((o) => o.id === trackingOrderId) ?? null;

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  function applyBootstrap(data: BootstrapPayload) {
    setStorageMode(data.storageMode);
    setUser(data.user);
    setFavorites(data.favorites);
    if (data.addresses.length > 0) setAddresses(data.addresses);
    setOrders(data.orders);
    setLoyaltyStamps(data.loyaltyStamps);
    if (data.chatMessages.length > 0) setChatMessages(data.chatMessages);
  }

  // Hydrate initial state from static portfolio store + subscribe to live order status updates
  useEffect(() => {
    let active = true;
    api
      .bootstrap()
      .then((data) => {
        if (active) applyBootstrap(data);
      })
      .catch(() => {
        // Keep graceful defaults
      });

    const unsubscribe = subscribeOrderStatus((parsed) => {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === parsed.orderId
            ? { ...o, status: parsed.status, etaMinutes: parsed.etaMinutes }
            : o
        )
      );
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [user.id]);

  function showToast(msg: string) {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  }

  async function handleToggleFavorite(id: string) {
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
    try {
      const res = await api.toggleFavorite(id);
      setFavorites(res.favorites);
    } catch {
      // Optimistic state kept
    }
  }

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const effectiveViewMode: ViewMode = isDesktop ? viewMode : 'interactive';

  function handleSelectDish(dish: DishItem) {
    setSelectedDish(dish);
    if (effectiveViewMode === 'interactive') {
      setMobileScreen('detail');
    }
  }

  function handleAddToCart(
    dish: DishItem,
    quantity = 1,
    spiceLevel: SpiceLevel = user.defaultSpice,
    addons: AddonItem[] = []
  ) {
    const addonSignature = addons
      .map((a) => a.id)
      .sort()
      .join(',');

    setCart((prev) => {
      const idx = prev.findIndex((item) => {
        const sig = item.addons
          .map((a) => a.id)
          .sort()
          .join(',');
        return (
          item.dish.id === dish.id &&
          item.spiceLevel === spiceLevel &&
          sig === addonSignature
        );
      });
      if (idx >= 0) {
        return prev.map((item, i) =>
          i === idx ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prev, { dish, quantity, spiceLevel, addons }];
    });

    setCartPulseKey((k) => k + 1);
    setJustAddedId(dish.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === dish.id ? null : curr));
    }, 950);
  }

  function handleUpdateQty(itemIndex: number, delta: number) {
    setCart((prev) =>
      prev
        .map((item, idx) =>
          idx === itemIndex ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  async function handleTopUp(amount: number) {
    setUser((prev) => ({ ...prev, walletBalance: prev.walletBalance + amount }));
    try {
      const res = await api.topUpWallet(amount);
      setUser((prev) => ({ ...prev, walletBalance: res.walletBalance }));
    } catch {
      // Optimistic kept
    }
    showToast(`Top up ${formatRupiah(amount)} via QRIS berhasil!`);
  }

  async function handleSelectAddress(addressId: string) {
    setAddresses((prev) =>
      prev.map((a) => ({ ...a, isSelected: a.id === addressId }))
    );
    try {
      const res = await api.selectAddress(addressId);
      setAddresses(res.addresses);
    } catch {
      // Optimistic kept
    }
  }

  async function handleAddAddress(payload: {
    label: string;
    detail: string;
    branchName: string;
    distanceKm: number;
    deliveryFee: number;
  }) {
    try {
      const res = await api.addAddress(payload);
      setAddresses(res.addresses);
      showToast(`Alamat "${payload.label}" disimpan!`);
    } catch {
      showToast('Gagal menyimpan alamat');
    }
  }

  async function handleCheckout(payload: {
    subtotal: number;
    discount: number;
    deliveryFee: number;
    total: number;
    paymentMethod: PaymentMethod;
    scheduledSlot: string | null;
    isGroupOrder: boolean;
  }): Promise<boolean> {
    if (cart.length === 0) return false;
    try {
      const res = await api.createOrder({
        items: cart,
        subtotal: payload.subtotal,
        discount: payload.discount,
        deliveryFee: payload.deliveryFee,
        total: payload.total,
        paymentMethod: payload.paymentMethod,
        voucherCode: activeVoucher?.code,
        addressLabel: selectedAddress.label,
        branchName: selectedAddress.branchName,
        scheduledSlot: payload.scheduledSlot,
        isGroupOrder: payload.isGroupOrder,
      });

      setUser((prev) => ({
        ...prev,
        walletBalance: res.walletBalance,
        loyaltyPoints: res.loyaltyPoints,
      }));
      setLoyaltyStamps(res.loyaltyStamps);
      setOrders((prev) => [res.order, ...prev]);
      setCart([]);

      window.setTimeout(() => {
        setTrackingOrderId(res.order.id);
      }, 1450);

      return true;
    } catch {
      showToast('Gagal memproses pesanan. Cek koneksi API.');
      return false;
    }
  }

  async function handleAdvanceOrder(orderId: string) {
    try {
      const res = await api.advanceOrder(orderId);
      const updated = res.order;
      if (updated) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? updated : o))
        );
      }
    } catch {
      showToast('Gagal memperbarui status pesanan');
    }
  }

  async function handleSendChat(text: string) {
    setChatSending(true);
    try {
      const res = await api.sendAiChefMessage(text);
      setChatMessages((prev) => [...prev, res.userMsg, res.chefMsg]);
    } catch {
      showToast('AI Chef sedang sibuk, coba lagi ya');
    } finally {
      setChatSending(false);
    }
  }

  async function handleChangeDefaultSpice(lvl: SpiceLevel) {
    setUser((prev) => ({ ...prev, defaultSpice: lvl }));
    try {
      await api.updateDefaultSpice(lvl);
    } catch {
      // Optimistic kept
    }
    showToast(`Preferensi pedas diatur ke ${lvl}`);
  }

  function handleClaimLoyaltyVoucher() {
    const reward = PROMO_VOUCHERS.find((v) => v.code === 'RAJANUSANTARA30');
    if (reward) {
      setActiveVoucher(reward);
      showToast('Voucher RAJANUSANTARA30 (30% + Gratis Ongkir) aktif!');
    }
  }

  const availableVouchers = PROMO_VOUCHERS.filter(
    (v) => v.code !== 'RAJANUSANTARA30' || loyaltyStamps.length >= 2
  );

  const sharedHomeProps = {
    user,
    storageMode,
    activeCategory,
    onSelectCategory: setActiveCategory,
    activeTab,
    onChangeTab: setActiveTab,
    favorites,
    onToggleFavorite: handleToggleFavorite,
    onSelectDish: handleSelectDish,
    cartCount: totalCartCount,
    cartPulseKey,
    onOpenCart: () => setCartOpen(true),
    onOpenMenuDrawer: () => setMenuOpen(true),
    selectedAddress,
    onOpenAddressPicker: () => setAddressModalOpen(true),
    onTopUp: handleTopUp,
    vouchers: availableVouchers,
    activeVoucher,
    onSelectVoucher: (v: PromoVoucher | null) => {
      setActiveVoucher(v);
      showToast(
        v ? `Voucher ${v.code} diaktifkan!` : 'Voucher dilepas dari keranjang'
      );
    },
    orders,
    loyaltyStamps,
    chatMessages,
    chatSending,
    onSendChat: handleSendChat,
    onAddRecommendedToCart: (
      dish: DishItem,
      spice: SpiceLevel,
      addons: AddonItem[]
    ) => {
      handleAddToCart(dish, 1, spice, addons);
      showToast(`${dish.name} ditambahkan ke keranjang!`);
    },
    onChangeDefaultSpice: handleChangeDefaultSpice,
    onOpenAuth: () => setAuthModalOpen(true),
    onOpenOrderTracking: (ord: OrderRecord) => setTrackingOrderId(ord.id),
    onClaimLoyaltyVoucher: handleClaimLoyaltyVoucher,
  };

  const isNight = ambientTheme === 'night';

  return (
    <div
      className={`${
        isNight ? 'mesh-backdrop-night' : 'mesh-backdrop'
      } relative flex h-dvh w-full flex-col items-center justify-between overflow-hidden px-3.5 py-2.5 lg:h-auto lg:min-h-screen lg:justify-center lg:overflow-visible lg:px-10 lg:py-10`}
    >
      {/* Top Floating Controls: View Mode Switcher + Ambient Mesh Theme Toggle (+ Mobile Case Study Trigger) */}
      <div className="mb-2 flex w-full max-w-[390px] shrink-0 items-center justify-between gap-2 lg:mb-7 lg:w-auto lg:max-w-none lg:justify-center lg:gap-2.5">
        <div
          className={`hidden items-center gap-1 rounded-full border p-1 shadow-[0_10px_28px_-12px_rgba(30,24,18,0.25)] backdrop-blur-xl lg:flex ${
            isNight
              ? 'border-white/15 bg-white/10'
              : 'border-white/55 bg-white/38'
          }`}
        >
          <button
            type="button"
            onClick={() => setViewMode('showcase')}
            className={`relative flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
              viewMode === 'showcase'
                ? 'text-white'
                : isNight
                  ? 'text-white/75 hover:text-white'
                  : 'text-[#3A3633] hover:text-black'
            }`}
          >
            {viewMode === 'showcase' && (
              <motion.span
                layoutId="view-mode-pill"
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                className="absolute inset-0 rounded-full bg-[#182820]"
              />
            )}
            <Columns2 className="relative z-10 h-3.5 w-3.5" />
            <span className="relative z-10">Dual Showcase</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setViewMode('interactive');
              setMobileScreen('home');
            }}
            className={`relative flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
              viewMode === 'interactive'
                ? 'text-white'
                : isNight
                  ? 'text-white/75 hover:text-white'
                  : 'text-[#3A3633] hover:text-black'
            }`}
          >
            {viewMode === 'interactive' && (
              <motion.span
                layoutId="view-mode-pill"
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                className="absolute inset-0 rounded-full bg-[#182820]"
              />
            )}
            <Smartphone className="relative z-10 h-3.5 w-3.5" />
            <span className="relative z-10">Mode Interaktif</span>
          </button>
        </div>

        {/* Ambient Mesh Theme Toggle: Warm Peach <-> Sage Night */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={() =>
            setAmbientTheme((prev) => (prev === 'warm' ? 'night' : 'warm'))
          }
          aria-label={
            isNight
              ? 'Ganti tema ke Warm Rempah (Siang Hangat)'
              : 'Ganti tema ke Malam Pandan (Malam Elegan)'
          }
          className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold shadow-[0_10px_28px_-12px_rgba(24,40,32,0.22)] backdrop-blur-xl transition-colors lg:px-3.5 lg:py-2 lg:text-[11.5px] ${
            isNight
              ? 'border-white/20 bg-white/12 text-[#E8EEE4] hover:bg-white/20'
              : 'border-white/55 bg-white/48 text-[#182820] hover:bg-white/75'
          }`}
        >
          {isNight ? (
            <>
              <Moon className="h-3.5 w-3.5 text-[#D99B52]" />
              <span>Malam Pandan</span>
            </>
          ) : (
            <>
              <Sun className="h-3.5 w-3.5 text-[#C86D3B]" />
              <span>Warm Rempah</span>
            </>
          )}
        </motion.button>

        {/* Compact Mobile Case-Study Trigger (keeps bottom nav unobstructed) */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={() => setCaseStudyOpen(true)}
          aria-label="Buka Design System dan Case Study"
          className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold backdrop-blur-xl transition-colors lg:hidden ${
            isNight
              ? 'border-white/20 bg-white/12 text-white/90'
              : 'border-white/60 bg-white/48 text-[#1A1A1A]'
          }`}
        >
          <Palette className="h-3.5 w-3.5" />
          <span>Info • Arya</span>
        </motion.button>
      </div>

      {/* Main Stage */}
      <main className="relative flex min-h-0 w-full max-w-[920px] flex-1 items-center justify-center overflow-visible lg:flex-none">
        {effectiveViewMode === 'showcase' ? (
          <div className="flex w-full flex-col items-center justify-center gap-16 lg:flex-row lg:items-stretch lg:gap-[88px]">
            <HomeScreen
              {...sharedHomeProps}
              enableLayoutMorph={false}
              layoutNamespace="showcase-home"
            />

            <ProductDetailScreen
              dish={selectedDish}
              isFavorite={Boolean(favorites[selectedDish.id])}
              defaultSpice={user.defaultSpice}
              onToggleFavorite={handleToggleFavorite}
              onBack={() => {
                setViewMode('interactive');
                setMobileScreen('home');
              }}
              onAddToCart={handleAddToCart}
              onShareDish={(dish) =>
                showToast(`Tautan "${dish.name}" disalin ke clipboard!`)
              }
              justAdded={justAddedId === selectedDish.id}
              enableLayoutMorph={false}
            />
          </div>
        ) : (
          <LayoutGroup id="kuliner-nusantara-morph">
            <AnimatePresence mode="popLayout" initial={false}>
              {mobileScreen === 'home' ? (
                <motion.div
                  key="screen-home"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                  className="h-full w-full max-w-[390px] overflow-visible lg:h-auto lg:max-w-[360px]"
                >
                  <HomeScreen
                    {...sharedHomeProps}
                    enableLayoutMorph={true}
                    layoutNamespace="interactive-home"
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="screen-detail"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                  className="h-full w-full max-w-[390px] overflow-visible lg:h-auto lg:max-w-[360px]"
                >
                  <ProductDetailScreen
                    dish={selectedDish}
                    isFavorite={Boolean(favorites[selectedDish.id])}
                    defaultSpice={user.defaultSpice}
                    onToggleFavorite={handleToggleFavorite}
                    onBack={() => setMobileScreen('home')}
                    onAddToCart={handleAddToCart}
                    onShareDish={(dish) =>
                      showToast(`Tautan "${dish.name}" disalin ke clipboard!`)
                    }
                    justAdded={justAddedId === selectedDish.id}
                    enableLayoutMorph={true}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </LayoutGroup>
        )}
      </main>

      {/* Modals & Drawers (Phases 2–4) */}
      <MenuDrawer
        open={menuOpen}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        spicyOnly={spicyOnly}
        onToggleSpicyOnly={() => setSpicyOnly((s) => !s)}
        activeCategory={activeCategory}
        onSelectCategory={(id) => {
          setActiveCategory(id);
          setActiveTab('home');
        }}
        onSelectDish={handleSelectDish}
        onClose={() => setMenuOpen(false)}
      />

      <AddressPickerModal
        open={addressModalOpen}
        addresses={addresses}
        onSelect={handleSelectAddress}
        onAddAddress={handleAddAddress}
        onClose={() => setAddressModalOpen(false)}
      />

      <AuthModal
        open={authModalOpen}
        user={user}
        storageMode={storageMode}
        onRequestOtp={(email, name) => api.requestOtp(email, name)}
        onVerifyOtp={async (email, code) => {
          const res = await api.verifyOtp(email, code);
          setStoredToken(res.token);
          applyBootstrap(res.bootstrap);
          showToast(`Selamat datang, ${res.bootstrap.user.name}!`);
        }}
        onLogout={async () => {
          const res = await api.logout();
          setStoredToken(null);
          applyBootstrap(res.bootstrap);
          showToast('Anda telah keluar dari akun.');
        }}
        onClose={() => setAuthModalOpen(false)}
      />

      <OrderTrackingSheet
        order={trackingOrder}
        onClose={() => setTrackingOrderId(null)}
        onAdvanceStatus={handleAdvanceOrder}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        walletBalance={user.walletBalance}
        activeVoucher={activeVoucher}
        selectedAddress={selectedAddress}
        onOpenAddressPicker={() => setAddressModalOpen(true)}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onClearCart={() => setCart([])}
        onCheckout={handleCheckout}
      />

      {/* Subtle Floating Mini Branding Watermark / Case-Study Trigger (Desktop corner) */}
      <motion.button
        type="button"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setCaseStudyOpen(true)}
        aria-label="Buka Design System dan Case Study"
        className={`fixed right-5 bottom-5 z-30 hidden cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 text-[11px] font-semibold shadow-lg backdrop-blur-xl transition-colors lg:flex ${
          isNight
            ? 'border-white/20 bg-white/12 text-white/90 hover:bg-white/20'
            : 'border-white/65 bg-white/55 text-[#1A1A1A] hover:bg-white/85'
        }`}
      >
        <Palette className="h-3.5 w-3.5" />
        <span>Design System &amp; Info</span>
        <span
          className={`hidden text-[10px] sm:inline ${
            isNight ? 'text-[#D4DEC8]' : 'text-[#6B6B6B]'
          }`}
        >
          • Arya
        </span>
      </motion.button>

      <CaseStudyDrawer
        open={caseStudyOpen}
        onClose={() => setCaseStudyOpen(false)}
      />

      {/* Subtle Floating Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#0D0D0D]/90 px-4 py-2 text-[12px] font-medium text-white shadow-xl backdrop-blur-md"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
