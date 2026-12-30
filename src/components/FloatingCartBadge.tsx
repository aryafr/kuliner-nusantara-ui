import { useEffect } from 'react';
import { motion, useAnimationControls } from 'framer-motion';
import { ShoppingCart } from 'lucide-react';

export interface FloatingCartBadgeProps {
  count: number;
  onClick: () => void;
  pulseKey?: number;
}

/**
 * Custom asymmetrical matte-black cart button protruding from the top-right
 * corner of the Home phone shell, matching the reference silhouette.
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
      whileTap={{ scale: 0.93 }}
      aria-label={`Open shopping cart (${count} items)`}
      className="group absolute -top-[8px] -right-[4px] z-30 flex h-[48px] w-[42px] cursor-pointer items-center justify-center bg-[#0D0D0D] text-white shadow-[0_14px_26px_-6px_rgba(13,13,13,0.48)] transition-shadow hover:shadow-[0_18px_32px_-6px_rgba(13,13,13,0.6)] lg:-top-[14px] lg:-right-[10px] lg:h-[54px] lg:w-[46px]"
      style={{
        borderRadius: '14px 14px 26px 14px',
      }}
    >
      <ShoppingCart className="h-[19px] w-[19px] stroke-[1.8]" />

      {count > 0 && (
        <motion.span
          key={count}
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 420, damping: 18 }}
          className="absolute -top-1.5 -left-1.5 flex h-[20px] min-w-[20px] items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-[#0D0D0D] shadow-md ring-2 ring-[#0D0D0D]"
        >
          {count}
        </motion.span>
      )}
    </motion.button>
  );
}
