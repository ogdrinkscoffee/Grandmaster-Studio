import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Crown, Play, X } from 'lucide-react';
import { AI_BOT_PROFILES, createCustomBotProfile, MAX_AI_ELO, MIN_AI_ELO } from '../engine/chessEngine';
import { BotCharacterAvatar } from './BotCharacterAvatar';
import { useAppTheme } from '../context/ThemeContext';

interface BotGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onChallengeBot: (botId: string, customElo?: number) => void;
}

/**
 * Calibrated bot selector: a horizontally swiped carousel of AI personalities
 * across the full 100 → 3600 Elo ladder, plus a free custom-Elo dial.
 */
export const BotGalleryModal: React.FC<BotGalleryModalProps> = ({ isOpen, onClose, onChallengeBot }) => {
  const { theme } = useAppTheme();
  const trackRef = useRef<HTMLDivElement>(null);
  const [customElo, setCustomElo] = useState(1450);

  const roster = useMemo(
    () => AI_BOT_PROFILES.filter(bot => !bot.isAdaptive).sort((a, b) => a.elo - b.elo),
    []
  );
  const customBot = useMemo(() => createCustomBotProfile(customElo), [customElo]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const scrollByCard = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * Math.max(220, track.clientWidth * 0.62), behavior: 'smooth' });
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-5 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Choose a Stockfish bot"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="gm-panel w-full sm:max-w-3xl rounded-t-2xl sm:rounded-2xl border shadow-2xl overflow-hidden animate-modal-reveal"
        style={{ backgroundColor: theme.cardHex, borderColor: theme.cardBorderHex }}
      >
        <div className="flex items-start justify-between gap-3 p-4 sm:p-5 border-b" style={{ borderColor: theme.cardBorderHex }}>
          <div>
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em]" style={{ color: theme.accentHex }}>
              <Crown className="w-3.5 h-3.5" />
              Stockfish 19 · Calibrated Bots
            </div>
            <h2 className="font-display text-lg font-extrabold" style={{ color: theme.textPrimary }}>
              Pick your opponent
            </h2>
            <p className="text-[11px]" style={{ color: theme.textMutedHex }}>
              {MIN_AI_ELO} – {MAX_AI_ELO} Elo · every personality has its own playstyle
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bot selector"
            className="p-1.5 rounded-lg border cursor-pointer"
            style={{ backgroundColor: theme.cardSecondaryHex, borderColor: theme.cardBorderHex, color: theme.textSecondary }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            aria-label="Previous bots"
            className="hidden sm:flex absolute left-1 top-1/2 -translate-y-1/2 z-10 w-8 h-8 items-center justify-center rounded-full border shadow-md cursor-pointer"
            style={{ backgroundColor: theme.cardSecondaryHex, borderColor: theme.cardBorderHex, color: theme.textPrimary }}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div
            ref={trackRef}
            className="flex gap-2.5 overflow-x-auto snap-x snap-mandatory scrollbar-none px-3 sm:px-11 py-4"
          >
            {roster.map(bot => (
              <button
                key={bot.id}
                type="button"
                onClick={() => onChallengeBot(bot.id)}
                className="gm-3d-tile snap-start shrink-0 w-[168px] sm:w-[184px] rounded-xl border p-3 text-left cursor-pointer"
                style={{ backgroundColor: theme.cardSecondaryHex, borderColor: theme.cardBorderHex }}
              >
                <div className="flex items-center gap-2.5">
                  <span className="shrink-0 rounded-lg overflow-hidden" style={{ border: `1px solid ${theme.cardBorderHex}` }}>
                    <BotCharacterAvatar botId={bot.id} elo={bot.elo} size={38} />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold truncate" style={{ color: theme.textPrimary }}>
                      {bot.name}
                    </div>
                    <div className="font-mono text-[10px] font-bold tabular-nums" style={{ color: theme.accentHex }}>
                      {bot.elo} Elo
                    </div>
                  </div>
                </div>
                <div className="mt-2 text-[10px] font-semibold truncate" style={{ color: theme.textSecondary }}>
                  {bot.styleLabel || bot.playStyle || 'Balanced'}
                </div>
                <p className="mt-1 text-[10px] leading-snug line-clamp-2" style={{ color: theme.textMutedHex }}>
                  {bot.description}
                </p>
                <span
                  className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold"
                  style={{ color: theme.accentHex }}
                >
                  <Play className="w-3 h-3" />
                  Challenge
                </span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            aria-label="Next bots"
            className="hidden sm:flex absolute right-1 top-1/2 -translate-y-1/2 z-10 w-8 h-8 items-center justify-center rounded-full border shadow-md cursor-pointer"
            style={{ backgroundColor: theme.cardSecondaryHex, borderColor: theme.cardBorderHex, color: theme.textPrimary }}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 border-t flex flex-col gap-3" style={{ borderColor: theme.cardBorderHex }}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="shrink-0 rounded-lg overflow-hidden" style={{ border: `1px solid ${theme.cardBorderHex}` }}>
                <BotCharacterAvatar botId="custom_elo" elo={customElo} size={42} />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-extrabold" style={{ color: theme.textPrimary }}>
                  Custom Elo
                </div>
                <div className="text-[10px]" style={{ color: theme.textMutedHex }}>
                  {customBot.styleLabel || customBot.title} · engine depth {customBot.depth}
                </div>
              </div>
            </div>
            <span className="font-mono text-sm font-extrabold tabular-nums" style={{ color: theme.accentHex }}>
              {customElo}
            </span>
          </div>
          <input
            type="range"
            min={MIN_AI_ELO}
            max={MAX_AI_ELO}
            step={25}
            value={customElo}
            aria-label="Custom bot Elo"
            onChange={event => setCustomElo(Number(event.target.value))}
            className="w-full cursor-pointer accent-current"
            style={{ accentColor: theme.accentHex }}
          />
          <button
            type="button"
            onClick={() => onChallengeBot(customBot.id, customElo)}
            className="gm-btn-3d w-full px-4 py-2.5 text-sm"
          >
            <Play className="w-4 h-4" />
            Challenge {customElo} Elo Bot
          </button>
        </div>
      </div>
    </div>
  );
};
