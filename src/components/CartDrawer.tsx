import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  QrCode,
  ShoppingBag,
  Tag,
  Trash2,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { PREORDER_SLOTS, formatRupiah } from '../data/menu';
import type {
  CartItem,
  DeliveryAddress,
  PaymentMethod,
  PromoVoucher,
} from '../types/food';

export interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  walletBalance: number;
  activeVoucher: PromoVoucher | null;
  selectedAddress: DeliveryAddress;
  onOpenAddressPicker: () => void;
  onClose: () => void;
  onUpdateQty: (itemIndex: number, delta: number) => void;
  onClearCart: () => void;
  onCheckout: (payload: {
    subtotal: number;
    discount: number;
    deliveryFee: number;
    total: number;
    paymentMethod: PaymentMethod;
    scheduledSlot: string | null;
    isGroupOrder: boolean;
  }) => Promise<boolean>;
}

const SPICE_LABEL = {
  original: 'Original',
  sedang: 'Pedas Sedang',
  pedas: 'Pedas Nampol',
} as const;

/** Crisp stylized SVG QR code visual for QRIS sandbox checkout */
function QrisVisualSvg() {
  return (
    <svg viewBox="0 0 120 120" className="mx-auto h-32 w-32 rounded-xl bg-white p-2 shadow-sm">
      <rect x="6" y="6" width="28" height="28" rx="4" fill="none" stroke="#0D0D0D" strokeWidth="6" />
      <rect x="14" y="14" width="12" height="12" rx="2" fill="#0D0D0D" />
      <rect x="86" y="6" width="28" height="28" rx="4" fill="none" stroke="#0D0D0D" strokeWidth="6" />
      <rect x="94" y="14" width="12" height="12" rx="2" fill="#0D0D0D" />
      <rect x="6" y="86" width="28" height="28" rx="4" fill="none" stroke="#0D0D0D" strokeWidth="6" />
      <rect x="14" y="94" width="12" height="12" rx="2" fill="#0D0D0D" />
      <g fill="#0D0D0D">
        <rect x="44" y="8" width="8" height="8" />
        <rect x="58" y="8" width="8" height="8" />
        <rect x="68" y="18" width="8" height="8" />
        <rect x="44" y="24" width="16" height="8" />
        <rect x="8" y="46" width="12" height="8" />
        <rect x="26" y="46" width="14" height="8" />
        <rect x="48" y="44" width="24" height="24" rx="4" />
        <rect x="54" y="50" width="12" height="12" rx="2" fill="#FFFFFF" />
        <rect x="58" y="54" width="4" height="4" fill="#0D0D0D" />
        <rect x="80" y="46" width="14" height="8" />
        <rect x="102" y="46" width="10" height="16" />
        <rect x="12" y="64" width="16" height="8" />
        <rect x="84" y="64" width="12" height="12" />
        <rect x="44" y="78" width="12" height="10" />
        <rect x="64" y="78" width="14" height="8" />
        <rect x="44" y="96" width="10" height="16" />
        <rect x="60" y="94" width="16" height="10" />
        <rect x="84" y="86" width="14" height="14" />
        <rect x="102" y="86" width="10" height="10" />
        <rect x="84" y="104" width="28" height="8" />
      </g>
    </svg>
  );
}

