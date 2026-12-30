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
  const favoriteDishes = DISHES.filter((d) => favorites[d.id]);
  const unlockedKeys = new Set(loyaltyStamps.map((s) => s.regionKey));
  const missionReady = loyaltyStamps.length >= 2;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      className="mt-3 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pr-0.5 lg:mt-4 lg:max-h-[485px] lg:flex-none lg:gap-3.5"
    >
      {/* User Card + Auth Trigger */}
      <div className="flex items-center gap-3 rounded-[22px] border border-white/65 bg-white/55 p-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0D0D0D] text-white shadow-md">
          <User className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[14.5px] font-bold text-[#111111]">
            {user.name}
          </h2>
          <p className="flex items-center gap-1 truncate text-[10px] font-medium text-[#7A7571]">
            <MapPin className="h-3 w-3 shrink-0" />
            {user.loyaltyPoints} Poin •{' '}
            {storageMode === 'neon-postgres' ? 'Neon DB' : 'Portfolio Demo'}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAuth}
          className="flex cursor-pointer items-center gap-1 rounded-full bg-[#0D0D0D] px-2.5 py-1.5 text-[10px] font-semibold text-white hover:opacity-90"
        >
          <LogIn className="h-3 w-3" />
          {user.isAuthenticated ? 'Akun' : 'Masuk'}
        </button>
      </div>

      {/* Phase 4: Misi Stempel 5 Daerah Nusantara */}
      <div className="rounded-[20px] border border-white/65 bg-white/52 p-3">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[11.5px] font-bold text-[#111111]">
            <Award className="h-3.5 w-3.5 text-[#C48236]" />
            Misi Kuliner Daerah ({loyaltyStamps.length}/5)
          </span>
          {missionReady && (
            <button
              type="button"
              onClick={onClaimLoyaltyVoucher}
              className="flex cursor-pointer items-center gap-0.5 rounded-full bg-[#0D0D0D] px-2 py-0.5 text-[9.5px] font-bold text-[#D4DEC8]"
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
                    ? 'border-[#0D0D0D] bg-[#0D0D0D] text-white'
                    : 'border-white/65 bg-white/45 text-[#8A8580]'
                }`}
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/15">
                  {done ? (
                    <Check className="h-3 w-3 text-[#D4DEC8]" strokeWidth={2.8} />
                  ) : (
                    <span className="h-1.5 w-1.5 rounded-full bg-current opacity-50" />
                  )}
                </span>
                <span className="mt-1 text-[9px] font-bold">{m.label}</span>
              </div>
            );
          })}
        </div>
        <p className="mt-1.5 text-[9.5px] text-[#6B6B6B]">
          Pesan hidangan dari 2+ daerah berbeda untuk membuka voucher RAJANUSANTARA30.
        </p>
      </div>

      {/* Spice Level Preference */}
      <div className="rounded-[20px] border border-white/60 bg-white/46 p-3">
        <span className="flex items-center gap-1.5 text-[11.5px] font-bold text-[#111111]">
          <Flame className="h-3.5 w-3.5 text-[#E5484D]" />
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
                    ? 'bg-[#0D0D0D] text-white shadow-sm'
                    : 'bg-white/65 text-[#444444] hover:bg-white'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Orders -> Opens Live Tracking Sheet */}
      <div>
        <span className="mb-1.5 flex items-center gap-1.5 text-[12px] font-bold text-[#111111]">
          <PackageCheck className="h-3.5 w-3.5" />
          Pesanan &amp; Lacak Live ({orders.length})
        </span>
        {orders.length === 0 ? (
          <div className="rounded-[16px] border border-white/55 bg-white/42 px-3 py-2.5 text-[10.5px] text-[#7A7571]">
            Belum ada pesanan. Checkout untuk melacak kurir secara langsung!
          </div>
        ) : (
          <div className="space-y-1.5">
            {orders.slice(0, 3).map((ord) => (
              <button
                key={ord.id}
                type="button"
                onClick={() => onOpenOrderTracking(ord)}
                className="flex w-full cursor-pointer items-center justify-between rounded-[16px] border border-white/65 bg-white/58 px-3 py-2 text-left text-[11px] transition-colors hover:bg-white/85"
              >
                <div>
                  <p className="font-bold text-[#111111]">
                    {ord.id} • {formatRupiah(ord.total)}
                  </p>
                  <p className="text-[9.5px] text-[#7A7571]">
                    {ord.branchName} → {ord.addressLabel}
                  </p>
                </div>
                <span className="flex items-center gap-1 rounded-full bg-[#0D0D0D] px-2.5 py-0.5 text-[9.5px] font-semibold text-[#D4DEC8]">
                  {ord.status}
                  <ChevronRight className="h-3 w-3" />
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Favorites List */}
      <div>
        <span className="mb-1.5 flex items-center gap-1.5 text-[12px] font-bold text-[#111111]">
          <Heart className="h-3.5 w-3.5 fill-[#E5484D] text-[#E5484D]" />
          Menu Favorit ({favoriteDishes.length})
        </span>
        {favoriteDishes.length === 0 ? (
          <div className="rounded-[16px] border border-white/55 bg-white/42 px-3 py-2.5 text-[10.5px] text-[#7A7571]">
            Tekan ikon hati pada menu untuk menyimpannya di sini.
          </div>
        ) : (
          <div className="space-y-1.5">
            {favoriteDishes.slice(0, 3).map((dish) => (
              <button
                key={dish.id}
                type="button"
                onClick={() => onSelectDish(dish)}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-[16px] border border-white/60 bg-white/55 p-2 text-left transition-colors hover:bg-white/80"
              >
                <img
                  src={dish.image}
                  alt={dish.name}
                  className="h-9 w-9 object-contain drop-shadow-sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11.5px] font-bold text-[#111111]">
                    {dish.name}
                  </p>
                  <p className="text-[10px] text-[#7A7571]">
                    {formatRupiah(dish.price)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
