import React, { useState, useEffect, useMemo } from 'react';
import { CHESS_VARIANTS } from '../engine/variants';
import { variantToCustomConfig, ALL_CUSTOM_PIECE_DEFS } from '../engine/customVariantEngine';
import {
  VariantDefinition,
  VariantId,
  PieceType,
  CustomVariantConfig
} from '../types/chess';
import { ChessPieceIcon } from './ChessPieces';
import { resolveBoardTheme } from '../theme/themes';
import {
  Swords,
  Info,
  Sparkles,
  Filter,
  Search,
  Sliders,
  Plus,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  GitCompareArrows,
  Crown
} from 'lucide-react';
import { useAppTheme } from '../context/ThemeContext';
import { useSpatialView } from '../hooks/useSpatialMotion';
import { CustomVariantStudio } from './CustomVariantStudio';

const stripParenthetical = (name: string) => name.replace(/\s*\([^)]*\)/g, '').trim();

type RuleTraitFilter = 'all' | 'custom_grid' | 'fairy' | 'alt_win' | 'twist';

const VARIANT_PIECE_BADGE: Partial<Record<VariantId, PieceType>> = {
  standard: 'k',
  chaturanga: 'e',
  chess960: 'b',
  king_of_the_hill: 'k',
  three_check: 'n',
  atomic: 'z',
  horde: 'p',
  antichess: 'f',
  racing_kings: 'k',
  crazyhouse: 'c',
  fog_of_war: 'm',
  duck_chess: 'd',
  absorption: 'a',
  knightmare: 'n',
  pawns_only: 'p',
  queens_mayhem: 'q',
  peasant_revolt: 'p',
  almost_chess: 'c',
  grand_chess: 'a',
  upside_down: 'r',
  endgame_lucena: 'r',
  checkless: 'b',
  anti_queen: 'q',
  extinction: 'o',
  giveaway: 'f',
  gladiator: 'm',
  blindfold: 'n',
  los_alamos: 'r',
  minichess_5x5: 'q',
  shatranj: 'f',
  capablanca_10x8: 'a',
  cannon_siege: 'o',
  amazon_chess: 'z',
  light_brigade: 'q',
  weak_chess: 'n',
  transcendental: 'b'
};

const SPOTLIGHT_IDS: VariantId[] = [
  'chaturanga',
  'capablanca_10x8',
  'duck_chess',
  'atomic',
  'king_of_the_hill',
  'horde',
  'racing_kings',
  'minichess_5x5'
];

interface VariantMeta {
  config: CustomVariantConfig;
  gridLabel: string;
  hasCustomGrid: boolean;
  hasFairyPieces: boolean;
  hasAltWin: boolean;
  hasTwist: boolean;
  winSummary: string;
  mechanicSummary: string;
  fairyPieces: PieceType[];
}

