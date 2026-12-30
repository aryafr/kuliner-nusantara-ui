import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Database, KeyRound, LogOut, Mail, ShieldCheck, User, X } from 'lucide-react';
import type { UserProfile } from '../types/food';

export interface AuthModalProps {
  open: boolean;
  user: UserProfile;
  storageMode: 'neon-postgres' | 'local-persistent';
  onRequestOtp: (email: string, name?: string) => Promise<{ devOtpPreview: string }>;
  onVerifyOtp: (email: string, code: string) => Promise<void>;
  onLogout: () => Promise<void>;
  onClose: () => void;
}

export function AuthModal({
  open,
  user,
  storageMode,
  onRequestOtp,
  onVerifyOtp,
  onLogout,
  onClose,
}: AuthModalProps) {
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState(user.isAuthenticated ? user.email : '');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState('');
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await onRequestOtp(email, name);
      setDevOtpHint(res.devOtpPreview);
      setOtp(res.devOtpPreview);
      setStep('otp');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim OTP');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await onVerifyOtp(email, otp);
      setStep('email');
      setDevOtpHint(null);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OTP tidak valid');
    } finally {
      setLoading(false);
    }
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
            aria-label="Akun dan Autentikasi"
            className="fixed top-1/2 left-1/2 z-50 w-[calc(100vw-2.5rem)] max-w-[390px] -translate-x-1/2 -translate-y-1/2 rounded-[32px] border border-white/65 bg-[#FAF6F1]/95 p-6 shadow-2xl backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D0D0D] text-white">
                  <ShieldCheck className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h2 className="text-[15.5px] font-bold text-[#111111]">
                    {user.isAuthenticated ? 'Akun Terverifikasi' : 'Masuk Email OTP'}
                  </h2>
                  <p className="flex items-center gap-1 text-[10.5px] font-medium text-[#7A7571]">
                    <Database className="h-3 w-3" />
                    {storageMode === 'neon-postgres'
                      ? 'Terhubung: Neon Lakebase Postgres'
                      : 'Portfolio Demo • Tersimpan di Browser'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup modal akun"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/60 bg-white/70 text-[#111111] hover:bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {user.isAuthenticated ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-[22px] border border-white/70 bg-white/70 p-4">
                  <p className="text-[14px] font-bold text-[#111111]">{user.name}</p>
                  <p className="text-[12px] text-[#6B6B6B]">{user.email}</p>
                  <p className="mt-2 inline-block rounded-full bg-[#0D0D0D] px-2.5 py-0.5 text-[10px] font-semibold text-[#D4DEC8]">
                    {user.tier} • {user.loyaltyPoints} Poin
                  </p>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    await onLogout();
                    onClose();
                  }}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-black/15 bg-white py-2.5 text-[12.5px] font-semibold text-[#E5484D] hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" />
                  Keluar dari Akun
                </button>
              </div>
            ) : step === 'email' ? (
              <form onSubmit={handleSendOtp} className="mt-5 space-y-3">
                <div>
                  <label className="flex items-center gap-1 text-[11px] font-semibold text-[#4F4B47]">
                    <User className="h-3 w-3" />
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Budi Nusantara"
                    className="mt-1 w-full rounded-2xl border border-white/80 bg-white/80 px-3.5 py-2.5 text-[12.5px] text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1 text-[11px] font-semibold text-[#4F4B47]">
                    <Mail className="h-3 w-3" />
                    Alamat Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="mt-1 w-full rounded-2xl border border-white/80 bg-white/80 px-3.5 py-2.5 text-[12.5px] text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
                  />
                </div>

                {error && <p className="text-[11px] font-semibold text-[#E5484D]">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full cursor-pointer rounded-full bg-[#0D0D0D] py-3 text-[12.5px] font-semibold text-white shadow-lg transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {loading ? 'Mengirim OTP...' : 'Kirim Kode OTP'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerify} className="mt-5 space-y-3">
                <div className="rounded-2xl bg-[#D4DEC8]/65 px-3.5 py-2.5 text-[11px] font-medium text-[#1D321B]">
                  Kode OTP dikirim ke <strong>{email}</strong>.
                  {devOtpHint && (
                    <span className="mt-1 block font-bold">
                      Pratinjau Dev OTP: <code className="rounded bg-white/80 px-1.5 py-0.5">{devOtpHint}</code>
                    </span>
                  )}
                </div>

                <div>
                  <label className="flex items-center gap-1 text-[11px] font-semibold text-[#4F4B47]">
                    <KeyRound className="h-3 w-3" />
                    Masukkan 6 Digit OTP
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="123456"
                    className="mt-1 w-full rounded-2xl border border-white/80 bg-white/85 px-3.5 py-2.5 text-center font-mono text-[16px] font-bold tracking-[0.3em] text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
                  />
                </div>

                {error && <p className="text-[11px] font-semibold text-[#E5484D]">{error}</p>}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStep('email')}
                    className="flex-1 cursor-pointer rounded-full border border-black/15 bg-white/75 py-2.5 text-[12px] font-semibold text-[#222222]"
                  >
                    Ubah Email
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 cursor-pointer rounded-full bg-[#0D0D0D] py-2.5 text-[12px] font-semibold text-white"
                  >
                    {loading ? 'Memverifikasi...' : 'Verifikasi'}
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
