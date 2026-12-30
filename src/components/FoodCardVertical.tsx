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
 * Editorial 2-Column Dish Card with Fraunces Serif dish title,
 * overflowing circular plate, and Terracotta heart micro-interaction.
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
      className="group relative mt-[30px] flex cursor-pointer flex-col justify-between px-3 pt-[58px] pb-2.5 lg:mt-[38px] lg:px-3.5 lg:pt-[70px] lg:pb-3.5"
    >
      {/* Overflowing circular top-down plate */}
      <div className="pointer-events-none absolute -top-[34px] left-1/2 z-10 h-[92px] w-[92px] -translate-x-1/2 lg:-top-[44px] lg:h-[110px] lg:w-[110px]">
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
        <h3 className="font-editorial truncate text-[14.5px] font-bold tracking-[-0.015em] text-[#161E1A] lg:text-[15.5px]">
          {dish.name}
        </h3>
        <p className="mt-0.5 truncate text-[10px] font-medium text-[#6C6760] lg:text-[10.5px]">
          {dish.subtitle}
        </p>
      </div>

      {/* Price + Heart micro-interaction */}
      <div className="mt-2 flex items-center justify-between lg:mt-2.5">
        <span className="text-[12px] font-extrabold tracking-[-0.01em] text-[#182820]">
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
