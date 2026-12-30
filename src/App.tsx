import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  BookMarked,
  Box,
  Database,
  GraduationCap,
  Home,
  Mic,
  Settings,
  UserRound,
  Wifi,
  WifiOff,
  Menu,
  X,
} from 'lucide-react';
import type {
  AppSettings,
  AppTab,
  CorrectionItem,
  DictionaryEntry,
  TranslationHistoryItem,
} from './types';
import {
  getDbStats,
  initSqliteDb,
  listCorrections,
  listDictionaryEntries,
  listTranslationHistory,
  type DbStats,
} from './engine/sqliteDb';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { PWAInstallButton } from './components/PWAInstallButton';
import { HomeOverview } from './components/HomeOverview';
import { DictionaryView } from './components/DictionaryView';
import { SpeechStudioView } from './components/SpeechStudioView';
import { TranslatorView } from './components/TranslatorView';
import CulturalLibraryView from './components/CulturalLibraryView';
import LearningCenterView from './components/LearningCenterView';
import HeritageScene from './three/HeritageScene';
import SettingsView from './components/SettingsView';
import { DeveloperProfile } from './components/DeveloperProfile';

const SETTINGS_STORAGE_KEY = 'nkore_kiga_settings_v1';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'ankole',
  darkMode: false,
  font: 'humanist',
  fontScale: 1,
  dialect: 'unified',
  ttsSpeed: 0.95,
  ttsPitch: 1,
  ttsVowelContrast: 1.9,
  ttsVoiceProfile: 'narrator',
  ttsFallbackWebSpeech: false,
  asrUseBrowserApi: false,
  asrSensitivity: 0.5,
  asrDialectTarget: 'unified',
  compactMode: false,
};

function loadSavedSettings(): AppSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

