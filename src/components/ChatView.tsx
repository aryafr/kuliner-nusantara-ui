import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChefHat, Plus, Send, Sparkles } from 'lucide-react';
import { ADDONS, DISHES, formatRupiah } from '../data/menu';
import type { AddonItem, ChatMessage, DishItem, SpiceLevel } from '../types/food';

export interface ChatViewProps {
  messages: ChatMessage[];
  sending?: boolean;
  onSendMessage: (text: string) => void;
  onAddRecommendedToCart: (
    dish: DishItem,
    spiceLevel: SpiceLevel,
    addons: AddonItem[]
  ) => void;
}

const QUICK_REPLIES: { label: string; prompt: string }[] = [
  { label: 'Pedas < 40rb', prompt: 'Makan siang pedas di bawah 40rb' },
  { label: 'Rendah kalori', prompt: 'Menu diet rendah kalori' },
  { label: 'Khas Bali', prompt: 'Rekomendasi masakan Bali tanpa kacang' },
  { label: 'Minuman hangat', prompt: 'Rekomendasi minuman hangat rempah' },
];

/**
 * WhatsApp-style fixed-height AI Chef chat:
 * - Zero visible scrollbar (`.no-scrollbar`)
 * - Auto-scrolls smoothly to latest message / recommendation card
 * - Compact single-row quick-reply rail for maximum chat reading space
 */
export function ChatView({
  messages,
  sending = false,
  onSendMessage,
  onAddRecommendedToCart,
}: ChatViewProps) {
  const [draft, setDraft] = useState('');
  const threadRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = threadRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [messages.length]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || sending) return;
    onSendMessage(trimmed);
    setDraft('');
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      className="mt-3 flex min-h-0 flex-1 flex-col justify-between lg:mt-4 lg:h-[602px] lg:flex-none"
    >
      {/* AI Chef Header */}
      <div className="flex shrink-0 items-center gap-3 rounded-[20px] border border-white/65 bg-white/55 p-3">
        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#182820] text-white">
          <ChefHat className="h-5 w-5" />
          <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-white" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h2 className="font-editorial truncate text-[15px] font-bold text-[#182820]">
              AI Chef LokaRasa
            </h2>
            <span className="flex shrink-0 items-center gap-0.5 rounded-full bg-[#182820] px-1.5 py-0.5 text-[9px] font-bold text-[#D1DFCE]">
              <Sparkles className="h-2.5 w-2.5 text-[#D99B52]" />
              AI
            </span>
          </div>
          <p className="truncate text-[10.5px] font-medium text-[#6C6760]">
            Rekomendasi budget, kalori &amp; langsung ke keranjang
          </p>
        </div>
      </div>

      {/* WhatsApp-style Auto-Scrolling Thread (No Visible Scrollbar) */}
      <div
        ref={threadRef}
        className="no-scrollbar my-3 flex-1 space-y-2.5 overflow-y-auto"
      >
        {messages.map((msg) => {
          const recDish = msg.recommendation
            ? DISHES.find((d) => d.id === msg.recommendation?.dishId)
            : null;
          const recAddons = msg.recommendation
            ? ADDONS.filter((a) => msg.recommendation?.addonIds.includes(a.id))
            : [];

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.sender === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[88%] rounded-[18px] px-3.5 py-2.5 text-[11.5px] leading-relaxed ${
                  msg.sender === 'user'
                    ? 'rounded-br-[4px] bg-[#182820] text-white'
                    : 'rounded-bl-[4px] border border-white/70 bg-white/72 text-[#1A221D]'
                }`}
              >
                {msg.text}

                {/* Interactive One-Click Cart Recommendation Card */}
                {recDish && msg.recommendation && (
                  <div className="mt-2.5 rounded-[14px] border border-black/8 bg-white/90 p-2.5 shadow-xs">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={recDish.image}
                        alt={recDish.name}
                        className="h-11 w-11 object-contain drop-shadow-sm"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-editorial truncate text-[12.5px] font-bold text-[#182820]">
                          {recDish.name}
                        </p>
                        <p className="truncate text-[9.5px] font-medium text-[#6C6760]">
                          {msg.recommendation.reason}
                        </p>
                        <p className="text-[11px] font-extrabold text-[#182820]">
                          {formatRupiah(
                            recDish.price +
                              recAddons.reduce((s, a) => s + a.price, 0)
                          )}
                        </p>
                      </div>
                    </div>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() =>
                        onAddRecommendedToCart(
                          recDish,
                          msg.recommendation!.spiceLevel,
                          recAddons
                        )
                      }
                      className="mt-2 flex w-full cursor-pointer items-center justify-center gap-1 rounded-full bg-[#C86D3B] py-1.5 text-[10.5px] font-bold text-white shadow-xs transition-opacity hover:opacity-92"
                    >
                      <Plus className="h-3 w-3" />
                      Tambah ke Keranjang
                      {recAddons.length > 0 ? ` (+${recAddons[0].name})` : ''}
                    </motion.button>
                  </div>
                )}
              </div>
              <span className="mt-0.5 px-1 text-[9.5px] text-[#7A7571]">
                {msg.time}
              </span>
            </div>
          );
        })}
      </div>

      {/* Compact 2x2 Quick Replies (All 4 fully visible on desktop & mobile, zero clipping) */}
      <div className="shrink-0 space-y-2">
        <div className="grid grid-cols-2 gap-1.5">
          {QUICK_REPLIES.map((item) => (
            <button
              key={item.label}
              type="button"
              disabled={sending}
              onClick={() => onSendMessage(item.prompt)}
              className="truncate cursor-pointer rounded-full border border-white/70 bg-white/65 px-2.5 py-1 text-center text-[10px] font-semibold text-[#182820] transition-colors hover:bg-[#182820] hover:text-white"
            >
              {item.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 rounded-full border border-white/75 bg-white/72 py-1.5 pr-1.5 pl-4"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Minta saran AI Chef LokaRasa..."
            className="min-w-0 flex-1 bg-transparent text-[12px] text-[#182820] placeholder-[#7A7571] focus:outline-none"
          />
          <motion.button
            type="submit"
            disabled={sending}
            whileTap={{ scale: 0.9 }}
            aria-label="Kirim pesan"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#182820] text-white disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
          </motion.button>
        </form>
      </div>
    </motion.div>
  );
}
