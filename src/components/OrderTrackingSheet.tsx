import { AnimatePresence, motion } from 'framer-motion';
import {
  Bike,
  CheckCircle2,
  ChefHat,
  Clock,
  FastForward,
  MapPin,
  PackageCheck,
  Store,
  X,
} from 'lucide-react';
import { formatRupiah } from '../data/menu';
import type { OrderRecord, OrderStatus } from '../types/food';

export interface OrderTrackingSheetProps {
  order: OrderRecord | null;
  onClose: () => void;
  onAdvanceStatus: (orderId: string) => void;
}

const STEPS: { status: OrderStatus; label: string; desc: string; icon: typeof CheckCircle2 }[] = [
  {
    status: 'Diterima',
    label: 'Diterima',
    desc: 'Pesanan masuk & terkonfirmasi',
    icon: CheckCircle2,
  },
  {
    status: 'Dimasak di Dapur',
    label: 'Dimasak',
    desc: 'Chef sedang memasak segar',
    icon: ChefHat,
  },
  {
    status: 'Diantar Kurir',
    label: 'Diantar',
    desc: 'Kurir menuju alamat Anda',
    icon: Bike,
  },
  {
    status: 'Tiba',
    label: 'Tiba',
    desc: 'Selamat menikmati hidangan!',
    icon: PackageCheck,
  },
];

export function OrderTrackingSheet({
  order,
  onClose,
  onAdvanceStatus,
}: OrderTrackingSheetProps) {
  const activeStepIndex = order
    ? Math.max(0, STEPS.findIndex((s) => s.status === order.status))
    : 0;

  // Courier marker position along route curve (0% -> 100%)
  const progressPct = [8, 36, 72, 95][activeStepIndex] ?? 8;

  return (
    <AnimatePresence>
      {order && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[4px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 28, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            role="dialog"
            aria-label="Lacak Pesanan Live"
            className="fixed top-1/2 left-1/2 z-50 w-[calc(100vw-2.5rem)] max-w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-[32px] border border-white/65 bg-[#FAF6F1]/95 p-6 shadow-2xl backdrop-blur-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                  <h2 className="text-[16px] font-bold text-[#111111]">
                    Lacak Pesanan {order.id}
                  </h2>
                </div>
                <p className="mt-0.5 text-[11px] font-medium text-[#7A7571]">
                  {order.branchName} → {order.addressLabel}
                  {order.scheduledSlot ? ` • ${order.scheduledSlot}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup pelacakan"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/60 bg-white/70 text-[#111111] hover:bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Animated Frosted Route Map */}
            <div className="relative mt-4 overflow-hidden rounded-[22px] border border-white/70 bg-gradient-to-br from-[#EFE8DF] via-[#F4F2EC] to-[#DCE4D2] p-4">
              <div className="flex items-center justify-between text-[10.5px] font-bold text-[#222222]">
                <span className="flex items-center gap-1">
                  <Store className="h-3.5 w-3.5" />
                  {order.branchName}
                </span>
                <span className="flex items-center gap-1 rounded-full bg-[#0D0D0D] px-2.5 py-0.5 text-white">
                  <Clock className="h-3 w-3" />
                  {order.etaMinutes > 0 ? `${order.etaMinutes} mnt lagi` : 'Sudah Tiba'}
                </span>
              </div>

              {/* Stylized SVG City Route */}
              <div className="relative mt-3 h-[74px] w-full">
                <svg viewBox="0 0 320 74" className="h-full w-full overflow-visible">
                  {/* Faint grid roads */}
                  <path
                    d="M0 18 H320 M0 56 H320 M80 0 V74 M220 0 V74"
                    stroke="rgba(13,13,13,0.06)"
                    strokeWidth="2"
                  />
                  {/* Dashed delivery path */}
                  <path
                    d="M 22 48 C 90 12, 175 66, 298 28"
                    fill="none"
                    stroke="rgba(13,13,13,0.18)"
                    strokeWidth="4"
                    strokeDasharray="6 6"
                    strokeLinecap="round"
                  />
                  {/* Active progress path */}
                  <motion.path
                    d="M 22 48 C 90 12, 175 66, 298 28"
                    fill="none"
                    stroke="#0D0D0D"
                    strokeWidth="4"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: progressPct / 100 }}
                    transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                  />
                  {/* Origin Pin */}
                  <circle cx="22" cy="48" r="6" fill="#0D0D0D" />
                  {/* Destination Pin */}
                  <circle cx="298" cy="28" r="7" fill="#3C6E47" stroke="#FFFFFF" strokeWidth="2.5" />
                </svg>

                {/* Animated Scooter Pill */}
                <motion.div
                  animate={{ left: `${progressPct}%` }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0D0D0D] text-white shadow-lg ring-2 ring-white">
                    <Bike className="h-4 w-4" />
                  </div>
                </motion.div>
              </div>

              <div className="mt-1 flex items-center justify-between text-[10px] font-semibold text-[#5E5A56]">
                <span>Dapur Cabang</span>
                <span className="flex items-center gap-1 text-[#2E5436]">
                  <MapPin className="h-3 w-3" />
                  {order.addressLabel}
                </span>
              </div>
            </div>

            {/* 4-Stage Realtime Timeline */}
            <div className="mt-4 grid grid-cols-4 gap-1.5">
              {STEPS.map((step, idx) => {
                const Icon = step.icon;
                const reached = idx <= activeStepIndex;
                const current = idx === activeStepIndex;
                return (
                  <div
                    key={step.status}
                    className={`flex flex-col items-center rounded-[16px] border p-2 text-center transition-all ${
                      current
                        ? 'border-[#0D0D0D] bg-[#0D0D0D] text-white shadow-md'
                        : reached
                          ? 'border-white/75 bg-white/80 text-[#111111]'
                          : 'border-white/50 bg-white/35 text-[#8A8580]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="mt-1 text-[10px] font-bold">{step.label}</span>
                  </div>
                );
              })}
            </div>

            {/* Courier & Order Summary */}
            <div className="mt-4 flex items-center justify-between rounded-[20px] border border-white/70 bg-white/65 px-3.5 py-2.5">
              <div>
                <p className="text-[12px] font-bold text-[#111111]">
                  Kurir: {order.courierName}
                </p>
                <p className="text-[10.5px] text-[#6B6B6B]">
                  {order.courierPlate} • {order.paymentMethod.toUpperCase()} • {formatRupiah(order.total)}
                </p>
              </div>

              {order.status !== 'Tiba' ? (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => onAdvanceStatus(order.id)}
                  className="flex cursor-pointer items-center gap-1 rounded-full bg-[#0D0D0D] px-3 py-1.5 text-[10.5px] font-semibold text-white hover:opacity-90"
                >
                  <FastForward className="h-3 w-3" />
                  Simulasi Lanjut
                </motion.button>
              ) : (
                <span className="rounded-full bg-[#D4DEC8] px-3 py-1 text-[10.5px] font-bold text-[#1F3A24]">
                  Selesai
                </span>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
