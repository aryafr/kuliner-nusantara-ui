import { motion } from 'framer-motion';
import { Check, Plus } from 'lucide-react';

export interface AddToCartPillProps {
  onAdd: () => void;
  priceLabel?: string;
  justAdded?: boolean;
}

/**
 * Floating break-out Deep Pandan CTA pill protruding playfully past the right
 * glass bezel on desktop (with Terracotta + accent) for signature spatial depth.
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
      whileHover={{ scale: 1.03, x: 2 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 320, damping: 20 }}
      className="group relative -mr-[8px] flex h-[50px] flex-1 cursor-pointer items-center justify-between gap-2.5 bg-[#182820] pr-2.5 pl-5 text-white shadow-[0_18px_32px_-8px_rgba(24,40,32,0.52)] lg:-mr-[34px] lg:h-[54px]"
      style={{
        borderRadius: '26px 30px 30px 10px',
      }}
    >
      <div className="flex flex-col items-start leading-tight">
        <span className="text-[11.5px] font-bold tracking-[0.01em] whitespace-nowrap lg:text-[12px]">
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
        className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-[#C86D3B] text-white shadow-md transition-transform group-hover:scale-105"
      >
        {justAdded ? (
          <Check className="h-[16px] w-[16px]" strokeWidth={2.6} />
        ) : (
          <Plus className="h-[16px] w-[16px]" strokeWidth={2.6} />
        )}
      </motion.span>
    </motion.button>
  );
}
