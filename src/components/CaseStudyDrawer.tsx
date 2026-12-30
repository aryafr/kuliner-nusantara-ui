import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Code2,
  Copy,
  ExternalLink,
  Globe,
  Layers,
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
  { name: 'Warm Peach', hex: '#F5D8C8', role: 'Mesh Top-Left Glow' },
  { name: 'Soft Cream', hex: '#F3EFEA', role: 'Glass Surface Base' },
  { name: 'Muted Sage', hex: '#D4DEC8', role: 'Mesh Bottom-Right' },
  { name: 'Obsidian Matte', hex: '#0D0D0D', role: 'Primary CTA & Dock' },
  { name: 'Sage Night', hex: '#141917', role: 'Dark Ambient Backdrop' },
];

const TECH_STACK = [
  'React 19',
  'TypeScript',
  'Tailwind CSS v4',
  'Framer Motion',
  'Vite',
  'Lucide Icons',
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
            className="fixed top-4 right-4 bottom-4 z-50 flex w-[calc(100vw-2rem)] max-w-[396px] flex-col justify-between rounded-[32px] border border-white/65 bg-[#FAF6F1]/95 p-6 shadow-2xl backdrop-blur-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#0D0D0D] px-2.5 py-0.5 text-[9.5px] font-bold tracking-wide text-[#D4DEC8] uppercase">
                  <Sparkles className="h-2.5 w-2.5" />
                  UI/UX Case Study
                </span>
                <h2 className="mt-2 text-[18px] font-bold tracking-[-0.02em] text-[#111111]">
                  Kuliner Nusantara
                </h2>
                <p className="text-[11.5px] font-medium text-[#6B6B6B]">
                  Frosted Glassmorphism &amp; 2.5D Motion Portfolio
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup Design System"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/65 bg-white/75 text-[#111111] hover:bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="my-4 flex-1 space-y-4 overflow-y-auto pr-1">
              {/* Overview */}
              <p className="rounded-[20px] border border-white/75 bg-white/65 p-3.5 text-[11.5px] leading-relaxed text-[#4A4643]">
                Eksplorasi desain antarmuka kuliner Indonesia dengan kartu kaca
                buram (<code className="rounded bg-black/6 px-1">overflow-visible</code>),
                34 aset fotografi studio <em>top-down</em> berpotongan melingkar
                presisi, transisi <em>shared-element hero morph</em>, serta alur
                pemesanan interaktif penuh di sisi klien.
              </p>

              {/* Color Palette */}
              <div>
                <h3 className="mb-2 flex items-center gap-1.5 text-[12px] font-bold text-[#111111]">
                  <Palette className="h-3.5 w-3.5" />
                  Palet Warna (Klik untuk Salin HEX)
                </h3>
                <div className="grid grid-cols-1 gap-1.5">
                  {PALETTE.map((swatch) => {
                    const copied = copiedHex === swatch.hex;
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        onClick={() => handleCopyHex(swatch.hex)}
                        className="flex cursor-pointer items-center justify-between rounded-[16px] border border-white/75 bg-white/65 px-3 py-2 text-left transition-colors hover:bg-white"
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-7 w-7 rounded-xl border border-black/10 shadow-xs"
                            style={{ backgroundColor: swatch.hex }}
                          />
                          <div>
                            <p className="text-[11.5px] font-bold text-[#111111]">
                              {swatch.name}
                            </p>
                            <p className="text-[9.5px] text-[#7A7571]">
                              {swatch.role}
                            </p>
                          </div>
                        </div>

                        <span className="flex items-center gap-1 rounded-full bg-black/6 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#222222]">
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
                  <span className="flex items-center gap-1 text-[11px] font-bold text-[#111111]">
                    <Type className="h-3.5 w-3.5" />
                    Tipografi
                  </span>
                  <p className="mt-1.5 text-[15px] font-bold tracking-tight text-[#111111]">
                    Plus Jakarta
                  </p>
                  <p className="text-[10px] text-[#6B6B6B]">
                    Geometric Sans • 400 / 600 / 700
                  </p>
                </div>

                <div className="rounded-[18px] border border-white/75 bg-white/65 p-3">
                  <span className="flex items-center gap-1 text-[11px] font-bold text-[#111111]">
                    <Layers className="h-3.5 w-3.5" />
                    Fisika Gerak
                  </span>
                  <p className="mt-1.5 text-[13px] font-bold text-[#111111]">
                    Spring 260/22
                  </p>
                  <p className="text-[10px] text-[#6B6B6B]">
                    layoutId Morph &amp; 2.5D Parallax
                  </p>
                </div>
              </div>

              {/* Tech Stack */}
              <div>
                <h3 className="mb-2 flex items-center gap-1.5 text-[12px] font-bold text-[#111111]">
                  <Code2 className="h-3.5 w-3.5" />
                  Tech Stack
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {TECH_STACK.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-white/75 bg-white/70 px-2.5 py-1 text-[10.5px] font-semibold text-[#222222]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer Author & Links */}
            <div className="space-y-2 border-t border-black/8 pt-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[12.5px] font-bold text-[#111111]">
                    Dirancang &amp; Dibangun oleh Arya
                  </p>
                  <p className="text-[10px] text-[#7A7571]">
                    UI/UX Engineer &amp; Creative Frontend
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href="https://github.com/aryafr/kuliner-nusantara-ui"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-full bg-[#0D0D0D] py-2 text-[11.5px] font-semibold text-white transition-opacity hover:opacity-90"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  Source Code
                </a>
                <a
                  href="https://github.com/aryafr"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-full border border-black/12 bg-white/80 py-2 text-[11.5px] font-semibold text-[#111111] transition-colors hover:bg-white"
                >
                  <Globe className="h-3.5 w-3.5" />
                  Profil GitHub
                  <ExternalLink className="h-3 w-3 opacity-60" />
                </a>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
