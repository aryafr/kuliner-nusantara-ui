import { lazy, Suspense, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Box, Layers } from 'lucide-react';
import type { DishItem } from '../types/food';

const FoodBowl3D = lazy(() =>
  import('./FoodBowl3D').then((m) => ({ default: m.FoodBowl3D }))
);

export interface HeroBowlDepthProps {
  dish: DishItem;
  enableLayoutMorph?: boolean;
}

/**
 * 2.5D Depth & Antigravity Parallax Stage + Toggleable Interactive WebGL 3D Viewer:
 * - Default 2.5D Mode: Directional ground shadow + oversized circular bowl breaking
 *   outside phone bounds + floating spinach, basil, sage & thyme garnishes
 * - Interactive 3D Mode: Real React Three Fiber WebGL stoneware bowl with OrbitControls
 */
export function HeroBowlDepth({
  dish,
  enableLayoutMorph = true,
}: HeroBowlDepthProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [is3DMode, setIs3DMode] = useState(false);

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
    if (is3DMode) return;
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
      className="relative -mx-9 my-0.5 flex h-[324px] items-center justify-center select-none"
      style={{ perspective: 900 }}
    >
      {/* Compact 2.5D / 3D Mode Pill Toggle */}
      <button
        type="button"
        onClick={() => setIs3DMode((v) => !v)}
        aria-label={is3DMode ? 'Kembali ke mode 2.5D' : 'Aktifkan tampilan 3D interaktif'}
        className="absolute top-0 right-10 z-40 flex cursor-pointer items-center gap-1 rounded-full border border-white/70 bg-white/60 px-2.5 py-1 text-[10px] font-bold text-[#141414] shadow-sm backdrop-blur-md transition-colors hover:bg-[#0D0D0D] hover:text-white"
      >
        {is3DMode ? (
          <>
            <Layers className="h-3 w-3" />
            2.5D
          </>
        ) : (
          <>
            <Box className="h-3 w-3" />
            3D
          </>
        )}
      </button>

      {is3DMode ? (
        <div className="h-[324px] w-[396px]">
          <Suspense
            fallback={
              <div className="flex h-full w-full items-center justify-center text-[11px] font-semibold text-[#5E5A56]">
                Memuat mangkuk 3D...
              </div>
            }
          >
            <FoodBowl3D imageUrl={dish.image} dishName={dish.name} />
          </Suspense>
        </div>
      ) : (
        <>
          {/* Layer 1: Soft directional ambient & contact shadow */}
          <motion.div
            aria-hidden="true"
            style={{ x: shadowX, y: shadowY }}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 24 }}
            className="pointer-events-none absolute top-[54%] left-[47%] h-[242px] w-[242px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(26,20,14,0.30)_0%,rgba(26,20,14,0.12)_48%,transparent_72%)] blur-[14px]"
          />

          {/* Layer 2: Oversized Hero Bowl breaking past container width */}
          <motion.div
            style={{
              x: bowlX,
              y: bowlY,
              rotateX: bowlRotateX,
              rotateY: bowlRotateY,
              transformStyle: 'preserve-3d',
            }}
            className="relative z-20 flex h-[340px] w-[382px] items-center justify-center"
          >
            <motion.img
              key={dish.id}
              layoutId={enableLayoutMorph ? `dish-image-${dish.id}` : undefined}
              src={dish.image}
              alt={dish.name}
              draggable={false}
              initial={{ rotate: -25, scale: 0.92 }}
              animate={{ rotate: 0, scale: dish.heroScale ?? 1.05 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              className="hero-bowl-shadow h-full w-full object-contain will-change-transform"
            />
          </motion.div>

          {/* Layer 3a: Bottom-left floating baby spinach leaf */}
          <motion.div
            aria-hidden="true"
            style={{ x: leafNearX, y: leafNearY }}
            className="pointer-events-none absolute -bottom-[20px] -left-[20px] z-30 h-[82px] w-[72px]"
          >
            <motion.img
              src="./assets/leaf-spinach.png"
              alt=""
              draggable={false}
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

          {/* Layer 3b: Right-side floating basil leaf */}
          <motion.div
            aria-hidden="true"
            style={{ x: leafNearX, y: leafNearY }}
            className="pointer-events-none absolute -right-[24px] bottom-[22px] z-30 h-[70px] w-[56px]"
          >
            <motion.img
              src="./assets/leaf-basil.png"
              alt=""
              draggable={false}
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
              src="./assets/leaf-sage.png"
              alt=""
              draggable={false}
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
              src="./assets/leaf-thyme.png"
              alt=""
              draggable={false}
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
        </>
      )}
    </div>
  );
}