const NAV_ITEMS: { id: AppTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'dictionary', label: 'Dictionary', icon: Database },
  { id: 'speech', label: 'Speech Studio', icon: Mic },
  { id: 'translator', label: 'Translator', icon: ArrowLeftRight },
  { id: 'culture', label: 'Culture', icon: BookMarked },
  { id: 'learn', label: 'Learn', icon: GraduationCap },
  { id: 'studio3d', label: '3D Heritage', icon: Box },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'developer', label: 'Developer', icon: UserRound },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(() => loadSavedSettings());
  const isOnline = useOnlineStatus();

  const [dbReady, setDbReady] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [stats, setStats] = useState<DbStats | null>(null);
  const [entries, setEntries] = useState<DictionaryEntry[]>([]);
  const [corrections, setCorrections] = useState<CorrectionItem[]>([]);
  const [history, setHistory] = useState<TranslationHistoryItem[]>([]);

  // Apply theme, dark mode, font family, and scale to root document element
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'ankole') {
      delete root.dataset.theme;
    } else {
      root.dataset.theme = settings.theme;
    }
    root.dataset.font = settings.font;
    root.style.setProperty('--ui-scale', String(settings.fontScale));
    root.classList.toggle('dark', settings.darkMode);

    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage quota errors
    }
  }, [settings]);

  const refreshDb = useCallback(async () => {
    const [nextStats, nextEntries, nextCorrections, nextHistory] = await Promise.all([
      getDbStats(),
      listDictionaryEntries(),
      listCorrections(),
      listTranslationHistory(),
    ]);
    setStats(nextStats);
    setEntries(nextEntries);
    setCorrections(nextCorrections);
    setHistory(nextHistory);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await initSqliteDb();
        if (cancelled) return;
        await refreshDb();
        if (!cancelled) {
          setDbReady(true);
          setDbError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setDbError(
            err instanceof Error
              ? err.message
              : 'Could not initialize the local SQLite database.',
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshDb]);

  const handleUpdateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleNavigate = useCallback((tab: AppTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const activeNavLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? 'Nkore-Kiga Studio';

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{
        backgroundColor: 'var(--bg)',
        color: 'var(--text)',
      }}
    >
      {/* Top Bar */}
      <header
        className="sticky top-0 z-30 border-b"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4">
          {/* Left: Brand */}
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border lg:hidden"
              style={{
                borderColor: 'var(--border)',
                color: 'var(--text)',
              }}
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('home')}
              className="flex min-w-0 items-center gap-2.5 text-left"
            >
              <span
                className="hero-gradient flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-display text-sm font-bold text-white"
              >
                NK
              </span>
              <span className="truncate">
                <span className="font-display block truncate text-base font-bold leading-tight">
                  Nkore-Kiga Studio
                </span>
                <span
                  className="block truncate text-[11px]"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Runyankore–Rukiga Offline Library
                </span>
              </span>
            </button>
          </div>

          {/* Center: Compact Active View Label (mobile) / Quick Nav indicator */}
          <div
            className="hidden text-xs font-medium md:block lg:hidden"
            style={{ color: 'var(--text-muted)' }}
          >
            {activeNavLabel}
          </div>

          {/* Right: Connectivity + PWA Install */}
          <div className="flex shrink-0 items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--surface-2)',
                color: isOnline ? 'var(--text)' : 'var(--secondary)',
              }}
              title="All language features run locally on your device"
            >
              {isOnline ? (
                <Wifi className="h-3.5 w-3.5" style={{ color: 'var(--primary)' }} />
              ) : (
                <WifiOff className="h-3.5 w-3.5" style={{ color: 'var(--secondary)' }} />
              )}
              <span className="hidden sm:inline">
                {isOnline ? 'Offline-Ready' : 'Offline Mode'}
              </span>
            </span>
            <PWAInstallButton compact />
          </div>
        </div>

        {/* Desktop Navigation Rail */}
        <nav
          aria-label="Primary navigation"
          className="hidden border-t lg:block"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--surface)',
          }}
        >
          <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className="inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition"
                  style={{
                    backgroundColor: active ? 'var(--primary)' : 'transparent',
                    color: active ? 'var(--primary-contrast)' : 'var(--text)',
                  }}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen ? (
          <nav
            aria-label="Mobile navigation"
            className="border-t p-3 lg:hidden"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--surface)',
            }}
          >
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition"
                    style={{
                      borderColor: active ? 'var(--primary)' : 'var(--border)',
                      backgroundColor: active ? 'var(--primary)' : 'var(--surface-2)',
                      color: active ? 'var(--primary-contrast)' : 'var(--text)',
                    }}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        ) : null}
      </header>

      {/* Main Content */}
      <main
        className={`mx-auto w-full max-w-7xl flex-1 px-4 ${
          settings.compactMode ? 'py-4' : 'py-6'
        }`}
      >
        {dbError ? (
          <div
            role="alert"
            className="surface-card rounded-xl p-6 text-center"
          >
            <h2 className="font-display text-lg font-bold" style={{ color: 'var(--text)' }}>
              Local Database Could Not Start
            </h2>
            <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
              {dbError}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg px-4 py-2 text-sm font-semibold"
              style={{
                backgroundColor: 'var(--primary)',
                color: 'var(--primary-contrast)',
              }}
            >
              Reload App
            </button>
          </div>
        ) : !dbReady && (activeTab === 'dictionary' || activeTab === 'translator') ? (
          <div className="surface-card rounded-xl p-10 text-center">
            <div className="font-display text-base font-semibold" style={{ color: 'var(--text)' }}>
              Loading Offline SQLite Library…
            </div>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
              Initializing local Runyankore–Rukiga dictionary and history storage.
            </p>
          </div>
        ) : (
          <>
            {activeTab === 'home' && (
              <HomeOverview
                stats={stats}
                entries={entries}
                settings={settings}
                onNavigate={handleNavigate}
              />
            )}
            {activeTab === 'dictionary' && (
              <DictionaryView
                entries={entries}
                corrections={corrections}
                settings={settings}
                onRefreshDb={refreshDb}
              />
            )}
            {activeTab === 'speech' && (
              <SpeechStudioView
                entries={entries}
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
              />
            )}
            {activeTab === 'translator' && (
              <TranslatorView
                entries={entries}
                history={history}
                settings={settings}
                onRefreshDb={refreshDb}
              />
            )}
            {activeTab === 'culture' && <CulturalLibraryView settings={settings} />}
            {activeTab === 'learn' && <LearningCenterView settings={settings} />}
            {activeTab === 'studio3d' && <HeritageScene settings={settings} />}
            {activeTab === 'settings' && (
              <SettingsView
                settings={settings}
                stats={stats}
                onUpdateSettings={handleUpdateSettings}
                onRefreshDb={refreshDb}
              />
            )}
            {activeTab === 'developer' && <DeveloperProfile />}
          </>
        )}
      </main>

      {/* Footer with Mandatory Developer Attribution */}
      <footer
        className="mt-auto border-t"
        style={{
          borderColor: 'var(--border)',
          backgroundColor: 'var(--surface)',
        }}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-center sm:flex-row sm:text-left">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Developer
            </div>
            <div className="font-display text-sm font-bold" style={{ color: 'var(--text)' }}>
              TALENT BRUICE MYSTERY NKORE
            </div>
            <div className="text-xs italic" style={{ color: 'var(--primary)' }}>
              Aluta Continua — The Extra Ordinary Untold.
            </div>
          </div>
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Strictly Runyankore–Rukiga · Runs 100% offline on device
          </div>
        </div>
      </footer>
    </div>
  );
}