function buildVariantMetaMap(): Map<VariantId, VariantMeta> {
  const map = new Map<VariantId, VariantMeta>();
  const standardPieces = new Set<PieceType>(['k', 'q', 'r', 'b', 'n', 'p']);
  for (const v of CHESS_VARIANTS) {
    const cfg = variantToCustomConfig(v.id);
    const hasCustomGrid = cfg.boardWidth !== 8 || cfg.boardHeight !== 8;
    const fairyPieces = Array.from(
      new Set(cfg.customPiecesUsed.filter(p => !standardPieces.has(p) && p !== 'd'))
    );
    const hasFairyPieces = fairyPieces.length > 0;
    const wc = cfg.rules.winConditions;
    const hasAltWin = Boolean(
      wc.centerHill ||
        wc.racingKings ||
        wc.bareKing ||
        wc.threeCheck ||
        wc.extinction ||
        v.id === 'antichess' ||
        v.id === 'giveaway' ||
        v.id === 'horde'
    );
    const hasTwist = Boolean(
      cfg.rules.atomicExplosions ||
        cfg.rules.allowDuckPlacement ||
        cfg.rules.mandatoryCaptures ||
        cfg.rules.absorption ||
        cfg.rules.knightmare ||
        cfg.rules.antiQueen ||
        cfg.rules.gladiator ||
        cfg.rules.checkless ||
        v.id === 'fog_of_war' ||
        v.id === 'crazyhouse' ||
        v.id === 'chess960' ||
        v.id === 'transcendental'
    );

    let winSummary = 'Checkmate';
    if (wc.centerHill) winSummary = 'Control d4/e4/d5/e5 or Checkmate';
    else if (wc.threeCheck) winSummary = 'Deliver 3 Checks or Checkmate';
    else if (wc.racingKings) winSummary = 'First King to Rank 8';
    else if (wc.bareKing) winSummary = 'Checkmate or Bare King';
    else if (wc.extinction) winSummary = 'Eliminate Any Piece Type';
    else if (v.id === 'antichess' || v.id === 'giveaway') winSummary = 'Lose All Pieces / Stalemate';
    else if (v.id === 'horde') winSummary = 'Mate Black or Clear All White Pawns';

    const mechanics: string[] = [];
    if (hasFairyPieces) mechanics.push(`${fairyPieces.length} Fairy Piece${fairyPieces.length > 1 ? 's' : ''}`);
    if (cfg.rules.atomicExplosions) mechanics.push('Blast Captures');
    if (cfg.rules.allowDuckPlacement) mechanics.push('Duck Blocker');
    if (cfg.rules.mandatoryCaptures) mechanics.push('Forced Captures');
    if (cfg.rules.absorption) mechanics.push('Power Absorption');
    if (cfg.rules.knightmare) mechanics.push('Knightmare Leaps');
    if (v.id === 'crazyhouse') mechanics.push('Reserve Drops');
    if (v.id === 'fog_of_war') mechanics.push('Fog of War');
    if (v.id === 'chess960' || v.id === 'transcendental') mechanics.push('960 Shuffle');

    map.set(v.id, {
      config: cfg,
      gridLabel: `${cfg.boardWidth}×${cfg.boardHeight}`,
      hasCustomGrid,
      hasFairyPieces,
      hasAltWin,
      hasTwist,
      winSummary,
      mechanicSummary: mechanics[0] || (hasCustomGrid ? `${cfg.boardWidth}×${cfg.boardHeight} Grid` : 'Classical Rules'),
      fairyPieces
    });
  }
  return map;
}

interface VariantMiniBoardProps {
  variantId: VariantId;
  config: CustomVariantConfig;
  sizePx?: number;
}

