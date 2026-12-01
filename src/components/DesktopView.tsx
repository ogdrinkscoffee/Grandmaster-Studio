import React, { useState } from 'react';
import { motion } from 'motion/react';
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
  GraduationCap,
  Smartphone,
  Menu,
  X,
  UserCheck,
  Volume2,
  VolumeX,
  ChevronsLeft,
  ChevronsRight,
  ChevronDown,
  LayoutGrid,
  Puzzle as PuzzleIcon
} from 'lucide-react';
import { APP_THEME_FAMILIES } from '../theme/themes';
import { AppTab, AppViewProps } from './AppViewProps';
import { HomeView } from './HomeView';
import { PlayView } from './PlayView';
import { VariantsView } from './VariantsView';
import { PuzzlesView } from './PuzzlesView';
import { GameReviewView } from './GameReviewView';
import { CoachView } from './CoachView';
import { TrainView } from './TrainView';
import { GlobalSearch } from './GlobalSearch';
import { KeyboardShortcutsModal } from './KeyboardShortcutsModal';
import { AchievementToast } from './Achievements';
import { DashboardView } from './DashboardView';
import { SettingsModal } from './SettingsModal';
import { AndroidAppModal } from './AndroidAppModal';
import { LegalModal } from './LegalModal';
import { AuthModal } from './AuthModal';
import { CookieConsentBanner } from './CookieConsentBanner';
import { ChessPieceIcon } from './ChessPieces';

const PRIMARY_NAV_ITEMS: { id: AppTab; label: string; icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'play', label: 'Play', icon: Swords },
  { id: 'puzzles', label: 'Puzzles', icon: PuzzleIcon },
  { id: 'train', label: 'Learn', icon: GraduationCap },
  { id: 'variants', label: 'Variants', icon: Compass },
  { id: 'coach', label: 'AI Coach', icon: Brain },
  { id: 'dashboard', label: 'Archive', icon: BarChart3 }
];

const MOBILE_TABS: { id: AppTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'play', label: 'Play', icon: Swords },
  { id: 'puzzles', label: 'Puzzles', icon: PuzzleIcon },
  { id: 'train', label: 'Learn', icon: GraduationCap },
  { id: 'coach', label: 'Coach', icon: Brain }
];

const TAB_TITLES: Record<AppTab, string> = {
  home: 'Dashboard',
  play: 'Play Arena',
  puzzles: 'Tactical Puzzles',
  train: 'Training & Drills',
  variants: 'Variants & Custom Studio',
  coach: 'AI Strategy Coach',
  dashboard: 'Archive & Ratings',
  review: 'Game Review'
};

/** The two flagship dashboard themes surfaced in the sidebar selector. */
const FLAGSHIP_THEMES = APP_THEME_FAMILIES.filter(t => t.id === 'charcoal_pro' || t.id === 'emerald_studio');

