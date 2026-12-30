import { motion } from 'framer-motion';
import { Home, MessageCircleMore, User, Wallet } from 'lucide-react';
import type { NavTabId } from '../types/food';

export interface FloatingBottomNavProps {
  activeTab: NavTabId;
  onChange: (tab: NavTabId) => void;
  layoutGroupId?: string;
}

const NAV_ITEMS: { id: NavTabId; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'wallet', label: 'Wallet', icon: Wallet },
  { id: 'chat', label: 'Messages', icon: MessageCircleMore },
  { id: 'profile', label: 'Profile', icon: User },
];

/**
 * Floating obsidian black pill dock with smooth animated active circle highlight.
 */
export function FloatingBottomNav({
  activeTab,
  onChange,
  layoutGroupId = 'bottom-nav-active',
}: FloatingBottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="relative z-20 flex h-[54px] w-full items-center justify-between rounded-full bg-[#0D0D0D] px-3 shadow-[0_18px_36px_-10px_rgba(13,13,13,0.45)] lg:h-[60px]"
    >
      {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
        const isActive = activeTab === id;
        return (
          <motion.button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            whileTap={{ scale: 0.9 }}
            aria-label={label}
            aria-current={isActive ? 'page' : undefined}
            className="relative flex h-[42px] w-[42px] cursor-pointer items-center justify-center rounded-full text-white/80 transition-colors hover:text-white"
          >
            {isActive && (
              <motion.span
                layoutId={layoutGroupId}
                transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                className="absolute inset-0 rounded-full bg-[#2B2B2B]"
              />
            )}
            <Icon
              className={`relative z-10 h-[19px] w-[19px] ${
                isActive ? 'text-white' : 'text-white/80'
              }`}
              strokeWidth={1.65}
            />
          </motion.button>
        );
      })}
    </nav>
  );
}
