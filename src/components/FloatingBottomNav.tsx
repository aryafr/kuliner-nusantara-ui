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
 * Floating Deep Pandan pill dock with warm Terracotta active accent pill.
 */
export function FloatingBottomNav({
  activeTab,
  onChange,
  layoutGroupId = 'bottom-nav-active',
}: FloatingBottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="relative z-20 flex h-[54px] w-full items-center justify-between rounded-[22px] bg-[#182820] px-2.5 shadow-[0_18px_36px_-10px_rgba(24,40,32,0.48)] lg:h-[58px]"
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
            className="relative flex h-[40px] flex-1 cursor-pointer items-center justify-center rounded-[15px] text-white/70 transition-colors hover:text-white"
          >
            {isActive && (
              <motion.span
                layoutId={layoutGroupId}
                transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                className="absolute inset-0 rounded-[15px] bg-[#C86D3B] shadow-[0_6px_16px_-4px_rgba(200,109,59,0.55)]"
              />
            )}
            <Icon
              className={`relative z-10 h-[18px] w-[18px] ${
                isActive ? 'text-white' : 'text-white/75'
              }`}
              strokeWidth={1.75}
            />
          </motion.button>
        );
      })}
    </nav>
  );
}