export function CartDrawer({
  open,
  items,
  walletBalance,
  activeVoucher,
  selectedAddress,
  onOpenAddressPicker,
  onClose,
  onUpdateQty,
  onClearCart,
  onCheckout,
}: CartDrawerProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('dompet');
  const [scheduleId, setScheduleId] = useState<string>('now');
  const [isGroupOrder, setIsGroupOrder] = useState(false);
  const [awaitingPaymentConfirm, setAwaitingPaymentConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [checkedOut, setCheckedOut] = useState(false);

  const subtotal = items.reduce((sum, item) => {
    const addonTotal = item.addons.reduce((s, a) => s + a.price, 0);
    return sum + (item.dish.price + addonTotal) * item.quantity;
  }, 0);

  const voucherValid =
    activeVoucher !== null && subtotal >= activeVoucher.minSpend;
  const voucherDiscount = voucherValid
    ? Math.round((subtotal * activeVoucher.discountPercent) / 100)
    : 0;
  const groupDiscount = isGroupOrder ? Math.round(subtotal * 0.1) : 0;
  const totalDiscount = voucherDiscount + groupDiscount;

  const deliveryFee =
    voucherValid && activeVoucher?.freeDelivery
      ? 0
      : selectedAddress.deliveryFee;

  const finalTotal = Math.max(0, subtotal - totalDiscount + deliveryFee);
  const insufficientBalance =
    paymentMethod === 'dompet' && finalTotal > walletBalance;

  const selectedSlotLabel =
    scheduleId === 'now'
      ? null
      : PREORDER_SLOTS.find((s) => s.id === scheduleId)?.label ?? null;

  async function finalizeOrder() {
    setSubmitting(true);
    try {
      const ok = await onCheckout({
        subtotal,
        discount: totalDiscount,
        deliveryFee,
        total: finalTotal,
        paymentMethod,
        scheduledSlot: selectedSlotLabel,
        isGroupOrder,
      });
      if (ok) {
        setAwaitingPaymentConfirm(false);
        setCheckedOut(true);
        window.setTimeout(() => {
          setCheckedOut(false);
          onClose();
        }, 1400);
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handlePrimaryAction() {
    if (insufficientBalance || submitting) return;
    if (paymentMethod === 'qris' || paymentMethod === 'va') {
      setAwaitingPaymentConfirm(true);
      return;
    }
    void finalizeOrder();
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/25 backdrop-blur-[4px]"
          />

          <motion.aside
            initial={{ opacity: 0, x: 40, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            aria-label="Keranjang Pesanan"
            className="fixed top-4 right-4 bottom-4 z-50 flex w-[calc(100vw-2rem)] max-w-[392px] flex-col justify-between rounded-[32px] border border-white/60 bg-[#FAF6F1]/94 p-5 shadow-2xl backdrop-blur-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D0D0D] text-white">
                  <ShoppingBag className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-[15.5px] font-bold text-[#111111]">
                    Keranjang &amp; Pembayaran
                  </h2>
                  <p className="text-[10.5px] font-medium text-[#7A7571]">
                    {selectedAddress.branchName} • {selectedAddress.distanceKm} km
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setAwaitingPaymentConfirm(false);
                  onClose();
                }}
                aria-label="Tutup keranjang"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/60 bg-white/60 text-[#111111] transition-colors hover:bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="my-3.5 flex-1 space-y-3 overflow-y-auto pr-1">
              {checkedOut ? (
                <motion.div
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex h-full flex-col items-center justify-center py-12 text-center"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#0D0D0D] text-[#D4DEC8] shadow-xl">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <p className="mt-4 text-[16px] font-bold text-[#111111]">
                    Pesanan Diterima!
                  </p>
                  <p className="mt-1 text-[12px] text-[#6B6B6B]">
                    Membuka peta pelacakan kurir live &amp; menambah stempel daerah Nusantara Anda...
                  </p>
                </motion.div>
              ) : awaitingPaymentConfirm ? (
                <div className="space-y-3 rounded-[24px] border border-white/75 bg-white/75 p-4 text-center">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#0D0D0D] px-3 py-1 text-[10.5px] font-bold text-white">
                    {paymentMethod === 'qris' ? (
                      <>
                        <QrCode className="h-3.5 w-3.5" />
                        QRIS Nasional (Instan)
                      </>
                    ) : (
                      <>
                        <Building2 className="h-3.5 w-3.5" />
                        Virtual Account BCA
                      </>
                    )}
                  </span>

                  {paymentMethod === 'qris' ? (
                    <>
                      <QrisVisualSvg />
                      <p className="text-[11px] font-semibold text-[#4F4B47]">
                        Merchant: <strong>KULINER NUSANTARA ID</strong>
                      </p>
                    </>
                  ) : (
                    <div className="rounded-2xl border border-black/10 bg-[#FAF6F1] p-3.5">
                      <p className="text-[10.5px] text-[#6B6B6B]">Nomor Virtual Account</p>
                      <p className="mt-1 font-mono text-[17px] font-bold tracking-wider text-[#111111]">
                        8801 0812 3456 789
                      </p>
                    </div>
                  )}

                  <p className="text-[18px] font-extrabold text-[#111111]">
                    {formatRupiah(finalTotal)}
                  </p>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setAwaitingPaymentConfirm(false)}
                      className="flex-1 cursor-pointer rounded-full border border-black/15 bg-white py-2.5 text-[12px] font-semibold text-[#222222]"
                    >
                      Kembali
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void finalizeOrder()}
                      className="flex-1 cursor-pointer rounded-full bg-[#0D0D0D] py-2.5 text-[12px] font-semibold text-white"
                    >
                      {submitting ? 'Memproses...' : 'Konfirmasi Bayar'}
                    </button>
                  </div>
                </div>
              ) : items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/70 text-[#7A7571]">
                    <ShoppingBag className="h-6 w-6" />
                  </div>
                  <p className="mt-3 text-[14px] font-semibold text-[#222222]">
                    Keranjang masih kosong
                  </p>
                  <p className="mt-1 text-[12px] text-[#7A7571]">
                    Pilih hidangan Nusantara favorit atau minta saran AI Chef.
                  </p>
                </div>
              ) : (
                <>
                  {/* Delivery Address Quick Switch */}
                  <button
                    type="button"
                    onClick={onOpenAddressPicker}
                    className="flex w-full cursor-pointer items-center justify-between rounded-[18px] border border-white/70 bg-white/65 px-3 py-2 text-left transition-colors hover:bg-white"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <MapPin className="h-4 w-4 shrink-0 text-[#0D0D0D]" />
                      <div className="min-w-0">
                        <p className="truncate text-[11.5px] font-bold text-[#111111]">
                          Antar ke: {selectedAddress.label}
                        </p>
                        <p className="truncate text-[10px] text-[#6B6B6B]">
                          {selectedAddress.detail}
                        </p>
                      </div>
                    </div>
                    <span className="ml-2 shrink-0 text-[10.5px] font-bold text-[#0D0D0D] underline">
                      Ubah
                    </span>
                  </button>

                  {/* Cart Items */}
                  {items.map((item, idx) => {
                    const unitAddonPrice = item.addons.reduce(
                      (s, a) => s + a.price,
                      0
                    );
                    return (
                      <div
                        key={`${item.dish.id}-${item.spiceLevel}-${idx}`}
                        className="flex items-center gap-3 rounded-[20px] border border-white/65 bg-white/68 p-2.5 shadow-xs"
                      >
                        <img
                          src={item.dish.image}
                          alt={item.dish.name}
                          className="h-12 w-12 object-contain drop-shadow-md"
                        />
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-[13px] font-bold text-[#111111]">
                            {item.dish.name}
                          </h3>
                          <p className="truncate text-[10px] font-medium text-[#7A7571]">
                            {SPICE_LABEL[item.spiceLevel]}
                            {item.addons.length > 0
                              ? ` • +${item.addons.map((a) => a.name).join(', ')}`
                              : ''}
                          </p>
                          <p className="mt-0.5 text-[11.5px] font-bold text-[#111111]">
                            {formatRupiah(item.dish.price + unitAddonPrice)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 rounded-full bg-[#0D0D0D] p-1 text-white">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(idx, -1)}
                            aria-label={`Kurangi ${item.dish.name}`}
                            className="flex h-5.5 w-5.5 cursor-pointer items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-[16px] text-center text-[11.5px] font-bold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(idx, 1)}
                            aria-label={`Tambah ${item.dish.name}`}
                            className="flex h-5.5 w-5.5 cursor-pointer items-center justify-center rounded-full bg-white text-[#0D0D0D]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {/* Phase 4: Jadwal Pre-Order & Group Order */}
                  <div className="space-y-2 rounded-[18px] border border-white/65 bg-white/55 p-3">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-[11px] font-bold text-[#111111]">
                        <CalendarClock className="h-3.5 w-3.5" />
                        Jadwal Pengantaran
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsGroupOrder((g) => !g)}
                        className={`flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold transition-colors ${
                          isGroupOrder
                            ? 'bg-[#0D0D0D] text-[#D4DEC8]'
                            : 'bg-black/6 text-[#333333]'
                        }`}
                      >
                        <Users className="h-3 w-3" />
                        Rombongan {isGroupOrder ? '(-10%)' : ''}
                      </button>
                    </div>

                    <select
                      aria-label="Pilih jadwal pre-order"
                      value={scheduleId}
                      onChange={(e) => setScheduleId(e.target.value)}
                      className="w-full cursor-pointer rounded-xl border border-black/10 bg-white/85 px-2.5 py-1.5 text-[11px] font-semibold text-[#111111] focus:outline-none"
                    >
                      {PREORDER_SLOTS.map((slot) => (
                        <option key={slot.id} value={slot.id}>
                          {slot.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Phase 3: Metode Pembayaran (Dompet / QRIS / VA) */}
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'dompet', label: 'Dompet', icon: Wallet },
                        { id: 'qris', label: 'QRIS', icon: QrCode },
                        { id: 'va', label: 'VA Bank', icon: Building2 },
                      ] as const
                    ).map(({ id, label, icon: Icon }) => {
                      const active = paymentMethod === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setPaymentMethod(id)}
                          className={`flex cursor-pointer items-center justify-center gap-1 rounded-2xl border py-2 text-[11px] font-bold transition-all ${
                            active
                              ? 'border-[#0D0D0D] bg-[#0D0D0D] text-white shadow-sm'
                              : 'border-white/70 bg-white/60 text-[#333333] hover:bg-white'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Footer Totals & Checkout */}
            {items.length > 0 && !checkedOut && !awaitingPaymentConfirm && (
              <div className="space-y-2 border-t border-black/8 pt-3">
                {activeVoucher && (
                  <div className="flex items-center justify-between rounded-xl bg-[#D4DEC8]/60 px-3 py-1.5 text-[10.5px] font-semibold text-[#1B2B18]">
                    <span className="flex items-center gap-1">
                      <Tag className="h-3 w-3" />
                      {activeVoucher.code}
                      {isGroupOrder ? ' + Rombongan' : ''}
                    </span>
                    <span>
                      {totalDiscount > 0
                        ? `-${formatRupiah(totalDiscount)}`
                        : `Min. ${formatRupiah(activeVoucher.minSpend)}`}
                    </span>
                  </div>
                )}

                <div className="space-y-0.5 text-[11px] text-[#6B6B6B]">
                  <div className="flex justify-between">
                    <span>Ongkir ({selectedAddress.branchName})</span>
                    <span className="font-semibold text-[#111111]">
                      {deliveryFee === 0 ? 'Gratis!' : formatRupiah(deliveryFee)}
                    </span>
                  </div>
                  {paymentMethod === 'dompet' && (
                    <div className="flex justify-between">
                      <span>Saldo Dompet Rasa</span>
                      <span
                        className={`font-bold ${
                          insufficientBalance ? 'text-[#E5484D]' : 'text-[#111111]'
                        }`}
                      >
                        {formatRupiah(walletBalance)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-0.5">
                  <span className="text-[12.5px] font-medium text-[#6B6B6B]">
                    Total Bayar
                  </span>
                  <span className="text-[18px] font-bold text-[#111111]">
                    {formatRupiah(finalTotal)}
                  </span>
                </div>

                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={onClearCart}
                    aria-label="Kosongkan keranjang"
                    className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-2xl border border-black/10 bg-white/70 text-[#444444] transition-colors hover:bg-white hover:text-[#E5484D]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    disabled={insufficientBalance || submitting}
                    onClick={handlePrimaryAction}
                    className={`h-11 flex-1 rounded-full text-[12.5px] font-semibold text-white shadow-lg transition-opacity ${
                      insufficientBalance
                        ? 'cursor-not-allowed bg-[#7A7571]'
                        : 'cursor-pointer bg-[#0D0D0D] hover:opacity-90'
                    }`}
                  >
                    {insufficientBalance
                      ? 'Saldo Kurang'
                      : paymentMethod === 'qris'
                        ? 'Bayar via QRIS'
                        : paymentMethod === 'va'
                          ? 'Buat Virtual Account'
                          : 'Pesan Sekarang'}
                  </motion.button>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
