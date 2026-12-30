import { motion } from 'framer-motion';
import type { DishItem, RegionStampKey } from '../types/food';

const ISLAND_COORDS: Record<RegionStampKey, { x: number; y: number; label: string }> = {
  padang: { x: 18, y: 15, label: 'Sumatera' },
  jawa: { x: 40, y: 24, label: 'Jawa' },
  bali: { x: 54, y: 25, label: 'Bali' },
  lombok: { x: 61, y: 25, label: 'Lombok' },
  sulawesi: { x: 66, y: 13, label: 'Sulawesi' },
};

/**
 * Original Signature Component #1:
 * Minimalist stylized Indonesian Archipelago silhouette with a glowing
 * Terracotta pin lighting up the dish's island of origin.
 */
export function NusantaraOriginBadge({
  regionKey,
  region,
}: {
  regionKey: RegionStampKey;
  region: string;
}) {
  const pin = ISLAND_COORDS[regionKey] ?? ISLAND_COORDS.jawa;

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/58 px-2.5 py-1 backdrop-blur-md">
      <svg
        viewBox="0 0 88 32"
        className="h-[15px] w-[42px] shrink-0"
        aria-hidden="true"
      >
        {/* Minimalist geometric silhouettes of Nusantara islands */}
        <path
          d="M7 8 L22 19 L25 22 L19 22 L6 12 Z"
          fill={regionKey === 'padang' ? '#182820' : '#B7C0B9'}
        />
        <path
          d="M28 22 L50 23 L51 26 L29 25 Z"
          fill={regionKey === 'jawa' ? '#182820' : '#B7C0B9'}
        />
        <circle
          cx="54"
          cy="25"
          r="2.1"
          fill={regionKey === 'bali' ? '#182820' : '#B7C0B9'}
        />
        <circle
          cx="61"
          cy="25"
          r="2.2"
          fill={regionKey === 'lombok' ? '#182820' : '#B7C0B9'}
        />
        <path
          d="M42 8 L54 7 L56 17 L44 18 L40 13 Z"
          fill="#C5CCC6"
        />
        <path
          d="M62 8 L68 9 L70 15 L65 18 L63 13 Z"
          fill={regionKey === 'sulawesi' ? '#182820' : '#B7C0B9'}
        />
        <path
          d="M74 14 L84 16 L85 21 L76 19 Z"
          fill="#C5CCC6"
        />

        {/* Animated Terracotta origin beacon */}
        <motion.circle
          key={regionKey}
          cx={pin.x}
          cy={pin.y}
          r="5"
          fill="#C86D3B"
          initial={{ scale: 0.4, opacity: 0.8 }}
          animate={{ scale: [0.8, 1.5, 0.8], opacity: [0.45, 0.1, 0.45] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        />
        <circle
          cx={pin.x}
          cy={pin.y}
          r="2.4"
          fill="#C86D3B"
          stroke="#FFFFFF"
          strokeWidth="1"
        />
      </svg>

      <span className="truncate text-[10px] font-bold tracking-[0.01em] text-[#182820]">
        {region}
      </span>
    </div>
  );
}

/**
 * Original Signature Component #2:
 * Compact Flavor DNA sensory profile bars (Gurih · Rempah · Pedas or Manis · Aroma · Segar)
 * smoothly animated per dish using Framer Motion springs.
 */
export function FlavorProfileBars({ dish }: { dish: DishItem }) {
  const isSweet = dish.category === 'jajanan' || dish.category === 'minuman';

  // Deterministic authentic sensory scores derived from dish attributes
  const bars = isSweet
    ? [
        {
          label: 'Manis',
          pct: dish.caloriesNum > 230 ? 84 : dish.caloriesNum > 140 ? 68 : 48,
          color: '#C86D3B',
        },
        {
          label: 'Aroma',
          pct: dish.name.toLowerCase().includes('pandan') || dish.name.toLowerCase().includes('wedang') || dish.name.toLowerCase().includes('kopi') ? 92 : 76,
          color: '#182820',
        },
        {
          label: 'Segar',
          pct: dish.category === 'minuman' ? 88 : 62,
          color: '#4E7D5C',
        },
      ]
    : [
        {
          label: 'Gurih',
          pct: dish.caloriesNum >= 400 ? 90 : 78,
          color: '#182820',
        },
        {
          label: 'Rempah',
          pct: dish.regionKey === 'padang' || dish.regionKey === 'bali' || dish.regionKey === 'lombok' ? 94 : 82,
          color: '#D99B52',
        },
        {
          label: 'Pedas',
          pct: dish.isSpicy ? 82 : 34,
          color: '#C86D3B',
        },
      ];

  return (
    <div
      aria-label="Profil rasa hidangan"
      className="mt-2 grid grid-cols-3 gap-2 rounded-[16px] border border-white/65 bg-white/46 px-3 py-2 backdrop-blur-md"
    >
      {bars.map((b) => (
        <div key={b.label} className="flex flex-col gap-1">
          <div className="flex items-center justify-between text-[9.5px] font-bold text-[#3D4640]">
            <span>{b.label}</span>
            <span className="text-[9px] opacity-70">{b.pct}%</span>
          </div>
          <div className="h-[4px] w-full overflow-hidden rounded-full bg-black/8">
            <motion.div
              key={`${dish.id}-${b.label}`}
              initial={{ width: 0 }}
              animate={{ width: `${b.pct}%` }}
              transition={{ type: 'spring', stiffness: 180, damping: 22 }}
              className="h-full rounded-full"
              style={{ backgroundColor: b.color }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
