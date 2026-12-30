import type { ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

export interface GlassCardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}

/**
 * Reusable frosted glass wrapper supporting `overflow-visible`
 * so top-down food plates and bowls can break outside the card bounds.
 */
export function GlassCard({
  children,
  className = '',
  interactive = false,
  ...rest
}: GlassCardProps) {
  return (
    <motion.div
      whileHover={interactive ? { y: -2 } : undefined}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      className={`frosted-card relative overflow-visible rounded-[24px] ${className}`}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
