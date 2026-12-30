import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { formatRupiah } from '../data/menu';
import type { DishItem } from '../types/food';

export interface FoodCardVerticalProps {
  dish: DishItem;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onSelect: (dish: DishItem) => void;
  enableLayoutMorph?: boolean;
}

/**
 * 2-Column vertical frosted glass product card with a top-down circular
 * food plate overflowing above the upper edge of the glass card.
 */
export function FoodCardVertical({
  dish,
  isFavorite,
  onToggleFavorite,
  onSelect,
  enableLayoutMorph = true,
}: FoodCardVerticalProps) {
  return (
    <GlassCard
      interactive
      onClick={() => onSelect(dish)}
      className="group relative mt-[30px] flex cursor-pointer flex-col justify-between px-3 pt-[58px] pb-2.5 lg:mt-[42px] lg:px-3.5 lg:pt-[76px] lg:pb-3.5"
    >
      {/* Overflowing circular top-down plate */}
      <div className="pointer-events-none absolute -top-[34px] left-1/2 z-10 h-[92px] w-[92px] -translate-x-1/2 lg:-top-[46px] lg:h-[116px] lg:w-[116px]">
        <motion.img
          layoutId={enableLayoutMorph ? `dish-image-${dish.id}` : undefined}
          src={dish.image}
          alt={dish.name}
          draggable={false}
          decoding="async"
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          className="plate-shadow h-full w-full object-contain transition-transform duration-300 ease-out group-hover:scale-105 group-hover:-rotate-3"
          style={{
            transform: `scale(${dish.cardScale ?? 1})`,
          }}
        />
      </div>

      {/* Text hierarchy */}
      <div className="mt-1">
        <h3 className="truncate text-[14.5px] font-bold tracking-[-0.02em] text-[#111111]">
          {dish.name}
        </h3>
        <p className="mt-0.5 truncate text-[10.5px] font-medium text-[#7B7570]">
          {dish.subtitle}
        </p>
      </div>

      {/* Price + Heart micro-interaction */}
      <div className="mt-2 flex items-center justify-between lg:mt-3">
        <span className="text-[12px] font-bold tracking-[-0.01em] text-[#111111]">
          {formatRupiah(dish.price)}
        </span>

        <motion.button
          type="button"
          aria-label={isFavorite ? `Hapus ${dish.name} dari favorit` : `Favoritkan ${dish.name}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(dish.id);
          }}
          animate={isFavorite ? { scale: [1, 1.35, 1] } : { scale: 1 }}
          transition={{ duration: 0.32, ease: 'easeOut' }}
          whileTap={{ scale: 0.85 }}
          className="flex h-[26px] w-[26px] cursor-pointer items-center justify-center rounded-full border border-white/60 bg-white/50 shadow-xs transition-colors hover:bg-white/80"
        >
          <Heart
            className={`h-[13px] w-[13px] transition-colors duration-200 ${
              isFavorite
                ? 'fill-[#E5484D] text-[#E5484D]'
                : 'fill-transparent text-[#242424]'
            }`}
            strokeWidth={1.85}
          />
        </motion.button>
      </div>
    </GlassCard>
  );
}