export const DesktopView: React.FC<AppViewProps> = ({
  activeTab,
  onSelectTab,
  onSelectNavTab,
  activeVariant,
  activeCustomVariant,
  variantsSubTab,
  studioSeedConfig,
  onSelectVariantToPlay,
  onPlayCustomInArena,
  onEditVariantRules,
  quickPlayRequest,
  onQuickPlay,
  initialPlayFenRequest,
  onPlayFromFen,
  trainSectionRequest,
  onOpenTrainSection,
  onOpenVisionTrainer,
  selectedReviewGame,
  recommendedPuzzleTheme,
  onStartRecommendedPuzzles,
  dailyPuzzleRequestKey,
  onOpenDailyPuzzle,
  botChallengeRequest,
  onChallengeAdaptiveBot,
  onChallengeBot,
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
  onRunGameReview,
  onImportGame,
  onUpdatePuzzleElo,
  onUpdateSettings,
  onSelectAppTheme,
  onToggleShortcutSetting,
  onUpdateProfile,
  onRestoreDataPayload,
  onResetLocalData,
  onGlobalHelpAction
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [installExpanded, setInstallExpanded] = useState(false);
  const soundEnabled = profile.settings.soundEnabled !== false;

  const handleNavClick = (tab: AppTab) => {
    onSelectNavTab(tab);
    setDrawerOpen(false);
  };

  const activeThemeId = currentAppTheme.id === 'emerald_studio' ? 'emerald_studio' : 'charcoal_pro';

  const cycleTheme = () => {
    onSelectAppTheme(activeThemeId === 'charcoal_pro' ? 'emerald_studio' : 'charcoal_pro');
  };

  const toggleSound = () => {
    onUpdateSettings({ ...profile.settings, soundEnabled: !soundEnabled });
  };

  const renderSidebar = (isCollapsed: boolean, inDrawer: boolean) => (
    <div className="flex flex-col h-full justify-between p-2.5 gap-3">
      <div className="flex flex-col gap-4 min-h-0">
        {/* Brand emblem — the only place the product name lives */}
        <div className={`flex items-center gap-2 px-1 ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2.5 cursor-pointer group select-none text-left focus:outline-none min-w-0"
            title="Grandmaster Studio"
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
              <ChessPieceIcon type="n" color="w" set={profile.settings.pieceSet} />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <div className="font-display font-extrabold text-[13px] tracking-tight truncate" style={{ color: currentAppTheme.textPrimary }}>
                  Grandmaster
                </div>
                <div className="font-mono text-[9px] font-bold uppercase tracking-[0.2em]" style={{ color: currentAppTheme.accentHex }}>
                  Studio
                </div>
              </div>
            )}
          </button>

          {inDrawer ? (
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation menu"
              className="lg:hidden p-1.5 rounded-lg border cursor-pointer"
              style={{
                backgroundColor: currentAppTheme.cardSecondaryHex,
                borderColor: currentAppTheme.cardBorderHex,
                color: currentAppTheme.textSecondary
              }}
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed(value => !value)}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden lg:inline-flex p-1.5 rounded-lg border cursor-pointer transition hover:opacity-85"
              style={{
                backgroundColor: currentAppTheme.cardSecondaryHex,
                borderColor: currentAppTheme.cardBorderHex,
                color: currentAppTheme.textMutedHex
              }}
            >
              {isCollapsed ? <ChevronsRight className="w-3.5 h-3.5" /> : <ChevronsLeft className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>

        {/* One-line destinations with a gliding active pill */}
        <nav className="flex flex-col gap-0.5" aria-label="Main navigation">
          {PRIMARY_NAV_ITEMS.map(item => {
            const isActive = activeTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
                title={isCollapsed ? item.label : undefined}
                className={`relative flex items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-[13px] font-bold transition-colors cursor-pointer text-left whitespace-nowrap ${
                  isCollapsed ? 'justify-center' : ''
                }`}
                style={{
                  color: isActive ? currentAppTheme.accentHex : currentAppTheme.textSecondary
                }}
              >
                {isActive && (
                  <motion.span
                    layoutId={inDrawer ? 'gm-nav-pill-drawer' : 'gm-nav-pill'}
                    className="gm-nav-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10 flex items-center gap-2.5 min-w-0">
                  <Icon className="w-[17px] h-[17px] shrink-0" />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom utility bar */}
      <div className="flex flex-col gap-2 pt-2.5 border-t" style={{ borderColor: currentAppTheme.cardBorderHex }}>
        {/* Collapsible single install badge (all APK promos consolidated here) */}
        {isCollapsed ? (
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              onOpenApkModal();
            }}
            aria-label="Install Android app"
            title="Install Android WebAPK"
            className="inline-flex items-center justify-center p-2 rounded-lg border cursor-pointer"
            style={{
              backgroundColor: `${currentAppTheme.accentHex}18`,
              borderColor: `${currentAppTheme.accentHex}45`,
              color: currentAppTheme.accentHex
            }}
          >
            <Smartphone className="w-4 h-4" />
          </button>
        ) : (
          <div
            className="rounded-xl border overflow-hidden"
            style={{ backgroundColor: currentAppTheme.cardSecondaryHex, borderColor: currentAppTheme.cardBorderHex }}
          >
            <button
              type="button"
              onClick={() => setInstallExpanded(value => !value)}
              aria-expanded={installExpanded}
              className="w-full flex items-center justify-between gap-2 px-2.5 py-2 cursor-pointer"
              style={{ color: currentAppTheme.textSecondary }}
            >
              <span className="flex items-center gap-2 min-w-0 text-[11px] font-bold">
                <Smartphone className="w-3.5 h-3.5 shrink-0" style={{ color: currentAppTheme.accentHex }} />
                <span className="truncate">Install App</span>
              </span>
              <ChevronDown
                className="w-3.5 h-3.5 shrink-0 transition-transform"
                style={{ transform: installExpanded ? 'rotate(180deg)' : 'none' }}
              />
            </button>
            {installExpanded && (
              <div className="px-2.5 pb-2.5 flex flex-col gap-1.5">
                <p className="text-[10px] leading-snug" style={{ color: currentAppTheme.textMutedHex }}>
                  Standalone Android WebAPK · offline studio + online classic.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenApkModal();
                  }}
                  className="gm-btn-3d w-full px-2 py-1.5 text-[11px]"
                >
                  Get the app
                </button>
              </div>
            )}
          </div>
        )}

        {/* Theme selector */}
        {isCollapsed ? (
          <button
            type="button"
            onClick={cycleTheme}
            aria-label={`Theme: ${currentAppTheme.name}. Switch theme`}
            title={`Theme: ${currentAppTheme.name}`}
            className="inline-flex items-center justify-center p-2 rounded-lg border cursor-pointer"
            style={{
              backgroundColor: currentAppTheme.cardSecondaryHex,
              borderColor: currentAppTheme.cardBorderHex,
              color: currentAppTheme.accentHex
            }}
          >
            <Palette className="w-4 h-4" />
          </button>
        ) : (
          <div
            className="rounded-xl border p-1 flex gap-1"
            style={{ backgroundColor: currentAppTheme.cardSecondaryHex, borderColor: currentAppTheme.cardBorderHex }}
            role="group"
            aria-label="Dashboard theme"
          >
            {FLAGSHIP_THEMES.map(family => {
              const isActive = family.id === activeThemeId;
              return (
                <button
                  key={family.id}
                  type="button"
                  onClick={() => onSelectAppTheme(family.id)}
                  aria-pressed={isActive}
                  className="flex-1 px-1 py-1.5 rounded-lg text-[10px] font-bold transition cursor-pointer truncate"
                  style={{
                    backgroundColor: isActive ? currentAppTheme.accentHex : 'transparent',
                    color: isActive ? '#ffffff' : currentAppTheme.textMutedHex,
                    textShadow: isActive ? '0 1px 2px rgba(0,0,0,0.4)' : 'none'
                  }}
                >
                  {family.name}
                </button>
              );
            })}
          </div>
        )}

        <div className={`flex items-center gap-1.5 ${isCollapsed ? 'flex-col' : ''}`}>
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute sounds' : 'Enable sounds'}
            title={soundEnabled ? 'Sound on' : 'Sound off'}
            className="flex-1 inline-flex items-center justify-center gap-1.5 p-2 rounded-lg border transition hover:opacity-85 cursor-pointer"
            style={{
              backgroundColor: currentAppTheme.cardSecondaryHex,
              borderColor: currentAppTheme.cardBorderHex,
              color: soundEnabled ? currentAppTheme.accentHex : currentAppTheme.textMutedHex
            }}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              onOpenSettings(undefined);
            }}
            aria-label="Open settings"
            title="Settings (,)"
            className="flex-1 inline-flex items-center justify-center p-2 rounded-lg border transition hover:opacity-85 cursor-pointer"
            style={{
              backgroundColor: currentAppTheme.cardSecondaryHex,
              borderColor: currentAppTheme.cardBorderHex,
              color: currentAppTheme.textPrimary
            }}
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative isolate min-h-screen flex" style={{ color: 'var(--gm-text)' }}>
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 pointer-events-none"
        style={{
          backgroundColor: 'var(--bg-color)',
          backgroundImage: 'var(--bg-gradient)',
          transform: 'translateZ(0)'
        }}
      />

      {/* Desktop left navigation sidebar (collapsible) */}
      <aside
        className={`hidden lg:flex lg:flex-col shrink-0 sticky top-0 h-screen border-r z-30 transition-[width] duration-300 ${
          collapsed ? 'w-[68px]' : 'w-56 xl:w-60'
        }`}
        style={{
          backgroundColor: currentAppTheme.cardHex,
          borderColor: currentAppTheme.cardBorderHex
        }}
      >
        {renderSidebar(collapsed, false)}
      </aside>

      {/* Slide-over navigation for tablets & phones */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/65 backdrop-blur-sm flex"
          onMouseDown={event => {
            if (event.target === event.currentTarget) setDrawerOpen(false);
          }}
        >
          <aside
            className="w-64 max-w-[82vw] h-full border-r shadow-2xl"
            style={{
              backgroundColor: currentAppTheme.cardHex,
              borderColor: currentAppTheme.cardBorderHex
            }}
          >
            {renderSidebar(false, true)}
          </aside>
        </div>
      )}

      {/* Content shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header
          className="sticky top-0 z-20 h-14 border-b backdrop-blur-md px-3 sm:px-5 flex items-center justify-between gap-3"
          style={{ backgroundColor: 'var(--gm-header)', borderColor: 'var(--gm-border)' }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg border shrink-0 cursor-pointer"
              style={{
                backgroundColor: currentAppTheme.cardSecondaryHex,
                borderColor: currentAppTheme.cardBorderHex,
                color: currentAppTheme.textPrimary
              }}
            >
              <Menu className="w-4 h-4" />
            </button>

            <span
              className="font-display font-bold text-sm tracking-tight truncate"
              style={{ color: currentAppTheme.textPrimary }}
            >
              {TAB_TITLES[activeTab]}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <GlobalSearch
              iconOnly
              matches={matches}
              onSelectGame={onRunGameReview}
              onSelectVariant={onSelectVariantToPlay}
              onSelectCustomVariant={onPlayCustomInArena}
              onExecuteHelpAction={onGlobalHelpAction}
            />

            {profile.settings.batterySaver && (
              <span
                className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold"
                style={{ color: currentAppTheme.accentHex }}
                title="Battery Saver Mode Active"
              >
                <BatteryCharging className="w-3.5 h-3.5" />
              </span>
            )}

            {!isOnline && (
              <span
                className="inline-flex items-center gap-1 text-[11px] font-mono text-amber-500"
                title="Offline · Local Encrypted Vault"
              >
                <WifiOff className="w-3.5 h-3.5" />
              </span>
            )}

            {/* Single account / profile badge — the only sign-in surface in the header */}
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="inline-flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full border text-xs font-bold transition hover:opacity-90 cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: firebaseUser ? `${currentAppTheme.accentHex}14` : currentAppTheme.cardSecondaryHex,
                borderColor: firebaseUser ? `${currentAppTheme.accentHex}50` : currentAppTheme.cardBorderHex,
                color: currentAppTheme.textPrimary
              }}
              title={firebaseUser ? 'Manage account & online ratings' : 'Sign in with Google'}
            >
              <span
                className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 font-mono text-[10px] font-extrabold"
                style={{
                  backgroundColor: firebaseUser ? currentAppTheme.accentHex : currentAppTheme.cardHex,
                  color: firebaseUser ? '#ffffff' : currentAppTheme.textMutedHex,
                  border: `1px solid ${currentAppTheme.cardBorderHex}`
                }}
              >
                {firebaseUser ? <UserCheck className="w-3.5 h-3.5" /> : 'G'}
              </span>
              <span className="max-w-[110px] truncate">
                {firebaseUser ? publicProfile?.username || profile.username : 'Sign In'}
              </span>
              {firebaseUser && (
                <span className="font-mono text-[10px] tabular-nums hidden sm:inline" style={{ color: currentAppTheme.accentHex }}>
                  {displayHeaderRapidElo}
                </span>
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 pb-24 lg:pb-10">
          {activeTab === 'home' && (
            <HomeView
              profile={profile}
              matches={matches}
              onQuickPlay={onQuickPlay}
              onSelectTab={onSelectNavTab}
              onSelectVariant={onSelectVariantToPlay}
              onOpenDailyPuzzle={onOpenDailyPuzzle}
              onOpenTrainSection={onOpenTrainSection}
              onReviewGame={onRunGameReview}
              onOpenApkModal={onOpenApkModal}
              onChallengeBot={onChallengeBot}
            />
          )}

          {activeTab === 'play' && (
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

          {activeTab === 'variants' && (
            <VariantsView
              initialSubTab={variantsSubTab}
              initialCustomConfig={studioSeedConfig}
              onSelectVariant={onSelectVariantToPlay}
              onPlayCustomInArena={onPlayCustomInArena}
            />
          )}

          {activeTab === 'puzzles' && (
            <PuzzlesView
              userPuzzleElo={profile.ratings.puzzles}
              initialTheme={recommendedPuzzleTheme}
              initialDailyRequestKey={dailyPuzzleRequestKey}
              onRatingChange={onUpdatePuzzleElo}
            />
          )}

          {activeTab === 'train' && (
            <TrainView
              initialSection={trainSectionRequest?.section}
              sectionRequestKey={trainSectionRequest?.key}
              onPlayFromFen={onPlayFromFen}
            />
          )}

          {activeTab === 'review' && selectedReviewGame && (
            <GameReviewView
              game={selectedReviewGame}
              playerElo={profile.ratings.rapid}
              onBack={() => onSelectTab('dashboard')}
            />
          )}

          {activeTab === 'coach' && (
            <CoachView
              profile={profile}
              recentGames={matches}
              onStartRecommendedPuzzles={onStartRecommendedPuzzles}
              onChallengeAdaptiveBot={onChallengeAdaptiveBot}
            />
          )}

          {activeTab === 'dashboard' && (
            <DashboardView
              profile={profile}
              matches={matches}
              onReviewGame={onRunGameReview}
              onPlayNewGame={() => onSelectTab('play')}
              onImportGame={onImportGame}
              onOpenPuzzles={() => onSelectTab('puzzles')}
              onOpenDailyPuzzle={onOpenDailyPuzzle}
              onOpenVisionTrainer={onOpenVisionTrainer}
              achievements={achievementStatuses}
            />
          )}
        </main>

        {/* Legal footer */}
        <footer
          className="border-t px-4 sm:px-6 py-3 pb-20 lg:pb-3 text-[11px]"
          style={{
            borderColor: currentAppTheme.cardBorderHex,
            color: currentAppTheme.textMutedHex
          }}
        >
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="text-center sm:text-left">© 2026 Grandmaster Studio. All rights reserved.</div>
            <nav aria-label="Legal and platform links" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
              <button
                type="button"
                onClick={() => onOpenLegalModal('privacy')}
                className="hover:underline cursor-pointer transition"
                style={{ color: currentAppTheme.textSecondary }}
              >
                Privacy
              </button>
              <button
                type="button"
                onClick={() => onOpenLegalModal('terms')}
                className="hover:underline cursor-pointer transition"
                style={{ color: currentAppTheme.textSecondary }}
              >
                Terms
              </button>
              <button
                type="button"
                onClick={() => onOpenLegalModal('refund')}
                className="hover:underline cursor-pointer transition"
                style={{ color: currentAppTheme.textSecondary }}
              >
                Refund
              </button>
              <button
                type="button"
                onClick={() => onOpenLegalModal('sdks')}
                className="hover:underline cursor-pointer transition"
                style={{ color: currentAppTheme.textSecondary }}
              >
                SDKs
              </button>
              <button
                type="button"
                onClick={onReopenCookieBanner}
                className="hover:underline cursor-pointer transition"
                style={{ color: currentAppTheme.textSecondary }}
              >
                Cookies
              </button>
              <button
                type="button"
                onClick={() => onOpenLegalModal('copyright')}
                className="hover:underline cursor-pointer transition"
                style={{ color: currentAppTheme.textSecondary }}
              >
                Licenses
              </button>
            </nav>
          </div>
        </footer>
      </div>

      {/* Android / mobile thumb navigation */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t backdrop-blur-md gm-mobile-nav"
        style={{ backgroundColor: currentAppTheme.cardHex, borderColor: currentAppTheme.cardBorderHex }}
      >
        <div className="flex items-stretch h-14">
          {MOBILE_TABS.map(tab => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleNavClick(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className="relative flex-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                style={{ color: isActive ? currentAppTheme.accentHex : currentAppTheme.textMutedHex }}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 h-[2px] w-7 rounded-full"
                    style={{ backgroundColor: currentAppTheme.accentHex }}
                  />
                )}
                <Icon className="w-[19px] h-[19px]" />
                <span className="text-[9px] font-bold tracking-wide">{tab.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="relative flex-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
            style={{ color: currentAppTheme.textMutedHex }}
            aria-label="More destinations"
          >
            <LayoutGrid className="w-[19px] h-[19px]" />
            <span className="text-[9px] font-bold tracking-wide">More</span>
          </button>
        </div>
      </nav>

      <AchievementToast
        achievement={activeToast}
        onDismiss={onDismissToast}
        onOpen={() => {
          onDismissToast();
          onSelectTab('dashboard');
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

      <LegalModal isOpen={isLegalModalOpen} initialTab={legalInitialTab} onClose={onCloseLegalModal} />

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
