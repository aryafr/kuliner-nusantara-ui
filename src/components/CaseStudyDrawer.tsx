import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Code2,
  Compass,
  Copy,
  ExternalLink,
  Layers,
  Mail,
  MessageCircle,
  Palette,
  Sparkles,
  Type,
  X,
} from 'lucide-react';

export interface CaseStudyDrawerProps {
  open: boolean;
  onClose: () => void;
}

const PALETTE = [
  { name: 'Deep Pandan', hex: '#182820', role: 'Primary Action & Navigation' },
  { name: 'Terracotta Kunyit', hex: '#C86D3B', role: 'Spice Accent & Origin Pin' },
  { name: 'Gula Aren Gold', hex: '#D99B52', role: 'Rempah Bar & Badge' },
  { name: 'Soft Cream', hex: '#F4EFE7', role: 'Frosted Glass Surface' },
  { name: 'Malam Pandan', hex: '#111915', role: 'Dark Ambient Backdrop' },
];

const DEMO_HIGHLIGHTS = [
  {
    step: '01',
    title: 'Warm Rempah ↔ Malam Pandan',
    desc: 'Ubah suasana latar siang/malam di bar atas.',
  },
  {
    step: '02',
    title: 'Mode Interaktif & Hero Morph',
    desc: 'Klik menu untuk transisi piring mulus + parallax 2.5D.',
  },
  {
    step: '03',
    title: 'AI Chef → Keranjang Instan',
    desc: 'Buka tab Chat & minta saran budget/pedas/diet.',
  },
  {
    step: '04',
    title: 'QRIS Checkout → Lacak Kurir Live',
    desc: 'Coba pembayaran QRIS & simulasi peta pengantaran.',
  },
];

const TECH_STACK = [
  'React 19',
  'TypeScript',
  'Tailwind CSS v4',
  'Framer Motion',
  'Vite',
  'WebP Alpha Pipeline',
  'GitHub Pages',
];

