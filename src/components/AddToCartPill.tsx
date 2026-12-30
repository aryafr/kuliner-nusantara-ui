import { motion } from 'framer-motion';
import { Check, Plus } from 'lucide-react';

export interface AddToCartPillProps {
  onAdd: () => void;
  justAdded?: boolean;
}

/**
 * Split-style asymmetrical obsidian CTA button protruding slightly past the
 * right edge of the Product Detail card, combining a matte black label pill
 * and a high-contrast white circular `+` icon button.
 */
export function AddToCartPill({ onAdd, justAdded = false }: AddToCartPillProps) {
  return (
    <motion.button
      type="button"
      onClick={onAdd}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 320, damping: 20 }}
      className="group relative -mr-[14px] flex h-[50px] cursor-pointer items-center gap-3 bg-[#0D0D0D] pr-2.5 pl-4.5 text-white shadow-[0_18px_32px_-8px_rgba(13,13,13,0.45)] lg:-mr-[38px] lg:h-[54px] lg:pl-5"
      style={{
        borderRadius: '20px 30px 30px 4px',
      }}
    >
      <span className="text-[12px] font-semibold tracking-[0.01em] whitespace-nowrap">
        {justAdded ? 'Ditambah!' : 'Tambah'}
      </span>

      <motion.span
        animate={justAdded ? { rotate: 360, scale: [1, 1.15, 1] } : { rotate: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 280, damping: 18 }}
        className="flex h-[32px] w-[32px] items-center justify-center rounded-full bg-white text-[#0D0D0D] shadow-sm transition-transform group-hover:scale-105"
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
