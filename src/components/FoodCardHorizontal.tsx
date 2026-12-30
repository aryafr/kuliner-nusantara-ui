import { motion } from 'framer-motion';
import { GlassCard } from './GlassCard';
import { formatRupiah } from '../data/menu';
import type { DishItem } from '../types/food';

export interface FoodCardHorizontalProps {
  dish: DishItem;
  onSelect: (dish: DishItem) => void;
  enableLayoutMorph?: boolean;
}

/**
 * Featured horizontal frosted card ("Eggs Curry") where the circular bowl
 * breaks past the right edge of both the card and the phone shell.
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
      className="group relative flex min-h-[96px] cursor-pointer items-center justify-between py-3 pr-[96px] pl-4 lg:min-h-[118px] lg:py-4 lg:pr-[106px] lg:pl-4.5"
    >
      <div className="relative z-10 flex flex-col">
        <h3 className="text-[14.5px] font-bold tracking-[-0.02em] text-[#111111] lg:text-[15.5px]">
          {dish.name}
        </h3>
        <p className="mt-0.5 text-[10px] font-medium text-[#7B7570] lg:text-[10.5px]">
          {dish.subtitle}
        </p>
        <span className="mt-2 text-[12.5px] font-bold tracking-[-0.01em] text-[#111111] lg:mt-3 lg:text-[13px]">
          {formatRupiah(dish.price)}
        </span>
      </div>

      {/* Oversized circular bowl breaking out past the right card & phone bounds */}
      <div className="pointer-events-none absolute -top-[12px] -right-[14px] z-20 h-[118px] w-[118px] lg:-top-[18px] lg:-right-[38px] lg:h-[152px] lg:w-[152px]">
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
