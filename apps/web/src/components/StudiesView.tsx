import React, { useMemo, useState } from 'react';
import { Chess, Square } from 'chess.js';
import {
  BookMarked,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  HelpCircle,
  Plus,
  RotateCcw,
  Trash2
} from 'lucide-react';
import { useAppTheme } from '../context/ThemeContext';
import { useSpatialView } from '../hooks/useSpatialMotion';
import { ChessBoard, getBoardMaxWidthPx } from './ChessBoard';
import { sounds } from '../utils/sound';

export type NagBadge = '' | '!' | '!!' | '?' | '?!' | '!?';

export interface StudyMoveNode {
  from: string;
  to: string;
  promotion?: string;
  san: string;
  comment?: string;
  nag?: NagBadge;
}

export interface StudyChapter {
  id: string;
  title: string;
  startFen: string;
  orientation: 'w' | 'b';
  moves: StudyMoveNode[];
  notes: string;
}

export interface ChessStudy {
  id: string;
  title: string;
  author: string;
  chapters: StudyChapter[];
}

const STUDIES_STORAGE_KEY = 'gm_studies_v1';
const START_FEN = new Chess().fen();

function buildSeedStudies(): ChessStudy[] {
  const buildNodes = (startFen: string, sans: string[], annotations: Record<number, { comment?: string; nag?: NagBadge }>): StudyMoveNode[] => {
    const chess = new Chess(startFen);
    const out: StudyMoveNode[] = [];
    for (let idx = 0; idx < sans.length; idx++) {
      try {
        const m = chess.move(sans[idx]);
        const ann = annotations[idx];
        out.push({
          from: m.from,
          to: m.to,
          promotion: m.promotion,
          san: m.san,
          comment: ann?.comment,
          nag: ann?.nag
        });
      } catch {
        break;
      }
    }
    return out;
  };

  return [
    {
      id: 'study-opera-game',
      title: "Morphy's Opera House Attack",
      author: 'GM Studio Library',
      chapters: [
        {
          id: 'ch-opera-main',
          title: '01. Rapid Development & Open Files',
          startFen: START_FEN,
          orientation: 'w',
          notes: 'Prioritize piece tempo over material when an opponent lags behind in development.',
          moves: buildNodes(
            START_FEN,
            ['e4', 'e5', 'Nf3', 'd6', 'd4', 'Bg4', 'dxe5', 'Bxf3', 'Qxf3', 'dxe5', 'Bc4', 'Nf6', 'Qb3', 'Qe7', 'Nc3'],
            {
              6: { comment: 'Opening the center immediately against Black’s bishop pin.', nag: '!' },
              12: { comment: 'Double attack targeting b7 and f7 simultaneously.', nag: '!' },
              14: { comment: 'Developing rather than grabbing b7 allows all pieces into the attack.', nag: '!!' }
            }
          )
        }
      ]
    },
    {
      id: 'study-lucena-bridge',
      title: 'Lucena & Rook Endgame Blueprint',
      author: 'GM Studio Library',
      chapters: [
        {
          id: 'ch-lucena-bridge',
          title: '01. Building the 4th-Rank Bridge',
          startFen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1',
          orientation: 'w',
          notes: 'Step 1: cut off the enemy king vertically. Step 2: lift your rook to the 4th rank to shield checks.',
          moves: buildNodes(
            '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1',
            ['Rd1+', 'Ke7', 'Rd4', 'Rb2', 'Kc7', 'Rc2+', 'Kb6', 'Rb2+', 'Kc6', 'Rc2+', 'Kb5', 'Rb2+', 'Rb4'],
            {
              0: { comment: 'Push the Black king another file away from the promotion path.', nag: '!' },
              2: { comment: 'The classic 4th-rank bridge lift — ready to interpose on b4 after walking the king out.', nag: '!!' },
              12: { comment: 'The rook shields the final check on b4 and the b7 pawn promotes.', nag: '!' }
            }
          )
        }
      ]
    }
  ];
}

function isStudyChapterValid(ch: StudyChapter): boolean {
  try {
    const board = new Chess(ch.startFen || START_FEN);
    for (const m of ch.moves || []) {
      board.move({ from: m.from, to: m.to, promotion: m.promotion });
    }
    return true;
  } catch {
    return false;
  }
}

function loadStudies(): ChessStudy[] {
  try {
    const raw = localStorage.getItem(STUDIES_STORAGE_KEY);
    if (!raw) return buildSeedStudies();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const valid = (parsed as ChessStudy[]).filter(
        st => Array.isArray(st.chapters) && st.chapters.length > 0 && st.chapters.every(isStudyChapterValid)
      );
      if (valid.length > 0) return valid;
    }
  } catch {
    // fallback
  }
  return buildSeedStudies();
}

