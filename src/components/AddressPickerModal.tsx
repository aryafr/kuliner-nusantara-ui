import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, MapPin, Navigation, Plus, Store, X } from 'lucide-react';
import { formatRupiah } from '../data/menu';
import type { DeliveryAddress } from '../types/food';

export interface AddressPickerModalProps {
  open: boolean;
  addresses: DeliveryAddress[];
  onSelect: (addressId: string) => void;
  onAddAddress: (payload: {
    label: string;
    detail: string;
    branchName: string;
    distanceKm: number;
    deliveryFee: number;
  }) => void;
  onClose: () => void;
}

const BRANCH_OPTIONS = [
  { name: 'Dapur Kemang', km: 2.2, fee: 9000 },
  { name: 'Dapur Senopati', km: 1.8, fee: 7000 },
  { name: 'Dapur Menteng', km: 3.1, fee: 11000 },
  { name: 'Dapur BSD Serpong', km: 4.0, fee: 13000 },
];

export function AddressPickerModal({
  open,
  addresses,
  onSelect,
  onAddAddress,
  onClose,
}: AddressPickerModalProps) {
  const [adding, setAdding] = useState(false);
  const [label, setLabel] = useState('');
  const [detail, setDetail] = useState('');
  const [branchIdx, setBranchIdx] = useState(0);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!label.trim() || !detail.trim()) return;
    const branch = BRANCH_OPTIONS[branchIdx];
    onAddAddress({
      label: label.trim(),
      detail: detail.trim(),
      branchName: branch.name,
      distanceKm: branch.km,
      deliveryFee: branch.fee,
    });
    setLabel('');
    setDetail('');
    setAdding(false);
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
            className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[4px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            role="dialog"
            aria-label="Pilih Alamat dan Cabang Dapur"
            className="fixed top-1/2 left-1/2 z-50 w-[calc(100vw-2.5rem)] max-w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-[32px] border border-white/65 bg-[#FAF6F1]/94 p-6 shadow-2xl backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D0D0D] text-white">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-[15.5px] font-bold text-[#111111]">
                    Alamat &amp; Cabang Terdekat
                  </h2>
                  <p className="text-[11px] font-medium text-[#7A7571]">
                    Ongkir otomatis sesuai jarak dapur
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup alamat"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/60 bg-white/70 text-[#111111] hover:bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!adding ? (
              <div className="mt-4 space-y-2.5">
                {addresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => {
                      onSelect(addr.id);
                      onClose();
                    }}
                    className={`flex w-full cursor-pointer items-start justify-between gap-3 rounded-[20px] border p-3.5 text-left transition-all ${
                      addr.isSelected
                        ? 'border-[#0D0D0D] bg-[#0D0D0D] text-white shadow-lg'
                        : 'border-white/70 bg-white/65 text-[#111111] hover:bg-white'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-bold">{addr.label}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[9.5px] font-semibold ${
                            addr.isSelected
                              ? 'bg-white/15 text-[#D4DEC8]'
                              : 'bg-black/6 text-[#555555]'
                          }`}
                        >
                          {addr.distanceKm} km
                        </span>
                      </div>
                      <p
                        className={`mt-1 text-[11px] leading-snug ${
                          addr.isSelected ? 'text-white/80' : 'text-[#6B6B6B]'
                        }`}
                      >
                        {addr.detail}
                      </p>
                      <div
                        className={`mt-2 flex items-center gap-3 text-[10.5px] font-semibold ${
                          addr.isSelected ? 'text-[#D4DEC8]' : 'text-[#222222]'
                        }`}
                      >
                        <span className="flex items-center gap-1">
                          <Store className="h-3 w-3" />
                          {addr.branchName}
                        </span>
                        <span>Ongkir {formatRupiah(addr.deliveryFee)}</span>
                      </div>
                    </div>

                    {addr.isSelected && (
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[#0D0D0D]">
                        <Check className="h-3.5 w-3.5" strokeWidth={2.6} />
                      </span>
                    )}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setAdding(true)}
                  className="mt-2 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-dashed border-black/20 bg-white/55 py-2.5 text-[12px] font-semibold text-[#111111] transition-colors hover:bg-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Tambah Alamat Baru
                </button>
              </div>
            ) : (
              <form onSubmit={handleSave} className="mt-4 space-y-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#4F4B47]">
                    Label Alamat (contoh: Studio / Kos)
                  </label>
                  <input
                    type="text"
                    required
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder="Studio Menteng"
                    className="mt-1 w-full rounded-2xl border border-white/75 bg-white/80 px-3.5 py-2 text-[12.5px] text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#4F4B47]">
                    Alamat Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={detail}
                    onChange={(e) => setDetail(e.target.value)}
                    placeholder="Jl. Cikini Raya No. 12, Jakarta Pusat"
                    className="mt-1 w-full rounded-2xl border border-white/75 bg-white/80 px-3.5 py-2 text-[12.5px] text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1 text-[11px] font-semibold text-[#4F4B47]">
                    <Navigation className="h-3 w-3" />
                    Pilih Cabang Dapur Terdekat
                  </label>
                  <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                    {BRANCH_OPTIONS.map((b, idx) => (
                      <button
                        key={b.name}
                        type="button"
                        onClick={() => setBranchIdx(idx)}
                        className={`cursor-pointer rounded-2xl border px-2.5 py-2 text-left text-[10.5px] transition-colors ${
                          branchIdx === idx
                            ? 'border-[#0D0D0D] bg-[#0D0D0D] text-white'
                            : 'border-white/70 bg-white/70 text-[#222222]'
                        }`}
                      >
                        <p className="font-bold">{b.name}</p>
                        <p className="opacity-75">
                          {b.km} km • {formatRupiah(b.fee)}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setAdding(false)}
                    className="flex-1 cursor-pointer rounded-full border border-black/15 bg-white/70 py-2.5 text-[12px] font-semibold text-[#222222]"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 cursor-pointer rounded-full bg-[#0D0D0D] py-2.5 text-[12px] font-semibold text-white"
                  >
                    Simpan Alamat
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