export function CaseStudyDrawer({ open, onClose }: CaseStudyDrawerProps) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  function handleCopyHex(hex: string) {
    void navigator.clipboard?.writeText(hex);
    setCopiedHex(hex);
    window.setTimeout(() => {
      setCopiedHex((curr) => (curr === hex ? null : curr));
    }, 1500);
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
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[4px]"
          />

          <motion.aside
            initial={{ opacity: 0, x: 40, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            aria-label="Design System dan Case Study"
            className="fixed top-4 right-4 bottom-4 z-50 flex w-[calc(100vw-2rem)] max-w-[404px] flex-col justify-between rounded-[32px] border border-white/65 bg-[#FAF6F1]/95 p-5.5 shadow-2xl backdrop-blur-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#182820] px-2.5 py-0.5 text-[9.5px] font-bold tracking-wide text-[#D1DFCE] uppercase">
                  <Sparkles className="h-2.5 w-2.5 text-[#D99B52]" />
                  UI/UX Case Study
                </span>
                <h2 className="font-editorial mt-1.5 text-[22px] font-bold tracking-[-0.02em] text-[#182820]">
                  LokaRasa<span className="text-[#C86D3B]">.</span>
                </h2>
                <p className="text-[11px] font-medium text-[#6C6760]">
                  Modern Heritage Glassmorphism &amp; 2.5D Motion
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup Design System"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/65 bg-white/75 text-[#182820] hover:bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="my-3.5 flex-1 space-y-4 overflow-y-auto pr-1">
              {/* Interactive Demo Guide */}
              <div className="rounded-[20px] border border-[#182820]/10 bg-[#182820]/[0.04] p-3.5">
                <h3 className="mb-2 flex items-center gap-1.5 text-[11.5px] font-bold text-[#182820]">
                  <Compass className="h-3.5 w-3.5 text-[#C86D3B]" />
                  Yang Bisa Dicoba di Demo Ini
                </h3>
                <div className="space-y-2">
                  {DEMO_HIGHLIGHTS.map((item) => (
                    <div key={item.step} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#182820] text-[9px] font-bold text-[#D1DFCE]">
                        {item.step}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-[#182820]">
                          {item.title}
                        </p>
                        <p className="text-[10px] leading-snug text-[#64605A]">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Color Palette */}
              <div>
                <h3 className="mb-2 flex items-center gap-1.5 text-[11.5px] font-bold text-[#182820]">
                  <Palette className="h-3.5 w-3.5 text-[#C86D3B]" />
                  Palet Warna Rempah (Klik untuk Salin)
                </h3>
                <div className="grid grid-cols-1 gap-1.5">
                  {PALETTE.map((swatch) => {
                    const copied = copiedHex === swatch.hex;
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        onClick={() => handleCopyHex(swatch.hex)}
                        className="flex cursor-pointer items-center justify-between rounded-[15px] border border-white/75 bg-white/65 px-3 py-1.5 text-left transition-colors hover:bg-white"
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-6 w-6 rounded-lg border border-black/10 shadow-xs"
                            style={{ backgroundColor: swatch.hex }}
                          />
                          <div>
                            <p className="text-[11px] font-bold text-[#182820]">
                              {swatch.name}
                            </p>
                            <p className="text-[9.5px] text-[#7A7571]">
                              {swatch.role}
                            </p>
                          </div>
                        </div>

                        <span className="flex items-center gap-1 rounded-full bg-black/6 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#182820]">
                          {copied ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-600" />
                              Disalin
                            </>
                          ) : (
                            <>
                              <Copy className="h-2.5 w-2.5 opacity-60" />
                              {swatch.hex}
                            </>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Typography & Motion Spec */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-[18px] border border-white/75 bg-white/65 p-3">
                  <span className="flex items-center gap-1 text-[10.5px] font-bold text-[#182820]">
                    <Type className="h-3.5 w-3.5 text-[#C86D3B]" />
                    Tipografi
                  </span>
                  <p className="font-editorial mt-1 text-[15.5px] font-bold tracking-tight text-[#182820]">
                    Fraunces
                  </p>
                  <p className="text-[9.5px] text-[#6B6B6B]">
                    + Plus Jakarta Sans UI
                  </p>
                </div>

                <div className="rounded-[18px] border border-white/75 bg-white/65 p-3">
                  <span className="flex items-center gap-1 text-[10.5px] font-bold text-[#182820]">
                    <Layers className="h-3.5 w-3.5 text-[#C86D3B]" />
                    Fisika Gerak
                  </span>
                  <p className="mt-1 text-[13px] font-bold text-[#182820]">
                    Spring 260/22
                  </p>
                  <p className="text-[9.5px] text-[#6B6B6B]">
                    layoutId &amp; 2.5D Parallax
                  </p>
                </div>
              </div>

              {/* Tech Stack */}
              <div>
                <h3 className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-bold text-[#182820]">
                  <Code2 className="h-3.5 w-3.5 text-[#C86D3B]" />
                  Tech Stack
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {TECH_STACK.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-white/75 bg-white/70 px-2.5 py-1 text-[10px] font-semibold text-[#182820]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer Author & Direct Contact Links */}
            <div className="space-y-2.5 border-t border-black/8 pt-3.5">
              <div>
                <p className="text-[12.5px] font-bold text-[#182820]">
                  Arya Fathul Ramadhan
                </p>
                <p className="text-[10px] font-medium text-[#7A7571]">
                  Full-Stack &amp; UI/UX Engineer • Design, Build &amp; Deploy
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href="https://www.linkedin.com/in/aryafathulramadhan/"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-full bg-[#182820] py-2 text-[11px] font-semibold text-white transition-opacity hover:opacity-90"
                >
                  <span>LinkedIn</span>
                  <ExternalLink className="h-3 w-3 opacity-80" />
                </a>

                <a
                  href="https://wa.me/6282220788248?text=Halo%20Arya%2C%20saya%20tertarik%20setelah%20melihat%20demo%20portofolio%20LokaRasa!"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-full bg-[#C86D3B] py-2 text-[11px] font-semibold text-white transition-opacity hover:opacity-90"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>WhatsApp</span>
                </a>

                <a
                  href="mailto:aryafr4@gmail.com"
                  className="flex items-center justify-center gap-1.5 rounded-full border border-black/12 bg-white/80 py-1.5 text-[11px] font-semibold text-[#182820] transition-colors hover:bg-white"
                >
                  <Mail className="h-3.5 w-3.5 text-[#C86D3B]" />
                  <span>Email</span>
                </a>

                <a
                  href="https://github.com/aryafr/kuliner-nusantara-ui"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-full border border-black/12 bg-white/80 py-1.5 text-[11px] font-semibold text-[#182820] transition-colors hover:bg-white"
                >
                  <Code2 className="h-3.5 w-3.5 text-[#182820]" />
                  <span>Source Code</span>
                </a>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
