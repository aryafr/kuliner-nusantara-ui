import { useState } from 'react';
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

const QUICK_REPLIES = [
  'Makan siang pedas di bawah 40rb',
  'Menu diet rendah kalori',
  'Rekomendasi masakan Bali tanpa kacang',
];

export function ChatView({
  messages,
  sending = false,
  onSendMessage,
  onAddRecommendedToCart,
}: ChatViewProps) {
  const [draft, setDraft] = useState('');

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
      className="mt-3 flex min-h-0 flex-1 flex-col justify-between lg:mt-4 lg:h-[485px] lg:flex-none"
    >
      {/* AI Chef Header */}
      <div className="flex items-center gap-3 rounded-[20px] border border-white/60 bg-white/52 p-3">
        <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#0D0D0D] text-white">
          <ChefHat className="h-5 w-5" />
          <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-white" />
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <h2 className="text-[14px] font-bold text-[#111111]">
              AI Chef Nusantara
            </h2>
            <span className="flex items-center gap-0.5 rounded-full bg-[#0D0D0D] px-1.5 py-0.5 text-[9px] font-bold text-[#D4DEC8]">
              <Sparkles className="h-2.5 w-2.5" />
              AI
            </span>
          </div>
          <p className="text-[10.5px] font-medium text-[#6B6B6B]">
            Paham budget, kalori, alergi &amp; langsung isi keranjang
          </p>
        </div>
      </div>

      {/* Chat Thread */}
      <div className="my-3 flex-1 space-y-2.5 overflow-y-auto pr-1">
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
                className={`max-w-[88%] rounded-[18px] px-3.5 py-2 text-[11.5px] leading-relaxed ${
                  msg.sender === 'user'
                    ? 'rounded-br-[4px] bg-[#0D0D0D] text-white'
                    : 'rounded-bl-[4px] border border-white/65 bg-white/68 text-[#1A1A1A]'
                }`}
              >
                {msg.text}

                {/* Interactive One-Click Cart Recommendation Card */}
                {recDish && msg.recommendation && (
                  <div className="mt-2.5 rounded-[14px] border border-black/8 bg-white/85 p-2.5 shadow-xs">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={recDish.image}
                        alt={recDish.name}
                        className="h-11 w-11 object-contain drop-shadow-sm"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12px] font-bold text-[#111111]">
                          {recDish.name}
                        </p>
                        <p className="truncate text-[9.5px] font-medium text-[#6B6B6B]">
                          {msg.recommendation.reason}
                        </p>
                        <p className="text-[11px] font-bold text-[#111111]">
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
                      className="mt-2 flex w-full cursor-pointer items-center justify-center gap-1 rounded-full bg-[#0D0D0D] py-1.5 text-[10.5px] font-semibold text-white hover:opacity-90"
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

      {/* Quick Replies + Input */}
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {QUICK_REPLIES.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={sending}
              onClick={() => onSendMessage(prompt)}
              className="cursor-pointer rounded-full border border-white/65 bg-white/55 px-2.5 py-1 text-[10px] font-semibold text-[#222222] transition-colors hover:bg-[#0D0D0D] hover:text-white"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 rounded-full border border-white/70 bg-white/65 py-1.5 pr-1.5 pl-4"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Minta saran AI Chef Nusantara..."
            className="min-w-0 flex-1 bg-transparent text-[12px] text-[#111111] placeholder-[#7A7571] focus:outline-none"
          />
          <motion.button
            type="submit"
            disabled={sending}
            whileTap={{ scale: 0.9 }}
            aria-label="Kirim pesan"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#0D0D0D] text-white disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
          </motion.button>
        </form>
      </div>
    </motion.div>
  );
}
