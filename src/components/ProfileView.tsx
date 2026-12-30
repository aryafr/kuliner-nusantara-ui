import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  Check,
  ChevronRight,
  Flame,
  Heart,
  LogIn,
  MapPin,
  PackageCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { DISHES, REGION_MISSIONS, formatRupiah } from '../data/menu';
import type {
  DishItem,
  LoyaltyStamp,
  OrderRecord,
  SpiceLevel,
  UserProfile,
} from '../types/food';

export interface ProfileViewProps {
  user: UserProfile;
  storageMode: 'neon-postgres' | 'local-persistent';
  favorites: Record<string, boolean>;
  orders: OrderRecord[];
  loyaltyStamps: LoyaltyStamp[];
  onChangeDefaultSpice: (level: SpiceLevel) => void;
  onSelectDish: (dish: DishItem) => void;
  onOpenAuth: () => void;
  onOpenOrderTracking: (order: OrderRecord) => void;
  onClaimLoyaltyVoucher: () => void;
}

const SPICE_OPTIONS: { id: SpiceLevel; label: string }[] = [
  { id: 'original', label: 'Original' },
  { id: 'sedang', label: 'Sedang' },
  { id: 'pedas', label: 'Pedas' },
];

/**
 * Fixed-fit Profile screen with zero ugly scrollbar:
 * Uses a clean segmented sub-tab (Favorit | Pesanan) so every card fits
 * cleanly above the bottom dock without clipping.
 */
