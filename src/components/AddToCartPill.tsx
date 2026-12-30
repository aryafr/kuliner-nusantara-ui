import { motion } from 'framer-motion';
import { Check, Plus } from 'lucide-react';

export interface AddToCartPillProps {
  onAdd: () => void;
  priceLabel?: string;
  justAdded?: boolean;
}

/**
 * In-frame ergonomic Deep Pandan primary CTA button with warm Terracotta icon pill.
 */
export function AddToCartPill({
  onAdd,
  priceLabel,
  justAdded = false,
}: AddToCartPillProps) {
  return (
    <motion.button
      type="button"
      onClick={onAdd}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 320, damping: 20 }}
      className="group relative flex h-[48px] flex-1 cursor-pointer items-center justify-between gap-2 rounded-full bg-[#182820] pr-2 pl-4.5 text-white shadow-[0_14px_28px_-8px_rgba(24,40,32,0.48)] lg:h-[50px]"
    >
      <div className="flex flex-col items-start leading-tight">
        <span className="text-[11.5px] font-bold tracking-[0.01em] whitespace-nowrap">
          {justAdded ? 'Ditambahkan!' : 'Pesan Sekarang'}
        </span>
        {priceLabel && !justAdded && (
          <span className="text-[10px] font-semibold text-[#D1DFCE]">
            {priceLabel}
          </span>
        )}
      </div>

      <motion.span
        animate={justAdded ? { rotate: 360, scale: [1, 1.15, 1] } : { rotate: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 280, damping: 18 }}
        className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full bg-[#C86D3B] text-white shadow-sm transition-transform group-hover:scale-105"
      >
        {justAdded ? (
          <Check className="h-[15px] w-[15px]" strokeWidth={2.6} />
        ) : (
          <Plus className="h-[15px] w-[15px]" strokeWidth={2.6} />
        )}
      </motion.span>
    </motion.button>
  );
}
