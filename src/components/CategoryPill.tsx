import { motion } from 'framer-motion';
import type { CategoryId } from '../types/food';

export interface CategoryPillProps {
  id: CategoryId;
  label: string;
  active: boolean;
  layoutGroupId?: string;
  onSelect: (id: CategoryId) => void;
}

function CategoryIcon({ id }: { id: CategoryId }) {
  switch (id) {
    case 'bakaran':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="h-[15px] w-[15px]" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5.5 22.5L21 7" />
          <path d="M9.5 22.5L22.5 9.5" />
          <rect x="9.5" y="13.5" width="4.2" height="3.2" rx="1" transform="rotate(-45 9.5 13.5)" />
          <rect x="14.5" y="8.5" width="4.2" height="3.2" rx="1" transform="rotate(-45 14.5 8.5)" />
        </svg>
      );
    case 'jajanan':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="h-[15px] w-[15px]" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5.5 21H22.5" />
          <path d="M7.5 18.5V12.2L18.5 8.2L20.5 12.2V18.5H7.5Z" />
          <path d="M7.5 15H20.5" />
          <circle cx="14.2" cy="7.2" r="1.4" />
        </svg>
      );
    case 'minuman':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="h-[15px] w-[15px]" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7.5 11.5H18.5V20.5C18.5 21.8 17.5 22.8 16.2 22.8H9.8C8.5 22.8 7.5 21.8 7.5 20.5V11.5Z" />
          <path d="M18.5 13.5H20.5C21.8 13.5 22.8 14.5 22.8 15.8V17.4C22.8 18.7 21.8 19.7 20.5 19.7H18.5" />
          <path d="M7.5 11.5C7 9.6 8.5 8 10.5 8C11.4 6.8 13.6 6.8 14.8 7.8C16.5 7.4 18.5 9 18.5 11.5" />
        </svg>
      );
    case 'nusantara':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="h-[15px] w-[15px]" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5.5 14.5H22.5C22.2 19 18.6 22 14 22C9.4 22 5.8 19 5.5 14.5Z" />
          <path d="M8.5 14.5C8 12 10 10 12.2 10.4C13 8.6 15.4 8.5 16.6 10.2C18.6 9.8 20.4 12 19.5 14.5" />
        </svg>
      );
  }
}

/**
 * Original Horizontal Editorial Capsule Tab inside the category rail.
 */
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
      whileTap={{ scale: 0.94 }}
      aria-label={label}
      aria-pressed={active}
      className={`relative flex flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[14px] py-2 transition-colors ${
        active ? 'text-white' : 'text-[#3B443E] hover:text-[#182820]'
      }`}
    >
      {active && (
        <motion.span
          layoutId={layoutGroupId}
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          className="absolute inset-0 rounded-[14px] bg-[#182820] shadow-[0_8px_18px_-5px_rgba(24,40,32,0.5)]"
        />
      )}

      <span className="relative z-10 flex items-center justify-center">
        <CategoryIcon id={id} />
      </span>
      <span className="relative z-10 text-[9.5px] font-bold tracking-[-0.01em]">
        {label}
      </span>
    </motion.button>
  );
}
