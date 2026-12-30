import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { formatRupiah } from '../data/menu';
import type { DishItem } from '../types/food';

export interface FoodCardHorizontalProps {
  dish: DishItem;
  onSelect: (dish: DishItem) => void;
  enableLayoutMorph?: boolean;
}

/**
 * Top Chef's Pick Spotlight Card (inverted from the reference's bottom-only placement)
 * with Terracotta origin badge, Fraunces editorial serif dish name, and overflowing plate.
 */
export function FoodCardHorizontal({
  dish,
  onSelect,
  enableLayoutMorph = true,
}: FoodCardHorizontalProps) {
  return (
    <GlassCard
      interactive
      onClick={() => onSelect(dish)}
      className="group relative flex min-h-[104px] cursor-pointer items-center justify-between py-3 pr-[102px] pl-4 lg:min-h-[120px] lg:py-3.5 lg:pr-[112px] lg:pl-4.5"
    >
      <div className="relative z-10 flex min-w-0 flex-col">
        <span className="inline-flex w-fit items-center gap-1 rounded-full bg-[#C86D3B]/14 px-2 py-0.5 text-[9px] font-bold tracking-wide text-[#A64F22]">
          <Sparkles className="h-2.5 w-2.5" />
          Pilihan Chef
        </span>

        <h3 className="font-editorial mt-1 truncate text-[16.5px] leading-tight font-bold tracking-[-0.015em] text-[#161E1A] lg:text-[18px]">
          {dish.name}
        </h3>
        <p className="mt-0.5 truncate text-[10px] font-medium text-[#6C6760] lg:text-[10.5px]">
          {dish.subtitle}
        </p>

        <div className="mt-2 flex items-center gap-2 lg:mt-2.5">
          <span className="text-[12.5px] font-extrabold tracking-[-0.01em] text-[#182820] lg:text-[13.5px]">
            {formatRupiah(dish.price)}
          </span>
          <span className="text-[9.5px] font-semibold text-[#8A837A]">
            • {dish.prepTime}
          </span>
        </div>
      </div>

      {/* Circular top-down dish overflowing gracefully on the right */}
      <div className="pointer-events-none absolute -top-[10px] -right-[14px] z-20 h-[120px] w-[120px] lg:-top-[14px] lg:-right-[28px] lg:h-[146px] lg:w-[146px]">
        <motion.img
          layoutId={enableLayoutMorph ? `dish-image-${dish.id}` : undefined}
          src={dish.image}
          alt={dish.name}
          draggable={false}
          decoding="async"
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          className="plate-shadow h-full w-full object-contain transition-transform duration-300 ease-out group-hover:scale-105 group-hover:rotate-3"
        />
      </div>
    </GlassCard>
  );
}
