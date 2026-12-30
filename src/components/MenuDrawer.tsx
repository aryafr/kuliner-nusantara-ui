import { AnimatePresence, motion } from 'framer-motion';
import { Flame, Search, Sparkles, X } from 'lucide-react';
import { CATEGORIES, DISHES, formatRupiah } from '../data/menu';
import type { CategoryId, DishItem } from '../types/food';

export interface MenuDrawerProps {
  open: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  spicyOnly: boolean;
  onToggleSpicyOnly: () => void;
  activeCategory: CategoryId;
  onSelectCategory: (id: CategoryId) => void;
  onSelectDish: (dish: DishItem) => void;
  onClose: () => void;
}

export function MenuDrawer({
  open,
  searchQuery,
  onSearchChange,
  spicyOnly,
  onToggleSpicyOnly,
  activeCategory,
  onSelectCategory,
  onSelectDish,
  onClose,
}: MenuDrawerProps) {
  const matched = DISHES.filter((d) => {
    const matchesText =
      !searchQuery.trim() ||
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.region.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSpicy = !spicyOnly || Boolean(d.isSpicy);
    return matchesText && matchesSpicy;
  });

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/25 backdrop-blur-[4px]"
          />

          <motion.aside
            initial={{ opacity: 0, x: -40, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -40, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            aria-label="Jelajah Menu Nusantara"
            className="fixed top-6 bottom-6 left-6 z-50 flex w-[calc(100vw-3rem)] max-w-[360px] flex-col rounded-[32px] border border-white/60 bg-[#FAF6F1]/90 p-6 shadow-2xl backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[17px] font-bold text-[#111111]">
                  Jelajah Rasa Nusantara
                </h2>
                <p className="text-[11px] font-medium text-[#7A7571]">
                  100% Halal • Dimasak segar tiap pesanan
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup menu"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/60 bg-white/70 text-[#111111] hover:bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Search Input */}
            <div className="mt-4 flex items-center gap-2 rounded-full border border-white/70 bg-white/75 px-3.5 py-2.5">
              <Search className="h-4 w-4 text-[#7A7571]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari Nasi Goreng, Rendang, Sate..."
                className="w-full bg-transparent text-[12.5px] text-[#111111] placeholder-[#7A7571] focus:outline-none"
              />
            </div>

            {/* Filter Chips */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onToggleSpicyOnly}
                className={`flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                  spicyOnly
                    ? 'bg-[#0D0D0D] text-white'
                    : 'border border-white/70 bg-white/60 text-[#333333]'
                }`}
              >
                <Flame className="h-3 w-3 text-[#E5484D]" />
                Khusus Pedas
              </button>

              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    onSelectCategory(c.id);
                    onClose();
                  }}
                  className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                    activeCategory === c.id
                      ? 'bg-[#0D0D0D] text-white'
                      : 'border border-white/70 bg-white/60 text-[#333333] hover:bg-white'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {/* Results List */}
            <div className="mt-4 flex-1 space-y-2.5 overflow-y-auto pr-1">
              {matched.map((dish) => (
                <button
                  key={dish.id}
                  type="button"
                  onClick={() => {
                    onSelectDish(dish);
                    onClose();
                  }}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-[20px] border border-white/65 bg-white/60 p-2.5 text-left transition-all hover:bg-white/90"
                >
                  <img
                    src={dish.image}
                    alt={dish.name}
                    className="h-12 w-12 object-contain drop-shadow-sm"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-[13px] font-bold text-[#111111]">
                        {dish.name}
                      </span>
                      {dish.isSpicy && (
                        <Sparkles className="h-3 w-3 shrink-0 text-[#E5484D]" />
                      )}
                    </div>
                    <p className="truncate text-[10.5px] text-[#7A7571]">
                      {dish.region} • {dish.prepTime}
                    </p>
                  </div>
                  <span className="text-[12px] font-bold text-[#111111]">
                    {formatRupiah(dish.price)}
                  </span>
                </button>
              ))}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
