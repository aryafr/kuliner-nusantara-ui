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
    <div className="phone-glass-detail relative flex h-full min-h-0 w-full max-w-[390px] flex-col justify-between overflow-visible rounded-[32px] px-5 pt-4 pb-4 lg:h-auto lg:min-h-[748px] lg:w-[356px] lg:max-w-[356px] lg:rounded-[38px] lg:px-6 lg:pt-7 lg:pb-6">
      {/* Header: Back Chevron & Interactive Vertical 3-dots Menu */}
      <header className="relative z-40 flex items-center justify-between">
        <motion.button
          type="button"
          onClick={onBack}
          whileTap={{ scale: 0.88 }}
          aria-label="Kembali ke menu"
          className="-ml-1.5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#151515] transition-colors hover:bg-white/40"
        >
          <ChevronLeft className="h-[22px] w-[22px]" strokeWidth={1.8} />
        </motion.button>

        <div className="relative">
          <motion.button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            whileTap={{ scale: 0.88 }}
            aria-label="Opsi menu"
            aria-expanded={menuOpen}
            className="-mr-1.5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#151515] transition-colors hover:bg-white/40"
          >
            <MoreVertical className="h-[19px] w-[19px]" strokeWidth={1.8} />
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
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-[14px] px-3 py-2 text-left text-[11.5px] font-semibold text-[#1A1A1A] hover:bg-black/5"
                >
                  <Info className="h-3.5 w-3.5" />
                  {showNutrition ? 'Sembunyikan Info Gizi' : 'Info Gizi & Daerah'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onShareDish?.(dish);
                    setMenuOpen(false);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-[14px] px-3 py-2 text-left text-[11.5px] font-semibold text-[#1A1A1A] hover:bg-black/5"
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
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-[14px] px-3 py-2 text-left text-[11.5px] font-semibold text-[#1A1A1A] hover:bg-black/5"
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${
                      isFavorite ? 'fill-[#E5484D] text-[#E5484D]' : ''
                    }`}
                  />
                  {isFavorite ? 'Hapus Favorit' : 'Simpan Favorit'}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Oversized Hero Bowl with 2.5D Depth + Toggleable 3D Viewer */}
      <HeroBowlDepth dish={dish} enableLayoutMorph={enableLayoutMorph} />

      {/* Product Title, Prep Time, Description, Spice Level & Phase 2 Add-On Sambal/Topping */}
      <motion.section
        key={dish.id}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 24, delay: 0.05 }}
        className="relative z-20 mt-1"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[21px] font-bold tracking-[-0.025em] text-[#111111]">
            {dish.name}
          </h2>

          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#222222]">
            <Clock className="h-[13.5px] w-[13.5px]" strokeWidth={1.9} />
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
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="rounded-full border border-white/65 bg-white/55 px-2.5 py-0.5 text-[10px] font-semibold text-[#222222]">
                  Asal: {dish.region}
                </span>
                <span className="rounded-full border border-white/65 bg-white/55 px-2.5 py-0.5 text-[10px] font-semibold text-[#222222]">
                  {dish.calories}
                </span>
                <span className="rounded-full bg-[#0D0D0D]/8 px-2.5 py-0.5 text-[10px] font-semibold text-[#222222]">
                  100% Halal
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="mt-1.5 line-clamp-3 text-[11px] leading-[1.52] font-medium text-[#4F4B47] lg:mt-2 lg:line-clamp-none lg:text-[11.2px] lg:leading-[1.56]">
          {dish.description}
        </p>

        {/* Compact Spice / Sweetness Level + Quantity Stepper */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <div
            role="radiogroup"
            aria-label={isSweetItem ? 'Pilih tingkat manis' : 'Pilih level pedas'}
            className="flex items-center gap-1 rounded-full border border-white/60 bg-white/42 p-0.5 backdrop-blur-md"
          >
            {!isSweetItem && <Flame className="ml-1.5 h-3 w-3 text-[#E5484D]" />}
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
                      ? 'bg-[#0D0D0D] text-white shadow-xs'
                      : 'text-[#4B4744] hover:text-black'
                  }`}
                >
                  {lvl.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 rounded-full border border-white/60 bg-white/45 px-1.5 py-0.5 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Kurangi porsi"
              className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-[#111111] hover:bg-black/8"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="min-w-[16px] text-center text-[11.5px] font-bold text-[#111111]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(9, q + 1))}
              aria-label="Tambah porsi"
              className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-[#0D0D0D] text-white"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Phase 2: Expandable Add-On Sambal & Topping Selector */}
        <div className="mt-2.5">
          <button
            type="button"
            onClick={() => setAddonsExpanded((v) => !v)}
            className="flex w-full cursor-pointer items-center justify-between rounded-[14px] border border-white/60 bg-white/42 px-3 py-1.5 text-[10.5px] font-semibold text-[#1A1A1A] transition-colors hover:bg-white/65"
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-3 w-3 text-[#C48236]" />
              {isSnackItem
                ? 'Topping Kue & Gula'
                : isDrinkItem
                  ? 'Topping Minuman & Es'
                  : 'Sambal & Topping Ekstra'}
              {selectedAddons.length > 0 && (
                <span className="rounded-full bg-[#0D0D0D] px-1.5 py-0.2 text-[9.5px] text-white">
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
                            ? 'border-[#0D0D0D] bg-[#0D0D0D] text-white'
                            : 'border-white/65 bg-white/52 text-[#222222] hover:bg-white/80'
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

      {/* Footer Bar: Total Harga, Frosted Heart Toggle & Protruding Black Add to Cart Pill */}
      <footer className="relative z-30 mt-3 flex shrink-0 items-end justify-between gap-2 lg:mt-4">
        <div className="flex flex-col">
          <span className="text-[10.5px] font-medium text-[#4B4744]">
            Total Harga
          </span>
          <span className="mt-0.5 text-[16.5px] font-bold tracking-[-0.015em] text-[#111111]">
            {formatRupiah(totalPrice)}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <motion.button
            type="button"
            aria-label={isFavorite ? 'Hapus dari favorit' : 'Simpan ke favorit'}
            onClick={() => onToggleFavorite(dish.id)}
            animate={isFavorite ? { scale: [1, 1.35, 1] } : { scale: 1 }}
            transition={{ duration: 0.32, ease: 'easeOut' }}
            whileTap={{ scale: 0.86 }}
            className="flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-full border border-white/60 bg-white/40 shadow-[0_8px_20px_-8px_rgba(0,0,0,0.12)] backdrop-blur-md transition-colors hover:bg-white/70"
          >
            <Heart
              className={`h-[18px] w-[18px] transition-colors duration-200 ${
                isFavorite
                  ? 'fill-[#E5484D] text-[#E5484D]'
                  : 'fill-transparent text-[#181818]'
              }`}
              strokeWidth={1.85}
            />
          </motion.button>

          <AddToCartPill
            onAdd={() => onAddToCart(dish, quantity, spiceLevel, selectedAddons)}
            justAdded={justAdded}
          />
        </div>
      </footer>
    </div>
  );
}
