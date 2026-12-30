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
 * Editorial 2-Column Dish Card with generous plate clearance,
 * crisp Fraunces serif title (zero ellipsis), and Terracotta heart toggle.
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
      className="group relative mt-[36px] flex cursor-pointer flex-col justify-between px-3 pt-[58px] pb-3 lg:mt-[46px] lg:px-3.5 lg:pt-[68px] lg:pb-3.5"
    >
      {/* Overflowing circular top-down plate with clean clearance above card */}
      <div className="pointer-events-none absolute -top-[34px] left-1/2 z-10 h-[86px] w-[86px] -translate-x-1/2 lg:-top-[42px] lg:h-[104px] lg:w-[104px]">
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

      {/* Editorial text hierarchy */}
      <div className="mt-1">
        <h3 className="font-editorial truncate text-[13.5px] font-bold tracking-[-0.015em] text-[#161E1A] lg:text-[14.2px]">
          {dish.name}
        </h3>
        <p className="mt-0.5 truncate text-[10px] font-medium text-[#6C6760]">
          {dish.subtitle}
        </p>
      </div>

      {/* Price + Heart micro-interaction */}
      <div className="mt-2.5 flex items-center justify-between lg:mt-3">
        <span className="text-[11.5px] font-extrabold tracking-[-0.01em] text-[#182820] lg:text-[12px]">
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
          className="flex h-[26px] w-[26px] cursor-pointer items-center justify-center rounded-full border border-white/65 bg-white/60 shadow-xs transition-colors hover:bg-white/90"
        >
          <Heart
            className={`h-[13px] w-[13px] transition-colors duration-200 ${
              isFavorite
                ? 'fill-[#C86D3B] text-[#C86D3B]'
                : 'fill-transparent text-[#2C3630]'
            }`}
            strokeWidth={1.85}
          />
        </motion.button>
      </div>
    </GlassCard>
  );
}
