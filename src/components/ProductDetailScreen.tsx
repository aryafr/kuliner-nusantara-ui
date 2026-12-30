import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronLeft,
  Clock,
  Flame,
  Heart,
  Info,
  Minus,
  MoreVertical,
  Plus,
  Share2,
  Sparkles,
} from 'lucide-react';
import { ADDONS, DRINK_ADDONS, SNACK_ADDONS, formatRupiah } from '../data/menu';
import type { AddonItem, DishItem, SpiceLevel } from '../types/food';
import { AddToCartPill } from './AddToCartPill';
import { FlavorProfileBars, NusantaraOriginBadge } from './FlavorIdentity';
import { HeroBowlDepth } from './HeroBowlDepth';

export interface ProductDetailScreenProps {
  dish: DishItem;
  isFavorite: boolean;
  defaultSpice: SpiceLevel;
  onToggleFavorite: (id: string) => void;
  onBack: () => void;
  onAddToCart: (
    dish: DishItem,
    quantity: number,
    spiceLevel: SpiceLevel,
    addons: AddonItem[]
  ) => void;
  onShareDish?: (dish: DishItem) => void;
  justAdded?: boolean;
  enableLayoutMorph?: boolean;
}

const SPICE_LEVELS: { id: SpiceLevel; label: string }[] = [
  { id: 'original', label: 'Original' },
  { id: 'sedang', label: 'Sedang' },
  { id: 'pedas', label: 'Pedas' },
];

const SWEET_LEVELS: { id: SpiceLevel; label: string }[] = [
  { id: 'original', label: 'Less Sugar' },
  { id: 'sedang', label: 'Normal' },
  { id: 'pedas', label: 'Ekstra Aren' },
];