export function ProfileView({
  user,
  storageMode,
  favorites,
  orders,
  loyaltyStamps,
  onChangeDefaultSpice,
  onSelectDish,
  onOpenAuth,
  onOpenOrderTracking,
  onClaimLoyaltyVoucher,
}: ProfileViewProps) {
  const [listTab, setListTab] = useState<'favorites' | 'orders'>('favorites');

  const favoriteDishes = DISHES.filter((d) => favorites[d.id]);
  const unlockedKeys = new Set(loyaltyStamps.map((s) => s.regionKey));
  const missionReady = loyaltyStamps.length >= 2;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      className="mt-3 flex min-h-0 flex-1 flex-col gap-3 lg:mt-4 lg:h-[602px] lg:flex-none lg:gap-3.5"
    >
      {/* User Card + Auth Trigger */}
      <div className="flex shrink-0 items-center gap-3 rounded-[22px] border border-white/65 bg-white/58 p-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#182820] text-white shadow-md">
          <User className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="font-editorial truncate text-[15.5px] font-bold text-[#182820]">
            {user.name}
          </h2>
          <p className="flex items-center gap-1 truncate text-[10px] font-medium text-[#6C6760]">
            <MapPin className="h-3 w-3 shrink-0 text-[#C86D3B]" />
            {user.loyaltyPoints} Poin •{' '}
            {storageMode === 'neon-postgres' ? 'Neon DB' : 'LokaRasa'}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAuth}
          className="flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#182820] px-3 py-1.5 text-[10px] font-semibold text-white transition-opacity hover:opacity-90"
        >
          <LogIn className="h-3 w-3" />
          {user.isAuthenticated ? 'Akun' : 'Masuk'}
        </button>
      </div>

      {/* Misi Stempel 5 Daerah Nusantara */}
      <div className="shrink-0 rounded-[20px] border border-white/65 bg-white/55 p-3">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[11.5px] font-bold text-[#182820]">
            <Award className="h-3.5 w-3.5 text-[#C86D3B]" />
            Misi Kuliner Daerah ({loyaltyStamps.length}/5)
          </span>
          {missionReady && (
            <button
              type="button"
              onClick={onClaimLoyaltyVoucher}
              className="flex cursor-pointer items-center gap-0.5 rounded-full bg-[#C86D3B] px-2.5 py-0.5 text-[9.5px] font-bold text-white"
            >
              <Sparkles className="h-2.5 w-2.5" />
              Klaim 30%
            </button>
          )}
        </div>

        <div className="mt-2.5 grid grid-cols-5 gap-1.5">
          {REGION_MISSIONS.map((m) => {
            const done = unlockedKeys.has(m.key);
            return (
              <div
                key={m.key}
                title={`${m.label} (${m.city})`}
                className={`flex flex-col items-center rounded-[14px] border py-1.5 text-center transition-all ${
                  done
                    ? 'border-[#182820] bg-[#182820] text-white'
                    : 'border-white/65 bg-white/48 text-[#8A8580]'
                }`}
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/15">
                  {done ? (
                    <Check className="h-3 w-3 text-[#D99B52]" strokeWidth={2.8} />
                  ) : (
                    <span className="h-1.5 w-1.5 rounded-full bg-current opacity-50" />
                  )}
                </span>
                <span className="mt-1 text-[9px] font-bold">{m.label}</span>
              </div>
            );
          })}
        </div>
        <p className="mt-1.5 text-[9.5px] text-[#6C6760]">
          Pesan hidangan dari 2+ daerah berbeda untuk membuka voucher RAJANUSANTARA30.
        </p>
      </div>

      {/* Spice Level Preference */}
      <div className="shrink-0 rounded-[20px] border border-white/65 bg-white/50 p-3">
        <span className="flex items-center gap-1.5 text-[11.5px] font-bold text-[#182820]">
          <Flame className="h-3.5 w-3.5 text-[#C86D3B]" />
          Preferensi Level Pedas
        </span>
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {SPICE_OPTIONS.map((opt) => {
            const active = user.defaultSpice === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeDefaultSpice(opt.id)}
                className={`cursor-pointer rounded-full py-1.5 text-[10.5px] font-semibold transition-colors ${
                  active
                    ? 'bg-[#182820] text-white shadow-sm'
                    : 'bg-white/70 text-[#444444] hover:bg-white'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Fixed-Fit Segmented Activity Panel (Favorit | Pesanan Live) */}
      <div className="flex min-h-0 flex-1 flex-col rounded-[20px] border border-white/65 bg-white/48 p-3">
        <div className="grid shrink-0 grid-cols-2 gap-1 rounded-full bg-white/65 p-0.5">
          <button
            type="button"
            onClick={() => setListTab('favorites')}
            className={`flex cursor-pointer items-center justify-center gap-1 rounded-full py-1.5 text-[10.5px] font-bold transition-colors ${
              listTab === 'favorites'
                ? 'bg-[#182820] text-white shadow-xs'
                : 'text-[#545A55] hover:text-[#182820]'
            }`}
          >
            <Heart
              className={`h-3 w-3 ${
                listTab === 'favorites' ? 'fill-[#C86D3B] text-[#C86D3B]' : ''
              }`}
            />
            Favorit ({favoriteDishes.length})
          </button>

          <button
            type="button"
            onClick={() => setListTab('orders')}
            className={`flex cursor-pointer items-center justify-center gap-1 rounded-full py-1.5 text-[10.5px] font-bold transition-colors ${
              listTab === 'orders'
                ? 'bg-[#182820] text-white shadow-xs'
                : 'text-[#545A55] hover:text-[#182820]'
            }`}
          >
            <PackageCheck className="h-3 w-3" />
            Pesanan ({orders.length})
          </button>
        </div>

        <div className="no-scrollbar mt-2.5 flex-1 space-y-2 overflow-y-auto">
          {listTab === 'favorites' ? (
            favoriteDishes.length === 0 ? (
              <div className="flex h-full items-center justify-center text-center text-[10.5px] text-[#7A7571]">
                Tekan ikon hati pada menu untuk menyimpannya di sini.
              </div>
            ) : (
              favoriteDishes.map((dish) => (
                <button
                  key={dish.id}
                  type="button"
                  onClick={() => onSelectDish(dish)}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-[15px] border border-white/70 bg-white/70 p-2 text-left transition-colors hover:bg-white"
                >
                  <img
                    src={dish.image}
                    alt={dish.name}
                    className="h-9 w-9 object-contain drop-shadow-sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-editorial truncate text-[12px] font-bold text-[#182820]">
                      {dish.name}
                    </p>
                    <p className="text-[10px] font-semibold text-[#6C6760]">
                      {formatRupiah(dish.price)}
                    </p>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 text-[#8A8580]" />
                </button>
              ))
            )
          ) : orders.length === 0 ? (
            <div className="flex h-full items-center justify-center text-center text-[10.5px] text-[#7A7571]">
              Belum ada pesanan aktif. Checkout untuk melacak kurir secara langsung!
            </div>
          ) : (
            orders.map((ord) => (
              <button
                key={ord.id}
                type="button"
                onClick={() => onOpenOrderTracking(ord)}
                className="flex w-full cursor-pointer items-center justify-between rounded-[15px] border border-white/70 bg-white/70 px-3 py-2 text-left text-[11px] transition-colors hover:bg-white"
              >
                <div>
                  <p className="font-bold text-[#182820]">
                    {ord.id} • {formatRupiah(ord.total)}
                  </p>
                  <p className="text-[9.5px] text-[#6C6760]">
                    {ord.branchName} → {ord.addressLabel}
                  </p>
                </div>
                <span className="flex items-center gap-1 rounded-full bg-[#182820] px-2.5 py-0.5 text-[9.5px] font-semibold text-[#D1DFCE]">
                  {ord.status}
                  <ChevronRight className="h-3 w-3" />
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </motion.div>
  );
}