const VariantMiniBoard: React.FC<VariantMiniBoardProps> = React.memo(({ variantId, config, sizePx = 88 }) => {
  const { settings, pieceSet } = useAppTheme();
  const boardTheme = resolveBoardTheme(settings);
  const w = config.boardWidth;
  const h = config.boardHeight;
  const aspect = w / h;
  const widthPx = aspect >= 1 ? sizePx : Math.round(sizePx * aspect);
  const heightPx = aspect >= 1 ? Math.round(sizePx / aspect) : sizePx;

  return (
    <div
      className="rounded-lg overflow-hidden border shrink-0 select-none relative"
      style={{
        width: `${widthPx}px`,
        height: `${heightPx}px`,
        borderColor: boardTheme.frame?.rim || 'rgba(255,255,255,0.14)',
        display: 'grid',
        gridTemplateColumns: `repeat(${w}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${h}, minmax(0, 1fr))`
      }}
      aria-hidden="true"
    >
      {config.grid.map((row, r) =>
        row.map((cell, c) => {
          const isDark = (r + c) % 2 === 1;
          const isHill =
            variantId === 'king_of_the_hill' &&
            (r === 3 || r === 4) &&
            (c === 3 || c === 4);
          const isFinishRank = variantId === 'racing_kings' && r === 0;
          const isDuckCenter = variantId === 'duck_chess' && r === 3 && c === 4;
          const isFogMasked = variantId === 'fog_of_war' && r < 4;

          let bg = isDark ? boardTheme.darkHex : boardTheme.lightHex;
          if (isHill) {
            bg = isDark ? '#9a6b16' : '#f3c65d';
          } else if (isFinishRank) {
            bg = isDark ? '#3f6212' : '#bef264';
          }

          return (
            <div
              key={`${r}-${c}`}
              className="relative flex items-center justify-center"
              style={{ backgroundColor: bg }}
            >
              {isFogMasked && (
                <div className="absolute inset-0 bg-black/55 backdrop-blur-[0.5px]" />
              )}
              {cell && !isFogMasked && (
                <div className="w-[82%] h-[82%] flex items-center justify-center">
                  <ChessPieceIcon
                    type={cell.type}
                    color={cell.color}
                    set={pieceSet}
                    kingFinial={settings.kingFinial || 'crescent'}
                  />
                </div>
              )}
              {isDuckCenter && !cell && (
                <div className="w-[78%] h-[78%] flex items-center justify-center">
                  <ChessPieceIcon type="d" color="w" set={pieceSet} />
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
});

VariantMiniBoard.displayName = 'VariantMiniBoard';

interface VariantsViewProps {
  initialSubTab?: 'catalog' | 'custom';
  initialCustomConfig?: CustomVariantConfig | null;
  onSelectVariant: (variantId: VariantId) => void;
  onPlayCustomInArena?: (config: CustomVariantConfig) => void;
}

export const VariantsView: React.FC<VariantsViewProps> = ({
  initialSubTab = 'catalog',
  initialCustomConfig = null,
  onSelectVariant,
  onPlayCustomInArena
}) => {
  const { theme, pieceSet } = useAppTheme();
  const viewRef = useSpatialView<HTMLDivElement>();
  const [activeSubTab, setActiveSubTab] = useState<'catalog' | 'custom'>(initialSubTab);
  const [studioSeedConfig, setStudioSeedConfig] = useState<CustomVariantConfig | null>(initialCustomConfig);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [traitFilter, setTraitFilter] = useState<RuleTraitFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [spotlightId, setSpotlightId] = useState<VariantId>('chaturanga');
  const [activeModalVariant, setActiveModalVariant] = useState<VariantDefinition | null>(null);
  const [compareIds, setCompareIds] = useState<VariantId[]>(['chaturanga', 'capablanca_10x8']);
  const [showCompareModal, setShowCompareModal] = useState<boolean>(false);

  const variantMetaMap = useMemo(() => buildVariantMetaMap(), []);

  useEffect(() => {
    if (initialCustomConfig) {
      setStudioSeedConfig(initialCustomConfig);
      setActiveSubTab('custom');
    } else if (initialSubTab) {
      setActiveSubTab(initialSubTab);
    }
  }, [initialCustomConfig, initialSubTab]);

  const categories = ['All', 'Popular', 'Historical', 'Chaotic', 'Tactical', 'Endgame'];

  const filteredVariants = CHESS_VARIANTS.filter(v => {
    const matchesCategory = selectedCategory === 'All' || v.category === selectedCategory;
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      !q ||
      v.name.toLowerCase().includes(q) ||
      v.description.toLowerCase().includes(q) ||
      v.tagline.toLowerCase().includes(q);
    if (!matchesCategory || !matchesQuery) return false;

    if (traitFilter === 'all') return true;
    const meta = variantMetaMap.get(v.id);
    if (!meta) return true;
    if (traitFilter === 'custom_grid') return meta.hasCustomGrid;
    if (traitFilter === 'fairy') return meta.hasFairyPieces;
    if (traitFilter === 'alt_win') return meta.hasAltWin;
    if (traitFilter === 'twist') return meta.hasTwist;
    return true;
  });

  const spotlightVariant = useMemo(
    () => CHESS_VARIANTS.find(v => v.id === spotlightId) || CHESS_VARIANTS[1] || CHESS_VARIANTS[0],
    [spotlightId]
  );
  const spotlightMeta = variantMetaMap.get(spotlightVariant.id)!;

  const cycleSpotlight = (dir: -1 | 1) => {
    const idx = SPOTLIGHT_IDS.indexOf(spotlightId);
    const current = idx >= 0 ? idx : 0;
    const next = (current + dir + SPOTLIGHT_IDS.length) % SPOTLIGHT_IDS.length;
    setSpotlightId(SPOTLIGHT_IDS[next]);
  };

  const toggleCompare = (id: VariantId) => {
    setCompareIds(prev => {
      if (prev.includes(id)) return prev.length > 1 ? prev.filter(x => x !== id) : prev;
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const handleForkToCustomMode = (variantId: VariantId) => {
    const cfg = variantToCustomConfig(variantId);
    setStudioSeedConfig(cfg);
    setActiveSubTab('custom');
  };

  const handleCreateFromScratch = () => {
    setStudioSeedConfig({
      id: `custom_${Date.now()}`,
      name: 'New Custom Variant',
      tagline: 'Crafted from scratch',
      description: 'Custom rules, board dimensions, and piece army.',
      boardWidth: 8,
      boardHeight: 8,
      grid: Array.from({ length: 8 }, (_, r) =>
        Array.from({ length: 8 }, (_, c) => {
          if (r === 0 && c === 4) return { type: 'k', color: 'b' };
          if (r === 7 && c === 4) return { type: 'k', color: 'w' };
          return null;
        })
      ),
      rules: {
        pawnDoubleStep: true,
        enPassant: false,
        castling: false,
        mandatoryCaptures: false,
        atomicExplosions: false,
        allowDuckPlacement: false,
        promotionPiece: 'q',
        winConditions: {
          checkmate: true,
          centerHill: false,
          racingKings: false,
          bareKing: false,
          threeCheck: false
        }
      },
      customPiecesUsed: ['k'],
      createdAt: new Date().toISOString().split('T')[0]
    });
    setActiveSubTab('custom');
  };

  return (
    <div
      ref={viewRef}
      className="gm-stage flex flex-col gap-5 max-w-7xl mx-auto px-3 sm:px-6 py-4"
      style={{ color: theme.textPrimary }}
    >
      {/* Top Header & Mode Switcher */}
      <div
        data-gm-enter
        className="gm-panel flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 rounded-xl border"
        style={{
          backgroundColor: theme.cardHex,
          borderColor: theme.cardBorderHex
        }}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider mb-1" style={{ color: theme.accentHex }}>
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>Variant Lab · {CHESS_VARIANTS.length} Rule Engines</span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight" style={{ color: theme.textPrimary }}>
            Chess Variants &amp; Custom Studio
          </h1>
          <p className="text-xs sm:text-sm mt-1" style={{ color: theme.textSecondary }}>
            Inspect live starting formations across 5×5, 8×8, and 10×8 boards, compare mechanics side-by-side, or build your own army.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-center shrink-0">
          <div
            className="flex items-center p-1 rounded-xl border"
            style={{
              backgroundColor: theme.cardSecondaryHex,
              borderColor: theme.cardBorderHex
            }}
          >
            <button
              type="button"
              onClick={() => setActiveSubTab('catalog')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer"
              style={{
                backgroundColor: activeSubTab === 'catalog' ? theme.accentHex : 'transparent',
                color: activeSubTab === 'catalog' ? theme.accentTextHex : theme.textSecondary
              }}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Catalog ({CHESS_VARIANTS.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('custom')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer"
              style={{
                backgroundColor: activeSubTab === 'custom' ? theme.accentHex : 'transparent',
                color: activeSubTab === 'custom' ? theme.accentTextHex : theme.textSecondary
              }}
            >
              <Sliders className="w-3.5 h-3.5 shrink-0" />
              <span>Custom Studio</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleCreateFromScratch}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition hover:opacity-90 cursor-pointer"
            style={{
              backgroundColor: theme.accentHex,
              color: theme.accentTextHex
            }}
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span>Create from Scratch</span>
          </button>
        </div>
      </div>

      {/* CATALOG SUB-VIEW */}
      {activeSubTab === 'catalog' && (
        <>
          {/* 3D Spotlight Showcase */}
          <section
            aria-label="Featured Variant Showcase"
            className="gm-panel rounded-2xl p-5 border grid grid-cols-1 lg:grid-cols-12 gap-5 items-center"
            style={{
              backgroundColor: theme.cardHex,
              borderColor: `${theme.accentHex}45`
            }}
          >
            <div className="lg:col-span-4 flex flex-col items-center justify-center gap-3 p-3 rounded-xl border" style={{ backgroundColor: theme.cardSecondaryHex, borderColor: theme.cardBorderHex }}>
              <VariantMiniBoard variantId={spotlightVariant.id} config={spotlightMeta.config} sizePx={184} />
              <div className="flex items-center justify-between w-full max-w-[184px] text-[11px] font-mono tabular-nums" style={{ color: theme.textMutedHex }}>
                <span>{spotlightMeta.gridLabel} grid</span>
                <span style={{ color: theme.accentHex }}>{spotlightVariant.category}</span>
              </div>
            </div>

            <div className="lg:col-span-8 flex flex-col gap-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider" style={{ color: theme.accentHex }}>
                  <Crown className="w-3.5 h-3.5 shrink-0" />
                  <span>Featured Rule Showcase</span>
                  <span style={{ color: theme.textMutedHex }}>
                    · {spotlightMeta.gridLabel} · {spotlightMeta.mechanicSummary}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => cycleSpotlight(-1)}
                    aria-label="Previous featured variant"
                    className="p-1.5 rounded-lg border hover:opacity-80 cursor-pointer"
                    style={{ backgroundColor: theme.cardSecondaryHex, borderColor: theme.cardBorderHex, color: theme.textSecondary }}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => cycleSpotlight(1)}
                    aria-label="Next featured variant"
                    className="p-1.5 rounded-lg border hover:opacity-80 cursor-pointer"
                    style={{ backgroundColor: theme.cardSecondaryHex, borderColor: theme.cardBorderHex, color: theme.textSecondary }}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <h2 className="font-display text-lg sm:text-xl font-extrabold tracking-tight" style={{ color: theme.textPrimary }}>
                  {spotlightVariant.name}
                </h2>
                <p className="text-xs sm:text-sm mt-1 leading-relaxed" style={{ color: theme.textSecondary }}>
                  {spotlightVariant.description}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 rounded-xl border" style={{ backgroundColor: theme.cardSecondaryHex, borderColor: theme.cardBorderHex }}>
                  <div className="text-[10px] font-mono uppercase tracking-wider mb-0.5" style={{ color: theme.textMutedHex }}>
                    Victory Condition
                  </div>
                  <div className="font-bold" style={{ color: theme.textPrimary }}>
                    {spotlightMeta.winSummary}
                  </div>
                </div>

                <div className="p-3 rounded-xl border" style={{ backgroundColor: theme.cardSecondaryHex, borderColor: theme.cardBorderHex }}>
                  <div className="text-[10px] font-mono uppercase tracking-wider mb-0.5" style={{ color: theme.textMutedHex }}>
                    Signature Twist
                  </div>
                  <div className="font-bold truncate" style={{ color: theme.accentHex }}>
                    {spotlightVariant.tagline}
                  </div>
                </div>
              </div>

              {spotlightMeta.fairyPieces.length > 0 && (
                <div className="flex flex-wrap items-center gap-3 text-xs" style={{ color: theme.textSecondary }}>
                  <span className="text-[11px] font-mono uppercase tracking-wider" style={{ color: theme.textMutedHex }}>
                    Special Pieces:
                  </span>
                  {spotlightMeta.fairyPieces.map(pt => {
                    const def = ALL_CUSTOM_PIECE_DEFS.find(d => d.type === pt);
                    return (
                      <span key={pt} className="inline-flex items-center gap-1.5 font-semibold" style={{ color: theme.textPrimary }}>
                        <span className="w-4 h-4 inline-flex">
                          <ChessPieceIcon type={pt} color="w" set={pieceSet} />
                        </span>
                        <span>{def?.name || pt.toUpperCase()}</span>
                      </span>
                    );
                  })}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onSelectVariant(spotlightVariant.id)}
                  className="px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition hover:opacity-90 whitespace-nowrap cursor-pointer"
                  style={{ backgroundColor: theme.accentHex, color: theme.accentTextHex }}
                >
                  <Swords className="w-3.5 h-3.5" />
                  <span>Play {stripParenthetical(spotlightVariant.name)}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleForkToCustomMode(spotlightVariant.id)}
                  className="px-3.5 py-2 rounded-xl border font-semibold text-xs flex items-center gap-1.5 transition hover:opacity-85 whitespace-nowrap cursor-pointer"
                  style={{
                    backgroundColor: theme.cardSecondaryHex,
                    borderColor: theme.cardBorderHex,
                    color: theme.textPrimary
                  }}
                >
                  <Sliders className="w-3.5 h-3.5" style={{ color: theme.accentHex }} />
                  <span>Remix Rules</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowCompareModal(true)}
                  className="px-3.5 py-2 rounded-xl border font-semibold text-xs flex items-center gap-1.5 transition hover:opacity-85 whitespace-nowrap cursor-pointer"
                  style={{
                    backgroundColor: theme.cardSecondaryHex,
                    borderColor: theme.cardBorderHex,
                    color: theme.textPrimary
                  }}
                >
                  <GitCompareArrows className="w-3.5 h-3.5" style={{ color: theme.accentHex }} />
                  <span>Compare Rules ({compareIds.length}/2)</span>
                </button>
              </div>
            </div>
          </section>

          {/* Filter, Mechanics & Search Bar */}
          <div
            className="gm-panel flex flex-col gap-3 p-3.5 rounded-xl border"
            style={{
              backgroundColor: theme.cardHex,
              borderColor: theme.cardBorderHex
            }}
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
                <Filter className="w-3.5 h-3.5 shrink-0 ml-1" style={{ color: theme.textMutedHex }} />
                {categories.map(cat => {
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer"
                      style={{
                        backgroundColor: isActive ? theme.accentHex : theme.cardSecondaryHex,
                        color: isActive ? theme.accentTextHex : theme.textSecondary,
                        border: `1px solid ${isActive ? theme.accentHex : theme.cardBorderHex}`
                      }}
                    >
                      {cat} {cat === 'All' ? `(${CHESS_VARIANTS.length})` : ''}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1 sm:flex-initial">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: theme.textMutedHex }} />
                  <input
                    type="text"
                    placeholder="Search variants or rules..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full sm:w-60 pl-8 pr-3 py-1.5 rounded-lg border text-xs focus:outline-none"
                    style={{
                      backgroundColor: theme.cardSecondaryHex,
                      borderColor: theme.cardBorderHex,
                      color: theme.textPrimary
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowCompareModal(true)}
                  className="px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer hover:opacity-85"
                  style={{
                    backgroundColor: theme.cardSecondaryHex,
                    borderColor: theme.cardBorderHex,
                    color: theme.accentHex
                  }}
                >
                  <GitCompareArrows className="w-3.5 h-3.5" />
                  <span>Compare</span>
                </button>
              </div>
            </div>

            {/* Mechanics Filter Strip */}
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t text-[11px]" style={{ borderColor: theme.cardBorderHex }}>
              <span className="font-mono uppercase tracking-wider mr-1" style={{ color: theme.textMutedHex }}>
                Mechanics:
              </span>
              {(
                [
                  { id: 'all', label: 'All Mechanics' },
                  { id: 'fairy', label: 'Fairy Pieces' },
                  { id: 'custom_grid', label: '5×5 & 10×8 Grids' },
                  { id: 'alt_win', label: 'Alt Win Conditions' },
                  { id: 'twist', label: 'Board Twists' }
                ] as { id: RuleTraitFilter; label: string }[]
              ).map(opt => {
                const active = traitFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTraitFilter(opt.id)}
                    className="px-2.5 py-1 rounded-md font-semibold transition whitespace-nowrap cursor-pointer"
                    style={{
                      backgroundColor: active ? `${theme.accentHex}22` : theme.cardSecondaryHex,
                      color: active ? theme.accentHex : theme.textSecondary,
                      border: `1px solid ${active ? theme.accentHex : theme.cardBorderHex}`
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
              <span className="ml-auto font-mono tabular-nums" style={{ color: theme.textMutedHex }}>
                Showing {filteredVariants.length} of {CHESS_VARIANTS.length}
              </span>
            </div>
          </div>

          {/* Grid of Variants with Live Miniature Starting Boards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredVariants.map(variant => {
              const badgePiece = VARIANT_PIECE_BADGE[variant.id] || 'k';
              const meta = variantMetaMap.get(variant.id)!;
              const inCompare = compareIds.includes(variant.id);
              const isSpotlight = spotlightId === variant.id;
              return (
                <div
                  key={variant.id}
                  className="p-4 rounded-xl border flex flex-col justify-between gap-3.5 transition-transform duration-150 hover:-translate-y-0.5"
                  style={{
                    backgroundColor: theme.cardHex,
                    borderColor: isSpotlight ? theme.accentHex : theme.cardBorderHex
                  }}
                >
                  <div className="space-y-3">
                    {/* Top Row: Mini Starting Board + Title & Metadata */}
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => setSpotlightId(variant.id)}
                        title="Preview in Spotlight"
                        className="shrink-0 cursor-pointer transition hover:opacity-90"
                      >
                        <VariantMiniBoard variantId={variant.id} config={meta.config} sizePx={84} />
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h2 className="font-display font-bold text-sm sm:text-base leading-tight truncate" style={{ color: theme.textPrimary }}>
                              {stripParenthetical(variant.name)}
                            </h2>
                            <div className="text-[11px] font-mono mt-0.5 truncate" style={{ color: theme.textMutedHex }}>
                              <span style={{ color: theme.accentHex }}>{variant.category}</span>
                              <span> · {meta.gridLabel} · {meta.mechanicSummary}</span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => setActiveModalVariant(variant)}
                            aria-label={`View rules for ${variant.name}`}
                            className="p-1.5 rounded-lg border hover:opacity-80 transition shrink-0 cursor-pointer"
                            style={{
                              backgroundColor: theme.cardSecondaryHex,
                              borderColor: theme.cardBorderHex,
                              color: theme.textSecondary
                            }}
                            title="View detailed rules"
                          >
                            <Info className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <p className="text-xs font-semibold mt-1.5 line-clamp-1" style={{ color: theme.textPrimary }}>
                          {variant.tagline}
                        </p>
                        <p className="text-[11px] line-clamp-2 leading-relaxed mt-0.5" style={{ color: theme.textSecondary }}>
                          {variant.description}
                        </p>
                      </div>
                    </div>

                    {/* Key Rule Summary */}
                    <div className="space-y-1 pt-2 border-t" style={{ borderColor: theme.cardBorderHex }}>
                      <div className="text-[11px] flex items-center justify-between gap-2" style={{ color: theme.textMutedHex }}>
                        <span className="truncate">Win: <strong style={{ color: theme.textPrimary }}>{meta.winSummary}</strong></span>
                        <span className="w-4 h-4 shrink-0 inline-flex">
                          <ChessPieceIcon type={badgePiece} color="w" set={pieceSet} />
                        </span>
                      </div>
                      {variant.specialRules.slice(0, 1).map((rule, idx) => (
                        <div
                          key={idx}
                          className="text-[11px] flex items-start gap-1.5 leading-snug"
                          style={{ color: theme.textMutedHex }}
                        >
                          <span className="shrink-0" style={{ color: theme.accentHex }}>·</span>
                          <span className="line-clamp-1">{rule}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions: Play + Remix + Compare */}
                  <div className="flex items-center gap-2 pt-2.5 border-t" style={{ borderColor: theme.cardBorderHex }}>
                    <button
                      type="button"
                      onClick={() => onSelectVariant(variant.id)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg font-bold text-xs transition hover:opacity-90 whitespace-nowrap cursor-pointer"
                      style={{
                        backgroundColor: theme.accentHex,
                        color: theme.accentTextHex
                      }}
                    >
                      <Swords className="w-3.5 h-3.5" />
                      <span>Play</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleForkToCustomMode(variant.id)}
                      className="flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg border font-semibold text-xs transition hover:opacity-80 whitespace-nowrap cursor-pointer"
                      style={{
                        backgroundColor: theme.cardSecondaryHex,
                        borderColor: theme.cardBorderHex,
                        color: theme.textPrimary
                      }}
                      title="Edit rules, board size, or pieces in Custom Studio"
                    >
                      <Sliders className="w-3.5 h-3.5" style={{ color: theme.accentHex }} />
                      <span>Remix</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleCompare(variant.id)}
                      aria-label={`Compare ${variant.name}`}
                      className="p-2 rounded-lg border transition hover:opacity-80 shrink-0 cursor-pointer"
                      style={{
                        backgroundColor: inCompare ? `${theme.accentHex}22` : theme.cardSecondaryHex,
                        borderColor: inCompare ? theme.accentHex : theme.cardBorderHex,
                        color: inCompare ? theme.accentHex : theme.textSecondary
                      }}
                      title={inCompare ? 'Selected for comparison' : 'Add to side-by-side comparison'}
                    >
                      <GitCompareArrows className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* CUSTOM VARIANT MODE */}
      {activeSubTab === 'custom' && (
        <CustomVariantStudio
          initialVariantConfig={studioSeedConfig}
          onBackToVariants={() => setActiveSubTab('catalog')}
          onPlayInMainArena={onPlayCustomInArena}
        />
      )}

      {/* Side-by-Side Comparison Modal */}
      {showCompareModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={() => setShowCompareModal(false)}
        >
          <div
            className="gm-panel rounded-2xl max-w-3xl w-full p-5 sm:p-6 shadow-2xl border flex flex-col gap-4 max-h-[90vh] overflow-y-auto"
            style={{
              backgroundColor: theme.cardHex,
              borderColor: theme.cardBorderHex,
              color: theme.textPrimary
            }}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b" style={{ borderColor: theme.cardBorderHex }}>
              <div className="flex items-center gap-2">
                <GitCompareArrows className="w-5 h-5" style={{ color: theme.accentHex }} />
                <h3 className="font-display text-base sm:text-lg font-extrabold">
                  Side-by-Side Rule Comparison
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCompareModal(false)}
                className="p-1.5 rounded-lg hover:opacity-75 cursor-pointer"
                style={{ color: theme.textMutedHex }}
                aria-label="Close comparison"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[0, 1].map(slotIdx => {
                const chosenId = compareIds[slotIdx] || CHESS_VARIANTS[slotIdx].id;
                const variant = CHESS_VARIANTS.find(v => v.id === chosenId) || CHESS_VARIANTS[slotIdx];
                const meta = variantMetaMap.get(variant.id)!;
                return (
                  <div
                    key={slotIdx}
                    className="p-4 rounded-xl border flex flex-col gap-3"
                    style={{ backgroundColor: theme.cardSecondaryHex, borderColor: theme.cardBorderHex }}
                  >
                    <select
                      value={variant.id}
                      onChange={e => {
                        const val = e.target.value as VariantId;
                        setCompareIds(prev => {
                          const next = [...prev];
                          next[slotIdx] = val;
                          return next;
                        });
                      }}
                      aria-label={`Select comparison variant ${slotIdx + 1}`}
                      className="w-full px-3 py-2 rounded-lg border text-xs font-bold focus:outline-none cursor-pointer"
                      style={{
                        backgroundColor: theme.cardHex,
                        borderColor: theme.cardBorderHex,
                        color: theme.textPrimary
                      }}
                    >
                      {CHESS_VARIANTS.map(v => (
                        <option key={v.id} value={v.id} style={{ backgroundColor: theme.cardHex, color: theme.textPrimary }}>
                          {v.name}
                        </option>
                      ))}
                    </select>

                    <div className="flex justify-center py-1">
                      <VariantMiniBoard variantId={variant.id} config={meta.config} sizePx={136} />
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span style={{ color: theme.textMutedHex }}>Board Size</span>
                        <span className="font-mono font-bold">{meta.gridLabel}</span>
                      </div>
                      <div className="flex justify-between">
                        <span style={{ color: theme.textMutedHex }}>Category</span>
                        <span className="font-bold" style={{ color: theme.accentHex }}>{variant.category}</span>
                      </div>
                      <div className="flex justify-between">
                        <span style={{ color: theme.textMutedHex }}>Castling</span>
                        <span className="font-semibold">{meta.config.rules.castling ? 'Enabled' : 'Disabled'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span style={{ color: theme.textMutedHex }}>Forced Captures</span>
                        <span className="font-semibold">{meta.config.rules.mandatoryCaptures ? 'Mandatory' : 'Optional'}</span>
                      </div>
                      <div className="pt-1 border-t" style={{ borderColor: theme.cardBorderHex }}>
                        <span className="block text-[10px] font-mono uppercase" style={{ color: theme.textMutedHex }}>Victory Goal</span>
                        <span className="font-bold">{meta.winSummary}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setShowCompareModal(false);
                        onSelectVariant(variant.id);
                      }}
                      className="mt-auto w-full py-2 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-90"
                      style={{ backgroundColor: theme.accentHex, color: theme.accentTextHex }}
                    >
                      <Swords className="w-3.5 h-3.5" />
                      <span>Play {stripParenthetical(variant.name)}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Rules Modal */}
      {activeModalVariant && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setActiveModalVariant(null)}>
          <div
            className="gm-panel rounded-2xl max-w-md w-full p-6 shadow-2xl border flex flex-col gap-4 animate-modal-reveal"
            style={{
              backgroundColor: theme.cardHex,
              borderColor: theme.cardBorderHex,
              color: theme.textPrimary
            }}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <VariantMiniBoard
                  variantId={activeModalVariant.id}
                  config={variantMetaMap.get(activeModalVariant.id)!.config}
                  sizePx={64}
                />
                <div className="min-w-0">
                  <h3 className="font-display text-base sm:text-lg font-extrabold truncate" style={{ color: theme.textPrimary }}>
                    {stripParenthetical(activeModalVariant.name)}
                  </h3>
                  <p className="text-xs font-semibold truncate" style={{ color: theme.accentHex }}>
                    {activeModalVariant.tagline}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveModalVariant(null)}
                className="p-1.5 rounded-lg hover:opacity-70 shrink-0 cursor-pointer"
                style={{ color: theme.textMutedHex }}
                aria-label="Close rules"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: theme.textSecondary }}>
              {activeModalVariant.description}
            </p>

            <div className="space-y-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider" style={{ color: theme.textMutedHex }}>
                Special Rules &amp; Mechanics
              </h4>
              <div className="flex flex-col gap-1.5">
                {activeModalVariant.specialRules.map((rule, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs" style={{ color: theme.textPrimary }}>
                    <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: theme.accentHex }} />
                    <span>{rule}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t" style={{ borderColor: theme.cardBorderHex }}>
              <button
                type="button"
                onClick={() => {
                  const id = activeModalVariant.id;
                  setActiveModalVariant(null);
                  handleForkToCustomMode(id);
                }}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold border hover:opacity-80 transition cursor-pointer"
                style={{
                  backgroundColor: theme.cardSecondaryHex,
                  borderColor: theme.cardBorderHex,
                  color: theme.textPrimary
                }}
              >
                Remix Rules
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = activeModalVariant.id;
                  setActiveModalVariant(null);
                  onSelectVariant(id);
                }}
                className="px-4 py-2 rounded-lg text-xs font-bold transition hover:opacity-90 cursor-pointer"
                style={{
                  backgroundColor: theme.accentHex,
                  color: theme.accentTextHex
                }}
              >
                Play
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