export function ProductDetailScreen({
  dish,
  isFavorite,
  defaultSpice,
  onToggleFavorite,
  onBack,
  onAddToCart,
  onShareDish,
  justAdded = false,
  enableLayoutMorph = true,
}: ProductDetailScreenProps) {
  const [quantity, setQuantity] = useState(1);
  const [spiceLevel, setSpiceLevel] = useState<SpiceLevel>(defaultSpice);
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [addonsExpanded, setAddonsExpanded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showNutrition, setShowNutrition] = useState(false);

  useEffect(() => {
    setQuantity(1);
    setSpiceLevel(defaultSpice);
    setSelectedAddonIds([]);
    setAddonsExpanded(false);
    setMenuOpen(false);
    setShowNutrition(false);
  }, [dish.id, defaultSpice]);

  function toggleAddon(id: string) {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  const isSnackItem = dish.category === 'jajanan';
  const isDrinkItem = dish.category === 'minuman';
  const isSweetItem = isSnackItem || isDrinkItem;
  const activeAddonsCatalog = isSnackItem
    ? SNACK_ADDONS
    : isDrinkItem
      ? DRINK_ADDONS
      : ADDONS;
  const activeFlavorLevels = isSweetItem ? SWEET_LEVELS : SPICE_LEVELS;

  const selectedAddons = activeAddonsCatalog.filter((a) =>
    selectedAddonIds.includes(a.id)
  );
  const addonsUnitPrice = selectedAddons.reduce((sum, a) => sum + a.price, 0);
  const totalPrice = (dish.price + addonsUnitPrice) * quantity;

  return (
    <div className="phone-glass-detail relative flex h-full min-h-0 w-full max-w-[390px] flex-col justify-between overflow-visible rounded-[32px] px-5 pt-4.5 pb-4 lg:h-auto lg:min-h-[784px] lg:w-[360px] lg:max-w-[360px] lg:rounded-[38px] lg:px-6 lg:pt-7 lg:pb-5.5">
      {/* Subtle Batik Kawung heritage corner pattern */}
      <div
        aria-hidden="true"
        className="kawung-pattern pointer-events-none absolute inset-0 rounded-[32px] opacity-80 lg:rounded-[38px]"
        style={{
          maskImage: 'radial-gradient(circle at 18% 82%, black 0%, transparent 56%)',
          WebkitMaskImage: 'radial-gradient(circle at 18% 82%, black 0%, transparent 56%)',
        }}
      />

      {/* Header: Back Chevron + Signature Archipelago Origin Badge + 3-dots */}
      <header className="relative z-40 flex items-center justify-between gap-2">
        <motion.button
          type="button"
          onClick={onBack}
          whileTap={{ scale: 0.88 }}
          aria-label="Kembali ke menu"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/65 bg-white/48 text-[#182820] backdrop-blur-md transition-colors hover:bg-white/80"
        >
          <ChevronLeft className="h-[20px] w-[20px]" strokeWidth={1.9} />
        </motion.button>

        <NusantaraOriginBadge regionKey={dish.regionKey} region={dish.region} />

        <div className="relative">
          <motion.button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            whileTap={{ scale: 0.88 }}
            aria-label="Opsi menu"
            aria-expanded={menuOpen}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/65 bg-white/48 text-[#182820] backdrop-blur-md transition-colors hover:bg-white/80"
          >
            <MoreVertical className="h-[18px] w-[18px]" strokeWidth={1.9} />
          </motion.button>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: -6 }}
                transition={{ duration: 0.16 }}
                className="absolute top-10 right-0 z-50 w-48 rounded-[20px] border border-white/70 bg-[#FAF6F1]/95 p-1.5 shadow-xl backdrop-blur-xl"
              >
                <button
                  type="button"
                  onClick={() => {
                    setShowNutrition((v) => !v);
                    setMenuOpen(false);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-[14px] px-3 py-2 text-left text-[11.5px] font-semibold text-[#182820] hover:bg-black/5"
                >
                  <Info className="h-3.5 w-3.5" />
                  {showNutrition ? 'Sembunyikan Info Gizi' : 'Info Gizi & Halal'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onShareDish?.(dish);
                    setMenuOpen(false);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-[14px] px-3 py-2 text-left text-[11.5px] font-semibold text-[#182820] hover:bg-black/5"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Bagikan Menu
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onToggleFavorite(dish.id);
                    setMenuOpen(false);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-[14px] px-3 py-2 text-left text-[11.5px] font-semibold text-[#182820] hover:bg-black/5"
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${
                      isFavorite ? 'fill-[#C86D3B] text-[#C86D3B]' : ''
                    }`}
                  />
                  {isFavorite ? 'Hapus Favorit' : 'Simpan Favorit'}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Pure 2.5D Hero Bowl with Antigravity Parallax Leaves */}
      <HeroBowlDepth dish={dish} enableLayoutMorph={enableLayoutMorph} />

      {/* Product Editorial Title, Description, Flavor DNA Bars & Customizers */}
      <motion.section
        key={dish.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 24, delay: 0.04 }}
        className="relative z-20"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-editorial text-[22px] leading-tight font-bold tracking-[-0.02em] text-[#161E1A] lg:text-[23px]">
            {dish.name}
          </h2>

          <div className="flex items-center gap-1 rounded-full border border-white/65 bg-white/50 px-2.5 py-0.5 text-[10.5px] font-bold text-[#182820]">
            <Clock className="h-3 w-3 text-[#C86D3B]" strokeWidth={2} />
            <span>{dish.prepTime}</span>
          </div>
        </div>

        <AnimatePresence>
          {showNutrition && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                <span className="rounded-full border border-white/65 bg-white/55 px-2.5 py-0.5 text-[10px] font-semibold text-[#182820]">
                  {dish.calories}
                </span>
                <span className="rounded-full bg-[#182820]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#182820]">
                  100% Halal &amp; Segar
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="mt-1.5 line-clamp-2 text-[11px] leading-[1.52] font-medium text-[#524E48] lg:line-clamp-3 lg:text-[11.2px]">
          {dish.description}
        </p>

        {/* Original Signature Feature: Animated Flavor DNA Bars */}
        <FlavorProfileBars dish={dish} />

        {/* Compact Spice / Sweetness Level + Quantity Stepper */}
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div
            role="radiogroup"
            aria-label={isSweetItem ? 'Pilih tingkat manis' : 'Pilih level pedas'}
            className="flex items-center gap-1 rounded-full border border-white/65 bg-white/46 p-0.5 backdrop-blur-md"
          >
            {!isSweetItem && <Flame className="ml-1.5 h-3 w-3 text-[#C86D3B]" />}
            {activeFlavorLevels.map((lvl) => {
              const active = spiceLevel === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setSpiceLevel(lvl.id)}
                  className={`cursor-pointer rounded-full px-2 py-1 text-[10px] font-semibold transition-colors ${
                    active
                      ? 'bg-[#182820] text-white shadow-xs'
                      : 'text-[#4B4744] hover:text-[#182820]'
                  }`}
                >
                  {lvl.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 rounded-full border border-white/65 bg-white/50 px-1.5 py-0.5 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Kurangi porsi"
              className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-[#182820] hover:bg-black/8"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="min-w-[16px] text-center text-[11.5px] font-bold text-[#182820]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(9, q + 1))}
              aria-label="Tambah porsi"
              className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-[#182820] text-white"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Expandable Add-On Selector */}
        <div className="mt-2">
          <button
            type="button"
            onClick={() => setAddonsExpanded((v) => !v)}
            className="flex w-full cursor-pointer items-center justify-between rounded-[14px] border border-white/65 bg-white/46 px-3 py-1.5 text-[10.5px] font-semibold text-[#182820] transition-colors hover:bg-white/75"
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-3 w-3 text-[#C86D3B]" />
              {isSnackItem
                ? 'Topping Kue & Gula'
                : isDrinkItem
                  ? 'Topping Minuman & Es'
                  : 'Sambal & Topping Ekstra'}
              {selectedAddons.length > 0 && (
                <span className="rounded-full bg-[#C86D3B] px-1.5 py-0.2 text-[9.5px] text-white">
                  +{selectedAddons.length}
                </span>
              )}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${
                addonsExpanded ? 'rotate-180' : ''
              }`}
            />
          </button>

          <AnimatePresence>
            {addonsExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  {activeAddonsCatalog.map((addon) => {
                    const active = selectedAddonIds.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon.id)}
                        className={`flex cursor-pointer items-center justify-between rounded-[12px] border px-2.5 py-1.5 text-left text-[10px] transition-all ${
                          active
                            ? 'border-[#182820] bg-[#182820] text-white'
                            : 'border-white/65 bg-white/55 text-[#222222] hover:bg-white/85'
                        }`}
                      >
                        <span className="truncate font-semibold">{addon.name}</span>
                        <span className="ml-1 shrink-0 opacity-80">
                          +{addon.price / 1000}rb
                        </span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.section>

      {/* In-Frame Ergonomic Footer Action Bar: Heart + Full-Width Deep Pandan CTA */}
      <footer className="relative z-30 mt-3 flex shrink-0 items-center gap-2.5 lg:mt-4">
        <motion.button
          type="button"
          aria-label={isFavorite ? 'Hapus dari favorit' : 'Simpan ke favorit'}
          onClick={() => onToggleFavorite(dish.id)}
          animate={isFavorite ? { scale: [1, 1.35, 1] } : { scale: 1 }}
          transition={{ duration: 0.32, ease: 'easeOut' }}
          whileTap={{ scale: 0.86 }}
          className="flex h-[48px] w-[48px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/70 bg-white/55 shadow-[0_8px_20px_-8px_rgba(24,40,32,0.14)] backdrop-blur-md transition-colors hover:bg-white/85 lg:h-[50px] lg:w-[50px]"
        >
          <Heart
            className={`h-[18px] w-[18px] transition-colors duration-200 ${
              isFavorite
                ? 'fill-[#C86D3B] text-[#C86D3B]'
                : 'fill-transparent text-[#182820]'
            }`}
            strokeWidth={1.85}
          />
        </motion.button>

        <AddToCartPill
          onAdd={() => onAddToCart(dish, quantity, spiceLevel, selectedAddons)}
          priceLabel={formatRupiah(totalPrice)}
          justAdded={justAdded}
        />
      </footer>
    </div>
  );
}
