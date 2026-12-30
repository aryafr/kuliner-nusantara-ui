import { useEffect } from 'react';
import { motion, useAnimationControls } from 'framer-motion';
import { ShoppingBag } from 'lucide-react';

export interface FloatingCartBadgeProps {
  count: number;
  onClick: () => void;
  pulseKey?: number;
}

/**
 * Refined in-frame circular Deep Pandan cart button tucked neatly
 * inside the top header with a Terracotta live item count badge.
 */
export function FloatingCartBadge({
  count,
  onClick,
  pulseKey = 0,
}: FloatingCartBadgeProps) {
  const controls = useAnimationControls();

  useEffect(() => {
    if (pulseKey > 0) {
      controls.start({
        scale: [1, 1.18, 0.94, 1.04, 1],
        rotate: [0, -6, 5, 0],
        transition: { duration: 0.45, ease: 'easeOut' },
      });
    }
  }, [pulseKey, controls]);

  return (
    <motion.button
      type="button"
      onClick={onClick}
      animate={controls}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.92 }}
      aria-label={`Buka keranjang (${count} item)`}
      className="relative flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#182820] text-white shadow-[0_8px_18px_-4px_rgba(24,40,32,0.45)] ring-2 ring-white/60 transition-shadow hover:shadow-[0_10px_22px_-4px_rgba(24,40,32,0.6)]"
    >
      <ShoppingBag className="h-[16px] w-[16px] stroke-[1.85]" />

      {count > 0 && (
        <motion.span
          key={count}
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 420, damping: 18 }}
          className="absolute -top-1 -right-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#C86D3B] px-1 text-[9.5px] font-bold text-white shadow-sm ring-2 ring-white"
        >
          {count}
        </motion.span>
      )}
    </motion.button>
  );
}