function replayChapter(chapter: StudyChapter, cursor: number): Chess {
  let board: Chess;
  try {
    board = new Chess(chapter.startFen);
  } catch {
    board = new Chess();
  }
  for (const m of chapter.moves.slice(0, cursor)) {
    try {
      board.move({ from: m.from, to: m.to, promotion: m.promotion });
    } catch {
      break;
    }
  }
  return board;
}

/** Lichess-inspired Interactive Studies, Chapters, Move Annotations & Guess-the-Move Quiz. */
export const StudiesView: React.FC = () => {
  const { theme, settings } = useAppTheme();
  const viewRef = useSpatialView<HTMLDivElement>();

  const [studies, setStudies] = useState<ChessStudy[]>(() => loadStudies());
  const [studyId, setStudyId] = useState<string>(() => studies[0]?.id ?? '');
  const [chapterId, setChapterId] = useState<string>(() => studies[0]?.chapters[0]?.id ?? '');
  const [cursor, setCursor] = useState<number>(0);

  const [quizMode, setQuizMode] = useState(false);
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);
  const [newStudyTitle, setNewStudyTitle] = useState('');
  const [newChapterTitle, setNewChapterTitle] = useState('');
  const [newChapterPgnOrFen, setNewChapterPgnOrFen] = useState('');
  const [chapterInputError, setChapterInputError] = useState<string | null>(null);
  const [copiedPgn, setCopiedPgn] = useState(false);

  const persist = (next: ChessStudy[]) => {
    setStudies(next);
    try {
      localStorage.setItem(STUDIES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const activeStudy = studies.find(s => s.id === studyId) ?? studies[0];
  const activeChapter = activeStudy.chapters.find(c => c.id === chapterId) ?? activeStudy.chapters[0];
  const board = useMemo(() => replayChapter(activeChapter, cursor), [activeChapter, cursor]);

  const updateActiveChapter = (updater: (ch: StudyChapter) => StudyChapter) => {
    const next = studies.map(st =>
      st.id !== activeStudy.id
        ? st
        : {
            ...st,
            chapters: st.chapters.map(ch => (ch.id === activeChapter.id ? updater(ch) : ch))
          }
    );
    persist(next);
  };

  const handleMakeMove = ({ from, to, promotion }: { from: Square; to: Square; promotion?: string }) => {
    let played: StudyMoveNode;
    try {
      const probe = replayChapter(activeChapter, cursor);
      const m = probe.move({ from, to, promotion: promotion || 'q' });
      played = { from: m.from, to: m.to, promotion: m.promotion, san: m.san };
    } catch {
      return false;
    }

    if (quizMode && cursor < activeChapter.moves.length) {
      const expected = activeChapter.moves[cursor];
      if (played.san === expected.san || (played.from === expected.from && played.to === expected.to)) {
        sounds.playPuzzleSuccess();
        setCursor(cursor + 1);
        setQuizFeedback(`Correct: ${expected.san}${expected.nag ?? ''}`);
      } else {
        sounds.playBlunder();
        setQuizFeedback(`Try again — in this study chapter the main move is not ${played.san}.`);
      }
      return true;
    }

    sounds.playMove();
    const existingNext = activeChapter.moves[cursor];
    if (existingNext && existingNext.from === played.from && existingNext.to === played.to) {
      setCursor(cursor + 1);
      return true;
    }

    updateActiveChapter(ch => ({
      ...ch,
      moves: [...ch.moves.slice(0, cursor), played]
    }));
    setCursor(cursor + 1);
    return true;
  };

  const handleCreateStudy = () => {
    const title = newStudyTitle.trim();
    if (!title) return;
    const chId = `ch-${Date.now()}`;
    const created: ChessStudy = {
      id: `study-${Date.now()}`,
      title,
      author: 'You',
      chapters: [
        {
          id: chId,
          title: '01. Starting Chapter',
          startFen: START_FEN,
          orientation: 'w',
          moves: [],
          notes: ''
        }
      ]
    };
    persist([created, ...studies]);
    setStudyId(created.id);
    setChapterId(chId);
    setCursor(0);
    setNewStudyTitle('');
  };

  const handleAddChapter = () => {
    const title = newChapterTitle.trim() || `Chapter ${activeStudy.chapters.length + 1}`;
    const raw = newChapterPgnOrFen.trim();
    let startFen = START_FEN;
    let parsedMoves: StudyMoveNode[] = [];
    setChapterInputError(null);

    if (raw) {
      try {
        const fenBoard = new Chess(raw);
        startFen = fenBoard.fen();
      } catch {
        try {
          const pgnBoard = new Chess();
          pgnBoard.loadPgn(raw);
          const hist = pgnBoard.history({ verbose: true });
          startFen = hist[0]?.before ?? START_FEN;
          parsedMoves = hist.map(h => ({ from: h.from, to: h.to, promotion: h.promotion, san: h.san }));
        } catch {
          setChapterInputError('Could not parse FEN or PGN notation. Please verify your text.');
          return;
        }
      }
    }

    const created: StudyChapter = {
      id: `ch-${Date.now()}`,
      title,
      startFen,
      orientation: 'w',
      moves: parsedMoves,
      notes: ''
    };
    const next = studies.map(st =>
      st.id === activeStudy.id ? { ...st, chapters: [...st.chapters, created] } : st
    );
    persist(next);
    setChapterId(created.id);
    setCursor(0);
    setNewChapterTitle('');
    setNewChapterPgnOrFen('');
  };

  const handleDeleteChapter = (id: string) => {
    if (activeStudy.chapters.length <= 1) return;
    const remaining = activeStudy.chapters.filter(c => c.id !== id);
    const next = studies.map(st => (st.id === activeStudy.id ? { ...st, chapters: remaining } : st));
    persist(next);
    if (chapterId === id) {
      setChapterId(remaining[0].id);
      setCursor(0);
    }
  };

  const exportChapterPgn = async () => {
    const g = replayChapter(activeChapter, activeChapter.moves.length);
    try {
      await navigator.clipboard.writeText(g.pgn());
      setCopiedPgn(true);
      window.setTimeout(() => setCopiedPgn(false), 1500);
    } catch {
      /* ignore */
    }
  };

  const currentNode = cursor > 0 ? activeChapter.moves[cursor - 1] : null;
  const plateMaxWidth = `${getBoardMaxWidthPx(settings.boardSize)}px`;

  return (
    <div ref={viewRef} className="gm-stage grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left Column: Study & Chapter Browser */}
      <aside className="lg:col-span-3 flex flex-col gap-4">
        <div
          className="gm-panel rounded-xl p-4 flex flex-col gap-3"
          style={{ backgroundColor: theme.cardHex, border: `1px solid ${theme.cardBorderHex}` }}
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style={{ color: theme.accentHex }}>
            <BookMarked className="w-4 h-4" />
            <span>Studies</span>
          </div>

          <div className="flex flex-col gap-1">
            {studies.map(st => {
              const selected = st.id === activeStudy.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setStudyId(st.id);
                    setChapterId(st.chapters[0].id);
                    setCursor(0);
                    setQuizFeedback(null);
                  }}
                  className="text-left px-3 py-2 rounded-lg text-xs border transition cursor-pointer"
                  style={{
                    backgroundColor: selected ? `${theme.accentHex}18` : theme.cardSecondaryHex,
                    borderColor: selected ? `${theme.accentHex}55` : theme.cardBorderHex,
                    color: selected ? theme.accentHex : theme.textPrimary
                  }}
                >
                  <div className="font-bold truncate">{st.title}</div>
                  <div className="text-[10px] font-mono" style={{ color: theme.textMutedHex }}>
                    {st.chapters.length} {st.chapters.length === 1 ? 'chapter' : 'chapters'} · {st.author}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex gap-1.5 pt-2 border-t" style={{ borderColor: theme.cardBorderHex }}>
            <input
              type="text"
              value={newStudyTitle}
              onChange={e => setNewStudyTitle(e.target.value)}
              placeholder="New study title…"
              className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border text-xs focus:outline-none"
              style={{ backgroundColor: theme.cardSecondaryHex, borderColor: theme.cardBorderHex, color: theme.textPrimary }}
            />
            <button
              type="button"
              onClick={handleCreateStudy}
              aria-label="Create study"
              className="px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
              style={{ backgroundColor: theme.accentHex, color: theme.accentTextHex }}
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Chapters inside active study */}
        <div
          className="gm-panel rounded-xl p-4 flex flex-col gap-2.5"
          style={{ backgroundColor: theme.cardHex, border: `1px solid ${theme.cardBorderHex}` }}
        >
          <div className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.textSecondary }}>
            Chapters ({activeStudy.chapters.length})
          </div>
          <div className="flex flex-col gap-1">
            {activeStudy.chapters.map(ch => {
              const selected = ch.id === activeChapter.id;
              return (
                <div
                  key={ch.id}
                  className="flex items-center justify-between gap-1 px-2.5 py-1.5 rounded-lg border text-xs"
                  style={{
                    backgroundColor: selected ? `${theme.accentHex}18` : theme.cardSecondaryHex,
                    borderColor: selected ? `${theme.accentHex}55` : theme.cardBorderHex
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setChapterId(ch.id);
                      setCursor(0);
                      setQuizFeedback(null);
                    }}
                    className="flex-1 min-w-0 text-left font-semibold truncate cursor-pointer"
                    style={{ color: selected ? theme.accentHex : theme.textPrimary }}
                  >
                    {ch.title}
                  </button>
                  {activeStudy.chapters.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteChapter(ch.id)}
                      aria-label={`Delete ${ch.title}`}
                      className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
                      style={{ color: theme.textMutedHex }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="space-y-1.5 pt-2 border-t" style={{ borderColor: theme.cardBorderHex }}>
            <input
              type="text"
              value={newChapterTitle}
              onChange={e => setNewChapterTitle(e.target.value)}
              placeholder="New chapter name"
              className="w-full px-2.5 py-1.5 rounded-lg border text-xs focus:outline-none"
              style={{ backgroundColor: theme.cardSecondaryHex, borderColor: theme.cardBorderHex, color: theme.textPrimary }}
            />
            <input
              type="text"
              value={newChapterPgnOrFen}
              onChange={e => {
                setNewChapterPgnOrFen(e.target.value);
                if (chapterInputError) setChapterInputError(null);
              }}
              placeholder="Optional FEN or PGN"
              className="w-full px-2.5 py-1.5 rounded-lg border text-[11px] font-mono focus:outline-none"
              style={{ backgroundColor: theme.cardSecondaryHex, borderColor: theme.cardBorderHex, color: theme.textPrimary }}
            />
            {chapterInputError && (
              <div className="text-[11px] font-semibold text-rose-400 px-1">
                {chapterInputError}
              </div>
            )}
            <button
              type="button"
              onClick={handleAddChapter}
              className="w-full py-1.5 rounded-lg border text-xs font-bold cursor-pointer"
              style={{ borderColor: theme.cardBorderHex, color: theme.textPrimary, backgroundColor: theme.cardSecondaryHex }}
            >
              Add Chapter
            </button>
          </div>
        </div>
      </aside>

      {/* Center: Interactive Board */}
      <div className="lg:col-span-5 flex flex-col items-center gap-2.5">
        <div
          className="w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold"
          style={{ maxWidth: plateMaxWidth, backgroundColor: theme.cardHex, borderColor: theme.cardBorderHex }}
        >
          <span className="truncate" style={{ color: theme.textPrimary }}>
            {activeChapter.title}
          </span>
          <button
            type="button"
            onClick={() => {
              setQuizMode(q => !q);
              setQuizFeedback(null);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer shrink-0 whitespace-nowrap"
            style={
              quizMode
                ? { backgroundColor: theme.accentHex, color: theme.accentTextHex }
                : { backgroundColor: theme.cardSecondaryHex, color: theme.textSecondary }
            }
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{quizMode ? 'Quiz Mode On' : 'Quiz Mode'}</span>
          </button>
        </div>

        <ChessBoard
          chess={board}
          isFlipped={activeChapter.orientation === 'b'}
          premoveMode="off"
          onMakeMove={handleMakeMove}
        />

        <div className="w-full flex gap-2" style={{ maxWidth: plateMaxWidth }}>
          <button
            type="button"
            onClick={() => setCursor(0)}
            disabled={cursor === 0}
            className="gm-3d-btn-surface flex-1 py-2 rounded-lg border text-xs font-bold disabled:opacity-30 cursor-pointer flex items-center justify-center"
            style={{ borderColor: theme.cardBorderHex, color: theme.textPrimary }}
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setCursor(c => Math.max(0, c - 1))}
            disabled={cursor === 0}
            className="gm-3d-btn-surface flex-1 py-2 rounded-lg border text-xs font-bold disabled:opacity-30 cursor-pointer flex items-center justify-center"
            style={{ borderColor: theme.cardBorderHex, color: theme.textPrimary }}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setCursor(c => Math.min(activeChapter.moves.length, c + 1))}
            disabled={cursor >= activeChapter.moves.length || quizMode}
            className="gm-3d-btn-surface flex-1 py-2 rounded-lg border text-xs font-bold disabled:opacity-30 cursor-pointer flex items-center justify-center"
            style={{ borderColor: theme.cardBorderHex, color: theme.textPrimary }}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={exportChapterPgn}
            className="gm-3d-btn-surface flex-1 py-2 rounded-lg border text-xs font-bold cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap"
            style={{ borderColor: theme.cardBorderHex, color: theme.accentHex }}
          >
            {copiedPgn ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>PGN</span>
          </button>
        </div>
      </div>

      {/* Right Column: Move Notation, NAGs & Chapter Comments */}
      <div className="lg:col-span-4 flex flex-col gap-4">
        {quizFeedback && (
          <div
            role="status"
            className="rounded-xl p-3 border text-xs font-semibold"
            style={{
              backgroundColor: quizFeedback.startsWith('Correct') ? '#10b98118' : '#f43f5e16',
              borderColor: quizFeedback.startsWith('Correct') ? '#10b98155' : '#f43f5e55',
              color: theme.textPrimary
            }}
          >
            {quizFeedback}
          </div>
        )}

        <div
          className="gm-panel rounded-xl p-4 flex flex-col gap-3"
          style={{ backgroundColor: theme.cardHex, border: `1px solid ${theme.cardBorderHex}` }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.textSecondary }}>
              Chapter Moves
            </span>
            <span className="font-mono text-[11px]" style={{ color: theme.textMutedHex }}>
              {cursor} / {activeChapter.moves.length}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 font-mono text-xs max-h-48 overflow-y-auto">
            {activeChapter.moves.length === 0 ? (
              <span style={{ color: theme.textMutedHex }}>
                Play moves on the board to record this chapter’s line.
              </span>
            ) : (
              activeChapter.moves.map((m, idx) => {
                if (quizMode && idx >= cursor) return null;
                const active = idx + 1 === cursor;
                const moveNo = idx % 2 === 0 ? `${Math.floor(idx / 2) + 1}. ` : '';
                return (
                  <button
                    key={`${m.san}-${idx}`}
                    type="button"
                    onClick={() => setCursor(idx + 1)}
                    className="px-2 py-1 rounded-md font-bold cursor-pointer"
                    style={
                      active
                        ? { backgroundColor: theme.accentHex, color: theme.accentTextHex }
                        : { backgroundColor: theme.cardSecondaryHex, color: theme.textPrimary }
                    }
                  >
                    {moveNo}{m.san}{m.nag ?? ''}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Move Annotation & NAG Editor */}
        <div
          className="gm-panel rounded-xl p-4 flex flex-col gap-3"
          style={{ backgroundColor: theme.cardHex, border: `1px solid ${theme.cardBorderHex}` }}
        >
          <div className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.textSecondary }}>
            {currentNode ? `Annotate ${currentNode.san}` : 'Chapter Overview Notes'}
          </div>

          {currentNode && (
            <div className="flex flex-wrap gap-1.5">
              {(['', '!', '!!', '!?','?!', '?'] as NagBadge[]).map(nag => (
                <button
                  key={nag || 'none'}
                  type="button"
                  onClick={() =>
                    updateActiveChapter(ch => ({
                      ...ch,
                      moves: ch.moves.map((mv, i) => (i === cursor - 1 ? { ...mv, nag } : mv))
                    }))
                  }
                  className="px-2.5 py-1 rounded-md border text-xs font-mono font-bold cursor-pointer"
                  style={
                    (currentNode.nag ?? '') === nag
                      ? { backgroundColor: theme.accentHex, borderColor: theme.accentHex, color: theme.accentTextHex }
                      : { backgroundColor: theme.cardSecondaryHex, borderColor: theme.cardBorderHex, color: theme.textSecondary }
                  }
                >
                  {nag || 'Clear'}
                </button>
              ))}
            </div>
          )}

          <textarea
            rows={4}
            value={currentNode ? currentNode.comment ?? '' : activeChapter.notes}
            onChange={e => {
              const text = e.target.value;
              if (currentNode) {
                updateActiveChapter(ch => ({
                  ...ch,
                  moves: ch.moves.map((mv, i) => (i === cursor - 1 ? { ...mv, comment: text } : mv))
                }));
              } else {
                updateActiveChapter(ch => ({ ...ch, notes: text }));
              }
            }}
            placeholder={
              currentNode
                ? 'Write tactical or strategic notes for this move…'
                : 'Summarize the core plan for this chapter…'
            }
            className="w-full p-2.5 rounded-lg border text-xs leading-relaxed focus:outline-none"
            style={{ backgroundColor: theme.cardSecondaryHex, borderColor: theme.cardBorderHex, color: theme.textPrimary }}
          />
        </div>
      </div>
    </div>
  );
};
