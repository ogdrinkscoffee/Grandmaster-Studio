import React, { useState } from 'react';
import {
  Home,
  Swords,
  Compass,
  Trophy,
  Brain,
  BarChart3,
  Settings,
  BatteryCharging,
  WifiOff,
  Palette,
  Sun,
  Moon,
  GraduationCap,
  Keyboard,
  Smartphone,
  Menu,
  X,
  Globe,
  UserCheck,
  BookOpen,
  AlertTriangle,
  BookMarked,
  Crown,
  Activity,
  Layers,
  Microscope,
  PenTool,
  Crosshair,
  Cpu,
  Users,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';
import { AppThemeId } from '../types/chess';
import { APP_THEME_FAMILIES } from '../theme/themes';
import {
  AnalyzeSection,
  AppTab,
  AppViewProps,
  LearnSection,
  PlaySection,
  PuzzlesSection
} from './AppViewProps';
import { HomeView } from './HomeView';
import { PlayView } from './PlayView';
import { VariantsView } from './VariantsView';
import { TournamentView } from './TournamentView';
import { EngineMatch } from './EngineMatch';
import { PuzzlesView } from './PuzzlesView';
import { VisionTrainer } from './VisionTrainer';
import { CoachView } from './CoachView';
import { OpeningTrainer } from './OpeningTrainer';
import { TrapTrainer } from './TrapTrainer';
import { StudiesView } from './StudiesView';
import { EndgameDrills } from './EndgameDrills';
import { DashboardView } from './DashboardView';
import { Scouting360View } from './Scouting360View';
import { GameReviewView } from './GameReviewView';
import { BatchAnalyzerView } from './BatchAnalyzerView';
import { AnalysisBoard } from './AnalysisBoard';
import { PositionEditor } from './PositionEditor';
import { CoursesView } from './CoursesView';
import { KeyboardShortcutsModal } from './KeyboardShortcutsModal';
import { AchievementToast } from './Achievements';
import { SettingsModal } from './SettingsModal';
import { AndroidAppModal } from './AndroidAppModal';
import { LegalModal } from './LegalModal';
import { AuthModal } from './AuthModal';
import { CookieConsentBanner } from './CookieConsentBanner';
import { ChessPieceIcon } from './ChessPieces';
import { useSpatialEntrance, useSpatialMotion } from '../hooks/useSpatialMotion';

const PRIMARY_NAV_ITEMS: { id: AppTab; label: string; icon: React.ReactNode }[] = [
  { id: 'home', label: 'Home', icon: <Home className="w-[18px] h-[18px] lg:w-4 lg:h-4 shrink-0" /> },
  { id: 'play', label: 'Play', icon: <Swords className="w-[18px] h-[18px] lg:w-4 lg:h-4 shrink-0" /> },
  { id: 'puzzles', label: 'Puzzles', icon: <Trophy className="w-[18px] h-[18px] lg:w-4 lg:h-4 shrink-0" /> },
  { id: 'learn', label: 'Learn', icon: <GraduationCap className="w-[18px] h-[18px] lg:w-4 lg:h-4 shrink-0" /> },
  { id: 'analyze', label: 'Analyze', icon: <BarChart3 className="w-[18px] h-[18px] lg:w-4 lg:h-4 shrink-0" /> },
  { id: 'courses', label: 'Courses', icon: <BookOpen className="w-[18px] h-[18px] lg:w-4 lg:h-4 shrink-0" /> }
];

export const DesktopView: React.FC<AppViewProps> = ({
  activeTab,
  onSelectTab,
  onSelectNavTab,
  playSection,
  onSelectPlaySection,
  puzzlesSection,
  onSelectPuzzlesSection,
  learnSection,
  onSelectLearnSection,
  analyzeSection,
  onSelectAnalyzeSection,
  activeVariant,
  activeCustomVariant,
  variantsSubTab,
  studioSeedConfig,
  onSelectVariantToPlay,
  onPlayCustomInArena,
  onEditVariantRules,
  quickPlayRequest,
  onQuickPlay,
  lastTournamentResult,
  initialPlayFenRequest,
  onPlayFromFen,
  selectedCourseBookId,
  onConsumeSelectedCourseBook,
  selectedReviewGame,
  recommendedPuzzleTheme,
  onStartRecommendedPuzzles,
  dailyPuzzleRequestKey,
  onOpenDailyPuzzle,
  botChallengeRequest,
  onChallengeAdaptiveBot,
  onSelectCoach,
  profile,
  matches,
  currentAppTheme,
  isLightMode,
  displayHeaderRapidElo,
  isOnline,
  achievementStatuses,
  activeToast,
  onDismissToast,
  isSettingsOpen,
  settingsInitialTab,
  onOpenSettings,
  onCloseSettings,
  isShortcutsOpen,
  onOpenShortcuts,
  onCloseShortcuts,
  isApkModalOpen,
  onOpenApkModal,
  onCloseApkModal,
  isLegalModalOpen,
  legalInitialTab,
  onOpenLegalModal,
  onCloseLegalModal,
  firebaseUser,
  publicProfile,
  isAuthModalOpen,
  onOpenAuthModal,
  onCloseAuthModal,
  onPublicProfileUpdated,
  onAccountDeleted,
  pendingChallengeCode,
  onConsumeChallengeCode,
  onOnlineEloUpdated,
  cookieConsent,
  isCookieBannerOpen,
  onSelectCookieConsent,
  onReopenCookieBanner,
  onCloseCookieBanner,
  onSaveGame,
  onUpdateMatch,
  onBatchImportGames,
  onRunGameReview,
  onImportGame,
  onUpdatePuzzleElo,
  onUpdateSettings,
  onToggleColorMode,
  onSelectAppTheme,
  onToggleShortcutSetting,
  onUpdateProfile,
  onRestoreDataPayload,
  onResetLocalData,
  onGlobalHelpAction: _onGlobalHelpAction
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sidebarHidden, setSidebarHidden] = useState<boolean>(() => {
    try {
      return localStorage.getItem('gm_sidebar_hidden') === '1';
    } catch {
      return false;
    }
  });
  const [analysisBoardFenRequest, setAnalysisBoardFenRequest] = useState<{ fen: string; key: number } | null>(null);
  const motion = useSpatialMotion(Boolean(profile.settings.batterySaver));
  const shellEntranceRef = useSpatialEntrance<HTMLDivElement>({
    disabled: !motion,
    selector: '[data-gm-shell-enter]',
    stagger: 0.04,
    distance: 18
  });

  const toggleSidebarHidden = (next: boolean) => {
    setSidebarHidden(next);
    try {
      localStorage.setItem('gm_sidebar_hidden', next ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  };

  const handleNavClick = (tab: AppTab) => {
    onSelectNavTab(tab);
    setDrawerOpen(false);
  };

  const renderSubNav = <T extends string>(
    label: string,
    items: { id: T; label: string; icon: React.ReactNode }[],
    current: T,
    onChange: (id: T) => void
  ) => (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-2.5 pb-0">
      <nav
        aria-label={label}
        className="flex items-center gap-1 overflow-x-auto p-1 rounded-xl border"
        style={{ backgroundColor: themeOrHex(currentAppTheme.cardHex), borderColor: currentAppTheme.cardBorderHex }}
      >
        {items.map(item => {
          const active = item.id === current;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-bold transition whitespace-nowrap shrink-0 cursor-pointer"
              style={
                active
                  ? { backgroundColor: currentAppTheme.accentHex, color: currentAppTheme.accentTextHex }
                  : { color: currentAppTheme.textSecondary }
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );

  function themeOrHex(hex: string) {
    return hex;
  }

  const SidebarContent = (
    <div className="flex flex-col h-full justify-between p-3.5 gap-4">
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-2 px-1">
          <button
            type="button"
            data-gm-shell-enter
            onClick={() => handleNavClick('home')}
            className="gm-lift flex items-center gap-2.5 cursor-pointer group select-none text-left focus:outline-none min-w-0"
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center p-1.5 transition-transform group-hover:scale-105 shrink-0"
              style={{
                backgroundImage: `linear-gradient(135deg, ${currentAppTheme.accentHex}33, ${currentAppTheme.accent2Hex}26)`,
                backgroundColor: currentAppTheme.cardSecondaryHex,
                border: `1px solid ${currentAppTheme.accentHex}55`,
                boxShadow: `0 0 18px -4px ${currentAppTheme.accentHex}55`
              }}
            >
              <span className="gm-icon3d gm-icon-chip w-full h-full">
                <ChessPieceIcon type="n" color="w" set={profile.settings.pieceSet} className="w-6 h-6" />
              </span>
            </div>
            <div className="min-w-0">
              <div className="font-display font-extrabold text-sm tracking-tight truncate" style={{ color: currentAppTheme.textPrimary }}>
                Grandmaster
              </div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-widest" style={{ color: currentAppTheme.accentHex }}>
                Studio
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => toggleSidebarHidden(true)}
            aria-label="Hide navigation sidebar"
            title="Hide navigation sidebar"
            className="gm-3d-btn-surface gm-3d-compact hidden lg:inline-flex items-center justify-center p-1.5 rounded-lg border cursor-pointer transition hover:opacity-85 shrink-0"
            style={{
              backgroundColor: currentAppTheme.cardSecondaryHex,
              borderColor: currentAppTheme.cardBorderHex,
              color: currentAppTheme.textSecondary
            }}
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close navigation menu"
            className="gm-3d-btn-surface gm-3d-compact lg:hidden p-1.5 rounded-lg border cursor-pointer"
            style={{
              backgroundColor: currentAppTheme.cardSecondaryHex,
              borderColor: currentAppTheme.cardBorderHex,
              color: currentAppTheme.textSecondary
            }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 6 Core Pillars Vertical Navigation */}
        <nav className="gm-stage flex flex-col gap-1" aria-label="Main navigation">
          {PRIMARY_NAV_ITEMS.map(item => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-gm-shell-enter
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleNavClick(item.id)}
                className="gm-3d-nav relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer text-left whitespace-nowrap"
                style={{
                  backgroundColor: isActive ? `${currentAppTheme.accentHex}1c` : 'transparent',
                  color: isActive ? currentAppTheme.accentHex : currentAppTheme.textSecondary
                }}
              >
                {isActive && (
                  <span
                    className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full"
                    style={{ backgroundColor: currentAppTheme.accentHex }}
                  />
                )}
                <span className="gm-icon3d">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Rail: Elo Badge, Account, Android APK Button, Theme & Utility Controls */}
      <div className="flex flex-col gap-2.5 pt-3 border-t" style={{ borderColor: currentAppTheme.cardBorderHex }}>
        <div data-gm-shell-enter className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              onSelectAnalyzeSection('overview');
              onSelectTab('analyze');
            }}
            className="flex-1 min-w-0 flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border text-xs font-mono font-bold transition hover:opacity-90 cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: currentAppTheme.cardSecondaryHex,
              borderColor: currentAppTheme.cardBorderHex,
              color: currentAppTheme.textPrimary
            }}
            title="View Rating & Stats Overview"
          >
            <span className="truncate">{profile.username}</span>
            <span className="shrink-0" style={{ color: currentAppTheme.accentHex }}>{displayHeaderRapidElo} Elo</span>
          </button>
          {profile.settings.batterySaver && (
            <span
              className="flex items-center gap-1 text-[10px] font-semibold px-2 py-2 rounded-xl border shrink-0"
              style={{ color: currentAppTheme.accentHex, borderColor: currentAppTheme.cardBorderHex }}
              title="Battery Saver"
            >
              <BatteryCharging className="w-3 h-3" />
              <span>Eco</span>
            </span>
          )}
          {!isOnline && (
            <span
              className="flex items-center gap-1 text-[10px] font-mono text-amber-500 px-2 py-2 rounded-xl border shrink-0"
              style={{ borderColor: currentAppTheme.cardBorderHex }}
              title="Offline"
            >
              <WifiOff className="w-3 h-3" />
            </span>
          )}
        </div>

        <button
          type="button"
          data-gm-shell-enter
          onClick={() => {
            setDrawerOpen(false);
            onOpenAuthModal();
          }}
          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl border font-bold text-xs transition hover:opacity-90 cursor-pointer whitespace-nowrap"
          style={{
            backgroundColor: firebaseUser ? `${currentAppTheme.accentHex}16` : currentAppTheme.cardSecondaryHex,
            borderColor: firebaseUser ? `${currentAppTheme.accentHex}55` : currentAppTheme.cardBorderHex,
            color: currentAppTheme.textPrimary
          }}
        >
          <span className="flex items-center gap-2 min-w-0">
            {firebaseUser ? (
              <UserCheck className="w-4 h-4 shrink-0" style={{ color: currentAppTheme.accentHex }} />
            ) : (
              <Globe className="w-4 h-4 shrink-0" style={{ color: currentAppTheme.accentHex }} />
            )}
            <span className="truncate">
              {firebaseUser ? (publicProfile?.username || firebaseUser.displayName || 'Account') : 'Sign In'}
            </span>
          </span>
          {firebaseUser && publicProfile && (
            <span className="font-mono text-[10px] shrink-0" style={{ color: currentAppTheme.accentHex }}>
              {publicProfile.rapidElo}
            </span>
          )}
        </button>

        <button
          type="button"
          data-gm-shell-enter
          onClick={() => {
            setDrawerOpen(false);
            onOpenApkModal();
          }}
          className="gm-3d-btn w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl font-bold text-xs transition hover:opacity-90 active:scale-[0.98] cursor-pointer whitespace-nowrap"
          style={{
            backgroundColor: currentAppTheme.accentHex,
            color: currentAppTheme.accentTextHex
          }}
        >
          <Smartphone className="w-4 h-4 shrink-0" />
          <span>Install Android APK</span>
        </button>

        <label
          data-gm-shell-enter
          className="flex items-center gap-2 px-2.5 py-2 rounded-xl border text-xs cursor-pointer"
          style={{
            backgroundColor: currentAppTheme.cardSecondaryHex,
            borderColor: currentAppTheme.cardBorderHex
          }}
        >
          <Palette className="w-3.5 h-3.5 shrink-0" style={{ color: currentAppTheme.accentHex }} />
          <select
            value={currentAppTheme.id}
            aria-label="Select app theme"
            onChange={e => onSelectAppTheme(e.target.value as AppThemeId)}
            className="w-full bg-transparent text-xs font-semibold focus:outline-none cursor-pointer"
            style={{ color: currentAppTheme.textPrimary }}
          >
            {APP_THEME_FAMILIES.map(t => (
              <option
                key={t.id}
                value={t.id}
                style={{ backgroundColor: currentAppTheme.cardHex, color: currentAppTheme.textPrimary }}
              >
                {t.name}
              </option>
            ))}
          </select>
        </label>

        <div data-gm-shell-enter className="flex items-center justify-between gap-2">
          <button
            type="button"
            role="switch"
            aria-checked={isLightMode}
            aria-label="Light mode"
            title={isLightMode ? 'Switch to dark mode' : 'Switch to light mode'}
            onClick={onToggleColorMode}
            className="relative h-8 w-[58px] rounded-full border shrink-0 cursor-pointer"
            style={{
              backgroundColor: 'var(--gm-card-2)',
              borderColor: 'var(--gm-border)'
            }}
          >
            <Moon className="absolute left-[9px] top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: 'var(--gm-muted)' }} />
            <Sun className="absolute right-[9px] top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: 'var(--gm-muted)' }} />
            <span
              className="absolute top-[3px] left-[3px] w-6 h-6 rounded-full flex items-center justify-center shadow-md transition-transform duration-150"
              style={{
                transform: isLightMode ? 'translateX(26px)' : 'translateX(0px)',
                backgroundImage: 'linear-gradient(135deg, var(--gm-accent), var(--gm-accent-2))',
                color: 'var(--gm-accent-text)'
              }}
            >
              {isLightMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                onOpenShortcuts();
              }}
              aria-label="Keyboard shortcuts"
              className="gm-3d-btn-surface gm-3d-compact inline-flex p-2 rounded-lg border transition hover:opacity-80 cursor-pointer"
              style={{
                backgroundColor: currentAppTheme.cardSecondaryHex,
                borderColor: currentAppTheme.cardBorderHex,
                color: currentAppTheme.textPrimary
              }}
              title="Keyboard Shortcuts (?)"
            >
              <Keyboard className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                onOpenSettings(undefined);
              }}
              aria-label="Open settings"
              className="gm-3d-btn-surface gm-3d-compact inline-flex p-2 rounded-lg border transition hover:opacity-80 cursor-pointer"
              style={{
                backgroundColor: currentAppTheme.cardSecondaryHex,
                borderColor: currentAppTheme.cardBorderHex,
                color: currentAppTheme.textPrimary
              }}
              title="Customization & Settings (,)"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const reviewTarget = selectedReviewGame ?? matches[0] ?? null;

  return (
    <div
      ref={shellEntranceRef}
      className="relative isolate min-h-screen flex"
      style={{ color: 'var(--gm-text)' }}
    >
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 pointer-events-none"
        style={{
          backgroundColor: 'var(--bg-color)',
          backgroundImage: 'var(--bg-gradient)',
          transform: 'translateZ(0)'
        }}
      />

      {/* Desktop Left Navigation Sidebar */}
      {!sidebarHidden && (
        <aside
          className="hidden lg:flex lg:flex-col w-56 xl:w-60 shrink-0 sticky top-0 h-screen border-r z-30"
          style={{
            backgroundColor: currentAppTheme.cardHex,
            borderColor: currentAppTheme.cardBorderHex
          }}
        >
          {SidebarContent}
        </aside>
      )}

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/65 backdrop-blur-xs flex"
          onMouseDown={e => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <aside
            className="w-64 max-w-[82vw] h-full border-r shadow-2xl"
            style={{
              backgroundColor: currentAppTheme.cardHex,
              borderColor: currentAppTheme.cardBorderHex
            }}
          >
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Mobile drawer toggle button */}
      {!drawerOpen && (
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open navigation menu"
          className="lg:hidden fixed top-3 left-3 z-40 p-2.5 rounded-xl border shadow-lg cursor-pointer flex items-center justify-center"
          style={{
            backgroundColor: currentAppTheme.cardHex,
            borderColor: currentAppTheme.cardBorderHex,
            color: currentAppTheme.textPrimary
          }}
        >
          <Menu className="w-5 h-5" style={{ color: currentAppTheme.accentHex }} />
        </button>
      )}

      {/* Desktop floating reopen sidebar button when hidden */}
      {sidebarHidden && (
        <button
          type="button"
          onClick={() => toggleSidebarHidden(false)}
          aria-label="Show navigation sidebar"
          title="Show navigation sidebar"
          className="hidden lg:flex fixed top-3 left-3 z-40 p-2 rounded-xl border shadow-lg cursor-pointer items-center justify-center transition hover:opacity-90"
          style={{
            backgroundColor: currentAppTheme.cardHex,
            borderColor: currentAppTheme.cardBorderHex,
            color: currentAppTheme.textPrimary
          }}
        >
          <PanelLeftOpen className="w-4 h-4" style={{ color: currentAppTheme.accentHex }} />
        </button>
      )}

      {/* Right Content Shell */}
      <div className={`flex-1 min-w-0 flex flex-col${sidebarHidden ? ' lg:pl-14' : ''}`}>

        {/* Main Workspace (pb-20 clears mobile bottom tab bar cleanly; zero excess bottom padding on desktop non-Home views) */}
        <main className={activeTab === 'home' ? 'flex-1 pb-20 lg:pb-6' : 'flex-1 pb-20 lg:pb-0'}>
          {activeTab === 'home' && (
            <HomeView
              profile={profile}
              matches={matches}
              onQuickPlay={onQuickPlay}
              onSelectTab={onSelectNavTab}
              onOpenPlaySection={section => {
                onSelectPlaySection(section);
                onSelectTab('play');
              }}
              onOpenPuzzlesSection={section => {
                onSelectPuzzlesSection(section);
                onSelectTab('puzzles');
              }}
              onOpenLearnSection={section => {
                onSelectLearnSection(section);
                onSelectTab('learn');
              }}
              onOpenAnalyzeSection={section => {
                onSelectAnalyzeSection(section);
                onSelectTab('analyze');
              }}
              onOpenDailyPuzzle={onOpenDailyPuzzle}
              onReviewGame={onRunGameReview}
              onOpenApkModal={onOpenApkModal}
            />
          )}

          {activeTab === 'play' && (
            <div>
              {renderSubNav<PlaySection>(
                'Play Hub Sections',
                [
                  { id: 'arena', label: 'Bots & AI', icon: <Swords className="w-3.5 h-3.5" /> },
                  { id: 'online', label: 'Online', icon: <Globe className="w-3.5 h-3.5" /> },
                  { id: 'local_2p', label: 'Pass & Play', icon: <Users className="w-3.5 h-3.5" /> },
                  { id: 'variants', label: 'Variants', icon: <Compass className="w-3.5 h-3.5" /> },
                  { id: 'tournaments', label: 'Tournaments', icon: <Trophy className="w-3.5 h-3.5" /> },
                  { id: 'engines', label: 'Engines', icon: <Cpu className="w-3.5 h-3.5" /> }
                ],
                playSection,
                next => {
                  onSelectPlaySection(next);
                  if (next === 'online') onQuickPlay({ presetId: 'rapid_10_0', mode: 'online', variant: 'standard' });
                  else if (next === 'local_2p') onQuickPlay({ presetId: 'rapid_10_0', mode: 'local_2p', variant: 'standard' });
                }
              )}

              {(playSection === 'arena' || playSection === 'online' || playSection === 'local_2p') && (
                <PlayView
                  initialVariant={activeVariant}
                  customVariantConfig={activeCustomVariant}
                  settings={profile.settings}
                  playerRapidElo={profile.ratings.rapid}
                  recentGames={matches}
                  botChallengeRequest={botChallengeRequest}
                  quickPlayRequest={quickPlayRequest}
                  initialFenRequest={initialPlayFenRequest}
                  firebaseUser={firebaseUser}
                  publicProfile={publicProfile}
                  pendingChallengeCode={pendingChallengeCode}
                  onConsumeChallengeCode={onConsumeChallengeCode}
                  onOpenAuthModal={onOpenAuthModal}
                  onOnlineEloUpdated={onOnlineEloUpdated}
                  onSaveGame={onSaveGame}
                  onRunGameReview={onRunGameReview}
                  onUpdateSettings={onUpdateSettings}
                  onEditVariantRules={onEditVariantRules}
                />
              )}

              {playSection === 'variants' && (
                <VariantsView
                  initialSubTab={variantsSubTab}
                  initialCustomConfig={studioSeedConfig}
                  onSelectVariant={onSelectVariantToPlay}
                  onPlayCustomInArena={onPlayCustomInArena}
                />
              )}

              {playSection === 'tournaments' && (
                <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3">
                  <TournamentView
                    username={profile.username}
                    userRapidElo={profile.ratings.rapid}
                    lastFinishedTournamentResult={lastTournamentResult}
                    onStartRoundMatch={req => {
                      onQuickPlay(req);
                      onSelectPlaySection('arena');
                    }}
                  />
                </div>
              )}

              {playSection === 'engines' && (
                <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3">
                  <EngineMatch />
                </div>
              )}
            </div>
          )}

          {activeTab === 'puzzles' && (
            <div>
              {renderSubNav<PuzzlesSection>(
                'Puzzles Hub Sections',
                [
                  { id: 'tactics', label: 'Tactics & Rush', icon: <Trophy className="w-3.5 h-3.5" /> },
                  { id: 'vision', label: 'Vision & Blindfold', icon: <Crosshair className="w-3.5 h-3.5" /> }
                ],
                puzzlesSection,
                onSelectPuzzlesSection
              )}

              {puzzlesSection === 'tactics' && (
                <PuzzlesView
                  userPuzzleElo={profile.ratings.puzzles}
                  initialTheme={recommendedPuzzleTheme}
                  initialDailyRequestKey={dailyPuzzleRequestKey}
                  onRatingChange={onUpdatePuzzleElo}
                />
              )}

              {puzzlesSection === 'vision' && (
                <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3">
                  <VisionTrainer />
                </div>
              )}
            </div>
          )}

          {activeTab === 'learn' && (
            <div>
              {renderSubNav<LearnSection>(
                'Learn Hub Sections',
                [
                  { id: 'coaches', label: 'Coaches', icon: <Brain className="w-3.5 h-3.5" /> },
                  { id: 'openings', label: 'Openings', icon: <BookOpen className="w-3.5 h-3.5" /> },
                  { id: 'traps', label: 'Traps', icon: <AlertTriangle className="w-3.5 h-3.5" /> },
                  { id: 'studies', label: 'Studies', icon: <BookMarked className="w-3.5 h-3.5" /> },
                  { id: 'endgames', label: 'Endgames', icon: <Crown className="w-3.5 h-3.5" /> }
                ],
                learnSection,
                onSelectLearnSection
              )}

              {learnSection === 'coaches' && (
                <CoachView
                  profile={profile}
                  recentGames={matches}
                  onStartRecommendedPuzzles={onStartRecommendedPuzzles}
                  onChallengeAdaptiveBot={onChallengeAdaptiveBot}
                  onSelectCoach={onSelectCoach}
                />
              )}

              {learnSection === 'openings' && (
                <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3">
                  <OpeningTrainer />
                </div>
              )}

              {learnSection === 'traps' && (
                <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3">
                  <TrapTrainer />
                </div>
              )}

              {learnSection === 'studies' && (
                <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3">
                  <StudiesView />
                </div>
              )}

              {learnSection === 'endgames' && (
                <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3">
                  <EndgameDrills />
                </div>
              )}
            </div>
          )}

          {activeTab === 'analyze' && (
            <div>
              {renderSubNav<AnalyzeSection>(
                'Analyze Hub Sections',
                [
                  { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-3.5 h-3.5" /> },
                  { id: 'scouting', label: 'Scouting', icon: <Activity className="w-3.5 h-3.5" /> },
                  { id: 'review', label: 'Review', icon: <Microscope className="w-3.5 h-3.5" /> },
                  { id: 'batch', label: 'Batch Audit', icon: <Layers className="w-3.5 h-3.5" /> },
                  { id: 'board', label: 'Analysis', icon: <Compass className="w-3.5 h-3.5" /> },
                  { id: 'editor', label: 'Editor', icon: <PenTool className="w-3.5 h-3.5" /> }
                ],
                analyzeSection,
                onSelectAnalyzeSection
              )}

              {analyzeSection === 'overview' && (
                <DashboardView
                  profile={profile}
                  matches={matches}
                  onReviewGame={onRunGameReview}
                  onPlayNewGame={() => {
                    onSelectPlaySection('arena');
                    onSelectTab('play');
                  }}
                  onImportGame={onImportGame}
                  onOpenPuzzles={() => {
                    onSelectPuzzlesSection('tactics');
                    onSelectTab('puzzles');
                  }}
                  onOpenDailyPuzzle={onOpenDailyPuzzle}
                  onOpenVisionTrainer={() => {
                    onSelectPuzzlesSection('vision');
                    onSelectTab('puzzles');
                  }}
                  achievements={achievementStatuses}
                />
              )}

              {analyzeSection === 'scouting' && (
                <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3">
                  <Scouting360View
                    profile={profile}
                    matches={matches}
                    onOpenEndgames={() => {
                      onSelectLearnSection('endgames');
                      onSelectTab('learn');
                    }}
                    onOpenOpenings={() => {
                      onSelectLearnSection('openings');
                      onSelectTab('learn');
                    }}
                    onOpenPuzzles={themeName => onStartRecommendedPuzzles(themeName ?? 'fork')}
                  />
                </div>
              )}

              {analyzeSection === 'review' && reviewTarget && (
                <GameReviewView
                  game={reviewTarget}
                  playerElo={profile.ratings.rapid}
                  onBack={() => onSelectAnalyzeSection('overview')}
                />
              )}

              {analyzeSection === 'batch' && (
                <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3">
                  <BatchAnalyzerView
                    matches={matches}
                    onUpdateMatch={onUpdateMatch}
                    onImportAnalyzedGames={onBatchImportGames}
                    onReviewGame={onRunGameReview}
                  />
                </div>
              )}

              {analyzeSection === 'board' && (
                <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3">
                  <AnalysisBoard
                    initialFenRequest={analysisBoardFenRequest}
                    onPlayFromFen={onPlayFromFen}
                  />
                </div>
              )}

              {analyzeSection === 'editor' && (
                <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3">
                  <PositionEditor
                    onAnalyzeFen={fen => {
                      setAnalysisBoardFenRequest(prev => ({ fen, key: (prev?.key ?? 0) + 1 }));
                      onSelectAnalyzeSection('board');
                    }}
                    onPlayFromFen={onPlayFromFen}
                  />
                </div>
              )}
            </div>
          )}

          {activeTab === 'courses' && (
            <CoursesView
              initialBookId={selectedCourseBookId}
              onConsumeInitialBook={onConsumeSelectedCourseBook}
            />
          )}
        </main>

        {/* Site Legal & Copyright Footer (Home only) */}
        {activeTab === 'home' && (
          <footer
            className="border-t px-4 sm:px-6 py-4 pb-20 lg:pb-4 text-xs"
            style={{
              borderColor: currentAppTheme.cardBorderHex,
              color: currentAppTheme.textMutedHex
            }}
          >
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-center sm:text-left">
                © 2026 Grandmaster Studio. All rights reserved.
              </div>
              <nav aria-label="Legal and platform links" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
                <button type="button" onClick={() => onOpenLegalModal('privacy')} className="hover:underline cursor-pointer transition" style={{ color: currentAppTheme.textSecondary }}>
                  Privacy Policy
                </button>
                <button type="button" onClick={() => onOpenLegalModal('terms')} className="hover:underline cursor-pointer transition" style={{ color: currentAppTheme.textSecondary }}>
                  Terms of Service
                </button>
                <button type="button" onClick={() => onOpenLegalModal('refund')} className="hover:underline cursor-pointer transition" style={{ color: currentAppTheme.textSecondary }}>
                  Refund Policy
                </button>
                <button type="button" onClick={() => onOpenLegalModal('sdks')} className="hover:underline cursor-pointer transition" style={{ color: currentAppTheme.textSecondary }}>
                  SDKs &amp; Keys
                </button>
                <button type="button" onClick={onReopenCookieBanner} className="hover:underline cursor-pointer transition" style={{ color: currentAppTheme.textSecondary }}>
                  Cookie Preferences
                </button>
                <button type="button" onClick={() => onOpenLegalModal('copyright')} className="hover:underline cursor-pointer transition" style={{ color: currentAppTheme.textSecondary }}>
                  Licenses &amp; Copyright
                </button>
                <button type="button" onClick={onOpenApkModal} className="hover:underline cursor-pointer transition" style={{ color: currentAppTheme.accentHex }}>
                  Android APK
                </button>
              </nav>
            </div>
          </footer>
        )}
      </div>

      {/* Fixed Mobile Bottom Navigation Bar (6 Core Pillars, compact single-line targets) */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 border-t backdrop-blur-md grid grid-cols-6 items-center"
        style={{
          backgroundColor: 'var(--gm-header)',
          borderColor: currentAppTheme.cardBorderHex
        }}
      >
        {PRIMARY_NAV_ITEMS.map(item => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => handleNavClick(item.id)}
              className="min-h-[48px] h-full px-0.5 flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold tracking-tight whitespace-nowrap transition cursor-pointer"
              style={{
                color: isActive ? currentAppTheme.accentHex : currentAppTheme.textSecondary
              }}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <AchievementToast
        achievement={activeToast}
        onDismiss={onDismissToast}
        onOpen={() => {
          onDismissToast();
          onSelectAnalyzeSection('overview');
          onSelectTab('analyze');
        }}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        initialTab={settingsInitialTab}
        onClose={onCloseSettings}
        settings={profile.settings}
        onSaveSettings={onUpdateSettings}
        fullDataPayload={{ profile, matches }}
        onRestoreDataPayload={onRestoreDataPayload}
        profile={{ username: profile.username, title: profile.title }}
        onUpdateProfile={onUpdateProfile}
        onResetLocalData={onResetLocalData}
        firebaseUser={firebaseUser}
        publicProfile={publicProfile}
        onOpenAuthModal={() => {
          onCloseSettings();
          onOpenAuthModal();
        }}
        onOpenLegalModal={tab => {
          onCloseSettings();
          onOpenLegalModal(tab);
        }}
        onReopenCookieBanner={() => {
          onCloseSettings();
          onReopenCookieBanner();
        }}
      />

      <AndroidAppModal
        isOpen={isApkModalOpen}
        onClose={onCloseApkModal}
        playerUsername={profile.username}
        playerElo={profile.ratings.rapid}
      />

      <KeyboardShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={onCloseShortcuts}
        keyboardControl={Boolean(profile.settings.keyboardControl)}
        notationInput={Boolean(profile.settings.notationInput)}
        onToggleSetting={onToggleShortcutSetting}
      />

      <LegalModal
        isOpen={isLegalModalOpen}
        initialTab={legalInitialTab}
        onClose={onCloseLegalModal}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={onCloseAuthModal}
        firebaseUser={firebaseUser}
        publicProfile={publicProfile}
        cookieConsent={cookieConsent?.choice ?? 'essential'}
        onOpenLegal={onOpenLegalModal}
        onAccountDeleted={onAccountDeleted}
        onPublicProfileUpdated={onPublicProfileUpdated}
      />

      <CookieConsentBanner
        isOpen={isCookieBannerOpen}
        currentConsent={cookieConsent}
        onSelectConsent={onSelectCookieConsent}
        onOpenLegal={onOpenLegalModal}
        onClose={onCloseCookieBanner}
      />
    </div>
  );
};
