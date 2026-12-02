import React, { useEffect, useState } from 'react';
import { AlertTriangle, BookOpen, Cpu, Crosshair, Crown, GraduationCap, Microscope, PenTool } from 'lucide-react';
import { useAppTheme } from '../context/ThemeContext';
import { OpeningTrainer } from './OpeningTrainer';
import { EndgameDrills } from './EndgameDrills';
import { AnalysisBoard } from './AnalysisBoard';
import { VisionTrainer } from './VisionTrainer';
import { PositionEditor } from './PositionEditor';
import { TrapTrainer } from './TrapTrainer';
import { EngineMatch } from './EngineMatch';
import { useMagneticGroup, useSpatialEntrance, useSpatialMotion } from '../hooks/useSpatialMotion';

export type TrainSection = 'openings' | 'traps' | 'endgames' | 'vision' | 'analysis' | 'engines' | 'editor';

interface TrainViewProps {
  initialSection?: TrainSection;
  sectionRequestKey?: number;
  onPlayFromFen?: (fen: string) => void;
}

const SECTIONS: { id: TrainSection; label: string; icon: React.ReactNode; blurb: string }[] = [
  {
    id: 'openings',
    label: 'Openings',
    icon: <BookOpen className="w-4 h-4" />,
    blurb: 'Learn a main line with arrows, then drill it from memory to earn stars.'
  },
  {
    id: 'traps',
    label: 'Traps',
    icon: <AlertTriangle className="w-4 h-4" />,
    blurb: 'Learn famous opening traps, then find the punishing move yourself on the board.'
  },
  {
    id: 'endgames',
    label: 'Endgames',
    icon: <Crown className="w-4 h-4" />,
    blurb: 'Convert classic endgames against the engine — mate, promote or hold the draw.'
  },
  {
    id: 'vision',
    label: 'Vision',
    icon: <Crosshair className="w-4 h-4" />,
    blurb: '30-second Coordinate Vision sprint — sharpen board sight without coordinate labels.'
  },
  {
    id: 'analysis',
    label: 'Analysis',
    icon: <Microscope className="w-4 h-4" />,
    blurb: 'Play both sides freely, browse the Opening Explorer, load any FEN/PGN, and see live engine lines.'
  },
  {
    id: 'engines',
    label: 'Engines',
    icon: <Cpu className="w-4 h-4" />,
    blurb: 'Pit two engines against each other at any strength and watch the battle unfold.'
  },
  {
    id: 'editor',
    label: 'Board Editor',
    icon: <PenTool className="w-4 h-4" />,
    blurb: 'Arrange custom pieces, configure castling & turn, and jump straight to Analysis or Play vs Engine.'
  }
];

/** Training hub: opening trainer, endgame drills, coordinate vision, free analysis board, and board editor. */
export const TrainView: React.FC<TrainViewProps> = ({ initialSection, sectionRequestKey, onPlayFromFen }) => {
  const { theme, settings } = useAppTheme();
  const [section, setSection] = useState<TrainSection>(initialSection ?? 'openings');
  const [analysisFenRequest, setAnalysisFenRequest] = useState<{ fen: string; key: number } | null>(null);
  const motion = useSpatialMotion(Boolean(settings.batterySaver));
  const entranceRef = useSpatialEntrance<HTMLDivElement>({ disabled: !motion });
  useMagneticGroup(entranceRef, !motion);

  useEffect(() => {
    if (initialSection) {
      setSection(initialSection);
    }
  }, [initialSection, sectionRequestKey]);

  const active = SECTIONS.find(s => s.id === section) ?? SECTIONS[0];

  return (
    <div ref={entranceRef} className="gm-stage max-w-7xl mx-auto px-3 sm:px-6 py-5 flex flex-col gap-5">
      <div
        data-gm-enter
        className="gm-panel rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{ backgroundColor: theme.cardHex, border: `1px solid ${theme.cardBorderHex}` }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: `${theme.accentHex}1f`, color: theme.accentHex }}
          >
            <span className="gm-icon3d gm-icon-pulse">
              <GraduationCap className="w-5 h-5" />
            </span>
          </div>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight" style={{ color: theme.textPrimary }}>
              Training
            </h1>
            <p className="text-xs sm:text-sm" style={{ color: theme.textSecondary }}>
              {active.blurb}
            </p>
          </div>
        </div>

        {SECTIONS.length > 1 && (
          <div
            role="tablist"
            aria-label="Training sections"
            className="flex flex-wrap p-1 rounded-xl self-start sm:self-auto"
            style={{ backgroundColor: theme.cardSecondaryHex, border: `1px solid ${theme.cardBorderHex}` }}
          >
            {SECTIONS.map(s => {
              const isActive = s.id === section;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSection(s.id)}
                  className={`${isActive ? 'gm-3d-btn gm-3d-compact' : ''} flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap`}
                  style={isActive ? { backgroundColor: theme.accentHex, color: theme.accentTextHex } : { color: theme.textSecondary }}
                >
                  <span className="gm-icon3d">{s.icon}</span>
                  {s.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {section === 'openings' && <OpeningTrainer />}
      {section === 'traps' && <TrapTrainer />}
      {section === 'endgames' && <EndgameDrills />}
      {section === 'engines' && <EngineMatch />}
      {section === 'vision' && <VisionTrainer />}
      {section === 'analysis' && (
        <AnalysisBoard
          initialFenRequest={analysisFenRequest}
          onPlayFromFen={onPlayFromFen}
        />
      )}
      {section === 'editor' && (
        <PositionEditor
          onAnalyzeFen={fen => {
            setAnalysisFenRequest(prev => ({ fen, key: (prev?.key ?? 0) + 1 }));
            setSection('analysis');
          }}
          onPlayFromFen={onPlayFromFen}
        />
      )}
    </div>
  );
};
