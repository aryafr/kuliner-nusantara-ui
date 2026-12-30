import { useEffect } from 'react';
import { motion, useAnimationControls } from 'framer-motion';
import { ShoppingBag } from 'lucide-react';

export interface FloatingCartBadgeProps {
  count: number;
  onClick: () => void;
  pulseKey?: number;
}

/**
 * Sculptural floating break-out LokaRasa Cart Badge protruding gently past the
 * top-right glass bezel (Deep Pandan + Terracotta badge) for spatial 2.5D depth.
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
      whileHover={{ scale: 1.06, y: -2 }}
      whileTap={{ scale: 0.92 }}
      aria-label={`Buka keranjang (${count} item)`}
      className="absolute -top-[8px] -right-[4px] z-30 flex h-[46px] w-[44px] cursor-pointer items-center justify-center bg-[#182820] text-white shadow-[0_16px_28px_-6px_rgba(24,40,32,0.52)] ring-2 ring-white/55 transition-shadow hover:shadow-[0_20px_34px_-6px_rgba(24,40,32,0.65)] lg:-top-[16px] lg:-right-[16px] lg:h-[54px] lg:w-[48px]"
      style={{
        borderRadius: '18px 22px 18px 26px',
      }}
    >
      <ShoppingBag className="h-[18px] w-[18px] stroke-[1.85]" />

      {count > 0 && (
        <motion.span
          key={count}
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 420, damping: 18 }}
          className="absolute -top-1.5 -left-1.5 flex h-[20px] min-w-[20px] items-center justify-center rounded-full bg-[#C86D3B] px-1 text-[10px] font-bold text-white shadow-md ring-2 ring-white"
        >
          {count}
        </motion.span>
      )}
    </motion.button>
  );
}
