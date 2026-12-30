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
 * Custom delicate thin-line category glyphs matching the reference screen:
 * Burger, Sundae Dessert, Drink Mug, and Salad Bowl.
 */
function CategoryIcon({ id }: { id: CategoryId }) {
  switch (id) {
    case 'bakaran':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="h-[23px] w-[23px]" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5.5 12.5C5.5 8.5 9.2 6.5 14 6.5C18.8 6.5 22.5 8.5 22.5 12.5H5.5Z" />
          <path d="M4.5 15.2C5.8 14.2 7.2 16.2 8.8 15.2C10.4 14.2 11.8 16.2 13.4 15.2C15 14.2 16.4 16.2 18 15.2C19.6 14.2 21 16.2 23.5 15.2" />
          <rect x="5" y="17.5" width="18" height="2.4" rx="1.2" />
          <path d="M6.2 20V20.5C6.2 21.8 7.4 22.5 9 22.5H19C20.6 22.5 21.8 21.8 21.8 20.5V20" />
          <circle cx="10.5" cy="9.6" r="0.55" fill="currentColor" stroke="none" />
          <circle cx="14" cy="8.9" r="0.55" fill="currentColor" stroke="none" />
          <circle cx="17.5" cy="9.6" r="0.55" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'jajanan':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="h-[23px] w-[23px]" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7.5 14.5H20.5C20.2 18 17.5 20 14 20C10.5 20 7.8 18 7.5 14.5Z" />
          <path d="M14 20V23" />
          <path d="M10.5 23H17.5" />
          <path d="M9 14.5C9 12 10.6 10.6 12.6 10.6C13.2 9.1 14.8 8.4 16.3 9.1C17.8 9.7 19 11.4 19 14.5" />
          <circle cx="14.5" cy="7.2" r="1.4" />
          <path d="M15.4 6.1L17.4 4.4" />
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
      {/* Frosted inactive surface */}
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-[15px] border border-white/55 bg-white/40 backdrop-blur-md transition-opacity"
      />

      {/* Sliding obsidian active pill */}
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
  );
}
