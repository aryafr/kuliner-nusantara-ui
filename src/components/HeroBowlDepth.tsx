import { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import type { DishItem } from '../types/food';

export interface HeroBowlDepthProps {
  dish: DishItem;
  enableLayoutMorph?: boolean;
}

/**
 * Pure 2.5D Depth & Antigravity Parallax Stage for the Product Detail Hero Bowl:
 * - Layer 1: Soft directional ground shadow shifting opposite to pointer tilt
 * - Layer 2: Oversized circular top-down bowl breaking outside phone bounds,
 *            entering with a -25deg -> 0deg plate rotation & optional layoutId morph
 * - Layer 3: Independent floating spinach, basil, sage & thyme garnishes with
 *            continuous sinusoidal levitation and amplified mouse parallax
 */
export function HeroBowlDepth({
  dish,
  enableLayoutMorph = true,
}: HeroBowlDepthProps) {
  const stageRef = useRef<HTMLDivElement>(null);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const smoothX = useSpring(pointerX, { stiffness: 140, damping: 20 });
  const smoothY = useSpring(pointerY, { stiffness: 140, damping: 20 });

  const shadowX = useTransform(smoothX, [-0.5, 0.5], [14, -14]);
  const shadowY = useTransform(smoothY, [-0.5, 0.5], [10, -10]);

  const bowlX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const bowlY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);
  const bowlRotateX = useTransform(smoothY, [-0.5, 0.5], [7, -7]);
  const bowlRotateY = useTransform(smoothX, [-0.5, 0.5], [-7, 7]);

  const leafNearX = useTransform(smoothX, [-0.5, 0.5], [-24, 24]);
  const leafNearY = useTransform(smoothY, [-0.5, 0.5], [-18, 18]);
  const leafFarX = useTransform(smoothX, [-0.5, 0.5], [-15, 15]);
  const leafFarY = useTransform(smoothY, [-0.5, 0.5], [-12, 12]);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(Math.max(-0.5, Math.min(0.5, nx)));
    pointerY.set(Math.max(-0.5, Math.min(0.5, ny)));
  }

  function handlePointerLeave() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative -mx-5 my-0 flex h-[204px] shrink-0 items-center justify-center select-none sm:h-[232px] lg:-mx-12 lg:my-1 lg:h-[296px]"
      style={{ perspective: 900 }}
    >
      {/* Layer 1: Soft directional ambient & contact shadow */}
      <motion.div
        aria-hidden="true"
        style={{ x: shadowX, y: shadowY }}
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 24 }}
        className="pointer-events-none absolute top-[55%] left-[47%] h-[165px] w-[165px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(20,30,22,0.30)_0%,rgba(20,30,22,0.12)_48%,transparent_72%)] blur-[14px] lg:h-[240px] lg:w-[240px]"
      />

      {/* Layer 2: Dramatic Oversized Hero Bowl breaking proudly outside BOTH phone edges */}
      <motion.div
        style={{
          x: bowlX,
          y: bowlY,
          rotateX: bowlRotateX,
          rotateY: bowlRotateY,
          transformStyle: 'preserve-3d',
        }}
        className="relative z-20 flex h-[212px] w-[240px] items-center justify-center sm:h-[242px] sm:w-[274px] lg:h-[318px] lg:w-[366px]"
      >
        <motion.img
          key={dish.id}
          layoutId={enableLayoutMorph ? `dish-image-${dish.id}` : undefined}
          src={dish.image}
          alt={dish.name}
          draggable={false}
          decoding="async"
          fetchPriority="high"
          initial={{ rotate: -25, scale: 0.92 }}
          animate={{ rotate: 0, scale: dish.heroScale ?? 1.05 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          className="hero-bowl-shadow h-full w-full object-contain will-change-transform"
        />
      </motion.div>

      {/* Layer 3a: Bottom-left floating baby spinach leaf breaking outside left bezel */}
      <motion.div
        aria-hidden="true"
        style={{ x: leafNearX, y: leafNearY }}
        className="pointer-events-none absolute -bottom-[8px] left-[2px] z-30 h-[56px] w-[50px] lg:-bottom-[18px] lg:-left-[10px] lg:h-[82px] lg:w-[74px]"
      >
        <motion.img
          src="./assets/leaf-spinach.webp"
          alt=""
          draggable={false}
          decoding="async"
          initial={{ opacity: 0, scale: 0.6, rotate: 140 }}
          animate={{
            opacity: 1,
            scale: 1,
            y: [-6, 6, -6],
            rotate: [148, 156, 148],
          }}
          transition={{
            opacity: { duration: 0.45, delay: 0.1 },
            scale: { type: 'spring', stiffness: 240, damping: 20, delay: 0.1 },
            y: { duration: 4.4, repeat: Infinity, ease: 'easeInOut' },
            rotate: { duration: 5.2, repeat: Infinity, ease: 'easeInOut' },
          }}
          className="leaf-shadow h-full w-full object-contain will-change-transform"
        />
      </motion.div>

      {/* Layer 3b: Right-side floating basil leaf breaking outside right bezel */}
      <motion.div
        aria-hidden="true"
        style={{ x: leafNearX, y: leafNearY }}
        className="pointer-events-none absolute right-[2px] bottom-[12px] z-30 h-[48px] w-[40px] lg:-right-[12px] lg:bottom-[18px] lg:h-[72px] lg:w-[58px]"
      >
        <motion.img
          src="./assets/leaf-basil.webp"
          alt=""
          draggable={false}
          decoding="async"
          initial={{ opacity: 0, scale: 0.6, rotate: 20 }}
          animate={{
            opacity: 1,
            scale: 1,
            y: [5, -6, 5],
            rotate: [64, 54, 64],
          }}
          transition={{
            opacity: { duration: 0.45, delay: 0.18 },
            scale: { type: 'spring', stiffness: 240, damping: 20, delay: 0.18 },
            y: { duration: 3.9, repeat: Infinity, ease: 'easeInOut', delay: 0.5 },
            rotate: { duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.3 },
          }}
          className="leaf-shadow h-full w-full object-contain will-change-transform"
        />
      </motion.div>

      {/* Layer 3c: Mid-right slender sage leaf */}
      <motion.div
        aria-hidden="true"
        style={{ x: leafFarX, y: leafFarY }}
        className="pointer-events-none absolute -right-[4px] bottom-[68px] z-25 h-[42px] w-[62px]"
      >
        <motion.img
          src="./assets/leaf-sage.webp"
          alt=""
          draggable={false}
          decoding="async"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{
            opacity: 0.96,
            scale: 1,
            y: [-4, 5, -4],
            rotate: [-18, -10, -18],
          }}
          transition={{
            opacity: { duration: 0.45, delay: 0.24 },
            scale: { type: 'spring', stiffness: 240, damping: 20, delay: 0.24 },
            y: { duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.8 },
            rotate: { duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 },
          }}
          className="leaf-shadow h-full w-full object-contain will-change-transform"
        />
      </motion.div>

      {/* Layer 3d: Delicate thyme sprigs peeking below bottom bowl edge */}
      <motion.div
        aria-hidden="true"
        style={{ x: leafFarX, y: leafFarY }}
        className="pointer-events-none absolute -bottom-[14px] left-[28%] z-15 h-[68px] w-[70px]"
      >
        <motion.img
          src="./assets/leaf-thyme.webp"
          alt=""
          draggable={false}
          decoding="async"
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{
            opacity: 0.92,
            scale: 1,
            y: [-4, 4, -4],
            rotate: [148, 155, 148],
          }}
          transition={{
            opacity: { duration: 0.5, delay: 0.2 },
            scale: { type: 'spring', stiffness: 240, damping: 22, delay: 0.2 },
            y: { duration: 5.1, repeat: Infinity, ease: 'easeInOut', delay: 1.1 },
            rotate: { duration: 6.0, repeat: Infinity, ease: 'easeInOut', delay: 0.4 },
          }}
          className="leaf-shadow h-full w-full object-contain will-change-transform"
        />
      </motion.div>
    </div>
  );
}
