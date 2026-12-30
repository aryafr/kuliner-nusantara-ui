import { motion } from 'framer-motion';
import type { CategoryId } from '../types/food';

export interface CategoryPillProps {
  id: CategoryId;
  label: string;
  active: boolean;
  layoutGroupId?: string;
  onSelect: (id: CategoryId) => void;
}

/**
 * Custom thin-line Indonesian culinary category icons matching each food type:
 * - bakaran: Sate & Bakaran skewers
 * - jajanan: Es & Jajanan Manis (Dessert bowl)
 * - minuman: Minuman Nusantara (Drink mug)
 * - nusantara: Hidangan Utama / Mangkuk Nusantara
 */
function CategoryIcon({ id }: { id: CategoryId }) {
  switch (id) {
    case 'bakaran':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="h-[23px] w-[23px]" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
          {/* Two diagonal sate skewers with meat cubes */}
          <path d="M5.5 22.5L21 7" />
          <path d="M9.5 22.5L22.5 9.5" />
          <rect x="9.5" y="13.5" width="4.2" height="3.2" rx="1" transform="rotate(-45 9.5 13.5)" />
          <rect x="14.5" y="8.5" width="4.2" height="3.2" rx="1" transform="rotate(-45 14.5 8.5)" />
          <rect x="13.5" y="17.5" width="4.2" height="3.2" rx="1" transform="rotate(-45 13.5 17.5)" />
          <rect x="18.2" y="12.8" width="4.2" height="3.2" rx="1" transform="rotate(-45 18.2 12.8)" />
          {/* Subtle aroma wisps */}
          <path d="M8 9.2C7.4 8 8.6 7 8 5.8" />
          <path d="M11.6 7.4C11 6.3 12.2 5.4 11.6 4.3" />
        </svg>
      );
    case 'jajanan':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="h-[23px] w-[23px]" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
          {/* Traditional layered cake / pastry slice on a plate */}
          <path d="M5.5 21H22.5" />
          <path d="M7.5 18.5V12.2L18.5 8.2L20.5 12.2V18.5H7.5Z" />
          <path d="M7.5 14.2H20.5" />
          <path d="M7.5 16.5H20.5" />
          <circle cx="14.2" cy="7.2" r="1.35" />
          <path d="M15.3 6.2C16.2 5.4 17.2 5.2 18 5.6" />
        </svg>
      );
    case 'minuman':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="h-[23px] w-[23px]" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7.5 11.5H18.5V20.5C18.5 21.8 17.5 22.8 16.2 22.8H9.8C8.5 22.8 7.5 21.8 7.5 20.5V11.5Z" />
          <path d="M18.5 13.5H20.5C21.8 13.5 22.8 14.5 22.8 15.8V17.4C22.8 18.7 21.8 19.7 20.5 19.7H18.5" />
          <path d="M7.2 11.5C6.5 9.8 7.7 8.1 9.5 8.1C10.3 6.8 12.2 6.5 13.5 7.4C14.8 6.5 16.8 6.8 17.6 8.2C19.2 8.4 19.8 10 18.8 11.5" />
          <path d="M10.8 14.8V19.6" />
          <path d="M15.2 14.8V19.6" />
        </svg>
      );
    case 'nusantara':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="h-[23px] w-[23px]" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5.5 15H22.5C22.2 19.4 18.6 22 14 22C9.4 22 5.8 19.4 5.5 15Z" />
          <path d="M10.5 22H17.5" />
          <path d="M8.2 15C7.6 12.4 9.5 10.2 12 10.6C12.8 8.7 15.4 8.5 16.6 10.2C18.8 9.8 20.6 12 19.8 15" />
          <path d="M12.2 12.8L14 14.8" />
          <path d="M16 12.2L15 14.8" />
          <path d="M18.4 7.5L16.8 10.2" />
        </svg>
      );
  }
}

export function CategoryPill({
  id,
  label,
  active,
  layoutGroupId = 'category-pill-indicator',
  onSelect,
}: CategoryPillProps) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <motion.button
        type="button"
        onClick={() => onSelect(id)}
        whileTap={{ scale: 0.92 }}
        aria-label={label}
        aria-pressed={active}
        title={label}
        className={`relative flex h-[50px] w-[50px] cursor-pointer items-center justify-center rounded-[15px] transition-colors ${
          active ? 'text-white' : 'text-[#202020] hover:text-black'
        }`}
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-[15px] border border-white/55 bg-white/40 backdrop-blur-md transition-opacity"
        />

        {active && (
          <motion.span
            layoutId={layoutGroupId}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            className="absolute inset-0 rounded-[15px] bg-[#0D0D0D] shadow-[0_10px_22px_-6px_rgba(13,13,13,0.48)]"
          />
        )}

        <span className="relative z-10 flex items-center justify-center">
          <CategoryIcon id={id} />
        </span>
      </motion.button>

      <span
        className={`text-[9.5px] font-semibold tracking-[-0.01em] transition-colors ${
          active ? 'text-[#111111]' : 'text-[#7A7571]'
        }`}
      >
        {label}
      </span>
    </div>
  );
}
