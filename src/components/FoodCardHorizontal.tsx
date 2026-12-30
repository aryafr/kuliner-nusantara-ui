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
      className="group relative flex min-h-[118px] cursor-pointer items-center justify-between py-4 pr-[106px] pl-4.5"
    >
      <div className="relative z-10 flex flex-col">
        <h3 className="text-[15.5px] font-bold tracking-[-0.02em] text-[#111111]">
          {dish.name}
        </h3>
        <p className="mt-0.5 text-[10.5px] font-medium text-[#7B7570]">
          {dish.subtitle}
        </p>
        <span className="mt-3 text-[13px] font-bold tracking-[-0.01em] text-[#111111]">
          {formatRupiah(dish.price)}
        </span>
      </div>

      {/* Oversized circular bowl breaking out past the right card & phone bounds */}
      <div className="pointer-events-none absolute -top-[18px] -right-[38px] z-20 h-[152px] w-[152px]">
        <motion.img
          layoutId={enableLayoutMorph ? `dish-image-${dish.id}` : undefined}
          src={dish.image}
          alt={dish.name}
          draggable={false}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          className="plate-shadow h-full w-full object-contain transition-transform duration-300 ease-out group-hover:scale-105 group-hover:rotate-3"
        />
      </div>
    </GlassCard>
  );
}
