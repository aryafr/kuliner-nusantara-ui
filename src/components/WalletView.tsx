import { motion } from 'framer-motion';
import { CheckCircle2, Plus, ReceiptText, Sparkles, Tag, Wallet } from 'lucide-react';
import { formatRupiah } from '../data/menu';
import type { OrderRecord, PromoVoucher } from '../types/food';

export interface WalletViewProps {
  balance: number;
  onTopUp: (amount: number) => void;
  vouchers: PromoVoucher[];
  activeVoucher: PromoVoucher | null;
  onSelectVoucher: (voucher: PromoVoucher | null) => void;
  orders: OrderRecord[];
}

export function WalletView({
  balance,
  onTopUp,
  vouchers,
  activeVoucher,
  onSelectVoucher,
  orders,
}: WalletViewProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      className="no-scrollbar mt-3 flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto lg:mt-4 lg:h-[602px] lg:flex-none lg:gap-4"
    >
      <div>
        <h2 className="text-[21px] font-bold tracking-[-0.025em] text-[#111111]">
          Dompet Rasa
        </h2>
        <p className="text-[11.5px] font-medium text-[#7A7571]">
          Saldo QRIS &amp; Voucher Kuliner Nusantara
        </p>
      </div>

      {/* Deep Pandan Balance Card */}
      <div className="relative overflow-hidden rounded-[24px] bg-[#182820] p-4.5 text-white shadow-[0_18px_32px_-10px_rgba(24,40,32,0.45)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-white/10 blur-2xl"
        />
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[11px] font-medium text-white/70">
            <Wallet className="h-3.5 w-3.5" />
            Saldo Aktif
          </span>
          <span className="rounded-full bg-white/12 px-2.5 py-0.5 text-[10px] font-semibold text-[#D4DEC8]">
            QRIS Ready
          </span>
        </div>

        <p className="mt-2 text-[23px] font-bold tracking-[-0.02em]">
          {formatRupiah(balance)}
        </p>

        <div className="mt-3.5 flex items-center gap-2">
          {[50000, 100000].map((amt) => (
            <motion.button
              key={amt}
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => onTopUp(amt)}
              className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-full bg-white/14 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-white/24"
            >
              <Plus className="h-3 w-3" />
              {amt === 50000 ? 'Rp 50rb' : 'Rp 100rb'}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Promo Vouchers */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[12.5px] font-bold text-[#111111]">
            <Tag className="h-3.5 w-3.5" />
            Voucher Hemat
          </span>
          {activeVoucher && (
            <button
              type="button"
              onClick={() => onSelectVoucher(null)}
              className="cursor-pointer text-[10.5px] font-semibold text-[#7A7571] underline hover:text-black"
            >
              Lepas
            </button>
          )}
        </div>

        <div className="space-y-2">
          {vouchers.map((v) => {
            const isSelected = activeVoucher?.code === v.code;
            return (
              <motion.button
                key={v.code}
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => onSelectVoucher(isSelected ? null : v)}
                className={`flex w-full cursor-pointer items-center justify-between rounded-[18px] border px-3.5 py-2.5 text-left transition-all ${
                  isSelected
                    ? 'border-[#182820] bg-[#182820] text-white shadow-md'
                    : 'border-white/60 bg-white/50 text-[#182820] hover:bg-white/75'
                }`}
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="h-3 w-3 text-[#D99B52]" />
                    <span className="text-[12px] font-bold">{v.title}</span>
                  </div>
                  <p
                    className={`mt-0.5 text-[10px] ${
                      isSelected ? 'text-white/75' : 'text-[#6B6B6B]'
                    }`}
                  >
                    Kode: {v.code} • Min. {formatRupiah(v.minSpend)}
                  </p>
                </div>

                {isSelected ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D4DEC8]" />
                ) : (
                  <span className="rounded-full bg-[#0D0D0D]/8 px-2.5 py-1 text-[10px] font-bold">
                    Pakai
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Recent Transactions */}
      <div>
        <span className="mb-2 flex items-center gap-1.5 text-[12.5px] font-bold text-[#111111]">
          <ReceiptText className="h-3.5 w-3.5" />
          Transaksi Terakhir
        </span>
        {orders.length === 0 ? (
          <div className="rounded-[18px] border border-white/55 bg-white/40 px-3.5 py-3 text-[11px] text-[#7A7571]">
            Belum ada transaksi. Checkout pesanan dari keranjang untuk melihat riwayat.
          </div>
        ) : (
          <div className="no-scrollbar max-h-[130px] space-y-1.5 overflow-y-auto">
            {orders.slice(0, 3).map((ord) => (
              <div
                key={ord.id}
                className="flex items-center justify-between rounded-[16px] border border-white/55 bg-white/48 px-3 py-2 text-[11px]"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold text-[#111111]">
                    {ord.items.map((i) => i.dish.name).join(', ')}
                  </p>
                  <p className="text-[10px] text-[#7A7571]">{ord.createdAt}</p>
                </div>
                <span className="ml-2 shrink-0 font-bold text-[#111111]">
                  -{formatRupiah(ord.total)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
