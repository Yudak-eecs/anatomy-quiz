import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Brain, Home, Settings, Timer } from 'lucide-react';
import rawQuestions from './data/questions.json';
import rawCnMatching from './data/cn_matching.json';
import type { CnMatchingData, FilterState, Question, StudyMode, SubjectId, ViewRoute } from './types/quiz';
import { DEFAULT_FILTER } from './types/quiz';
import { useStudyStore } from './hooks/useStudyStore';
import { filterQuestions } from './utils/examGenerator';
import { Dashboard } from './components/Dashboard';
import { StudyView } from './components/StudyView';
import { CnTripleTrainer } from './components/CnTripleTrainer';
import { MockExamView } from './components/MockExamView';
import { LightboxDialog } from './components/LightboxDialog';
import { SyncModal } from './components/SyncModal';

const QUESTIONS = rawQuestions as Question[];
const CN_DATA = rawCnMatching as CnMatchingData;
const CN_CORE_COUNT = CN_DATA.items.filter((i) => !i.isBonus).length;

export function App() {
  const {
    store,
    recordAnswer,
    toggleBookmark,
    toggleWrong,
    toggleMastered,
    recordCnAnswer,
    addWrongBatch,
    saveExamHistory,
    exportBackupJson,
    importBackupJson,
    resetProgress,
  } = useStudyStore();

  const [route, setRoute] = useState<ViewRoute>('dashboard');
  const [studyMode, setStudyMode] = useState<StudyMode>('practice');
  const [filter, setFilter] = useState<FilterState>(DEFAULT_FILTER);
  const [lightbox, setLightbox] = useState<{ src: string | null; caption?: string | null }>({ src: null });
  const [syncOpen, setSyncOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      return localStorage.getItem('kmu_anatomy_theme') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute('content', theme);
    try {
      localStorage.setItem('kmu_anatomy_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const filteredQuestions = useMemo(
    () => filterQuestions(QUESTIONS, filter, store),
    [filter, store]
  );

  const patchFilter = (patch: Partial<FilterState>) => setFilter((prev) => ({ ...prev, ...patch }));

  const startSubject = (subj: SubjectId, mode: StudyMode, preset?: 'high_yield' | 'latest') => {
    setFilter({
      ...DEFAULT_FILTER,
      subject: subj,
      highYieldOnly: preset === 'high_yield',
      latestOnly: preset === 'latest',
    });
    setStudyMode(mode);
    setRoute('study');
  };

  const startWrongBook = () => {
    setFilter({ ...DEFAULT_FILTER, wrongOnly: true });
    setStudyMode('practice');
    setRoute('study');
  };

  const startBookmarks = () => {
    setFilter({ ...DEFAULT_FILTER, bookmarkedOnly: true });
    setStudyMode('practice');
    setRoute('study');
  };

  const navItems: Array<{ id: ViewRoute; label: string; icon: typeof Home }> = [
    { id: 'dashboard', label: '總覽', icon: Home },
    { id: 'study', label: '刷題庫', icon: BookOpen },
    { id: 'cn_triple', label: '腦神經', icon: Brain },
    { id: 'mock_exam', label: '模擬考', icon: Timer },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--bg)] text-[var(--text)]">
      {/* Top sticky navigation */}
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]/92 backdrop-blur">
        <div className="mx-auto max-w-6xl px-3 sm:px-5 h-14 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setRoute('dashboard')}
            className="flex items-center gap-2 shrink-0 text-left"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--cyan)] text-slate-950 font-mono-num text-xs font-bold">
              K
            </span>
            <span className="hidden sm:inline text-sm font-bold tracking-tight text-[var(--text)]">
              大體解剖刷題網
            </span>
          </button>

          <nav
            aria-label="主導覽列"
            className="flex items-center gap-0.5 sm:gap-1 overflow-x-auto"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setRoute(item.id)}
                  className="inline-flex items-center gap-1 sm:gap-1.5 rounded-lg px-2 sm:px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--cyan-soft)' : 'transparent',
                    color: active ? 'var(--cyan)' : 'var(--text-muted)',
                  }}
                >
                  <Icon className="h-3.5 w-3.5 hidden sm:block shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setSyncOpen(true)}
            aria-label="開啟設定與進度同步"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--border-strong)] shrink-0"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-3 sm:px-5 pt-5">
        {route === 'dashboard' && (
          <Dashboard
            questions={QUESTIONS}
            cnTotal={CN_CORE_COUNT}
            store={store}
            onStartSubject={startSubject}
            onStartWrongBook={startWrongBook}
            onStartBookmarks={startBookmarks}
            onStartCnTriple={() => setRoute('cn_triple')}
            onStartMockExam={() => setRoute('mock_exam')}
          />
        )}

        {route === 'study' && (
          <StudyView
            questions={filteredQuestions}
            allQuestions={QUESTIONS}
            filter={filter}
            mode={studyMode}
            store={store}
            onModeChange={setStudyMode}
            onFilterChange={patchFilter}
            onResetFilters={() => setFilter({ ...DEFAULT_FILTER, subject: filter.subject })}
            onAnswer={recordAnswer}
            onToggleBookmark={toggleBookmark}
            onToggleWrong={toggleWrong}
            onToggleMastered={toggleMastered}
            onOpenImage={(src, caption) => setLightbox({ src, caption })}
          />
        )}

        {route === 'cn_triple' && (
          <CnTripleTrainer data={CN_DATA} store={store} onRecord={recordCnAnswer} />
        )}

        {route === 'mock_exam' && (
          <MockExamView
            allQuestions={QUESTIONS}
            store={store}
            onFinishSave={(item, wrongIds) => {
              saveExamHistory(item);
              addWrongBatch(wrongIds);
            }}
            onOpenImage={(src, caption) => setLightbox({ src, caption })}
          />
        )}
      </main>

      {/* Native <dialog> Modals */}
      <LightboxDialog
        src={lightbox.src}
        caption={lightbox.caption}
        onClose={() => setLightbox({ src: null })}
      />

      <SyncModal
        open={syncOpen}
        onClose={() => setSyncOpen(false)}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onExport={exportBackupJson}
        onImport={importBackupJson}
        onReset={resetProgress}
      />
    </div>
  );
}

export default App;
