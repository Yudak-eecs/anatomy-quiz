import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Grid3x3, Layers, Play, X } from 'lucide-react';
import type { FilterState, ProgressStore, Question, StudyMode } from '../types/quiz';
import { FilterBar } from './FilterBar';
import { QuestionCard } from './QuestionCard';

interface StudyViewProps {
  questions: Question[];
  allQuestions: Question[];
  filter: FilterState;
  mode: StudyMode;
  store: ProgressStore;
  onModeChange: (m: StudyMode) => void;
  onFilterChange: (patch: Partial<FilterState>) => void;
  onResetFilters: () => void;
  onAnswer: (id: string, selected: string, correct: boolean) => void;
  onToggleBookmark: (id: string) => void;
  onToggleWrong: (id: string, forceAdd?: boolean) => void;
  onToggleMastered: (id: string, force?: boolean) => void;
  onOpenImage: (src: string, caption: string | null) => void;
}

export function StudyView({
  questions,
  allQuestions,
  filter,
  mode,
  store,
  onModeChange,
  onFilterChange,
  onResetFilters,
  onAnswer,
  onToggleBookmark,
  onToggleWrong,
  onToggleMastered,
  onOpenImage,
}: StudyViewProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const drawerRef = useRef<HTMLDialogElement>(null);

  const chapters = Array.from(
    new Set(
      allQuestions
        .filter((q) => filter.subject === 'all' || q.subject === filter.subject)
        .map((q) => q.chapter)
    )
  );

  // Clamp index if filtered list shrinks
  useEffect(() => {
    if (currentIdx >= questions.length) {
      setCurrentIdx(0);
    }
  }, [questions.length, currentIdx]);

  const currentQ = questions[currentIdx];

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (!currentQ) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentIdx((i) => Math.min(questions.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentIdx((i) => Math.max(0, i - 1));
      } else if (e.key.toLowerCase() === 'b') {
        e.preventDefault();
        onToggleBookmark(currentQ.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentQ, questions.length, onToggleBookmark]);

  const wrongSet = new Set(store.wrongIds);
  const bmSet = new Set(store.bookmarkedIds);
  const masterSet = new Set(store.masteredIds);

  const renderGrid = (onPick?: () => void) => (
    <div className="grid grid-cols-6 sm:grid-cols-8 lg:grid-cols-5 gap-1.5">
      {questions.map((q, i) => {
        const rec = store.answered[q.id];
        const isCurrent = i === currentIdx;
        const isWrong = wrongSet.has(q.id);
        const isBm = bmSet.has(q.id);
        let bg = 'var(--surface-elevated)';
        let color = 'var(--text-muted)';
        let border = 'var(--border)';
        if (isWrong) {
          bg = 'var(--rose-soft)';
          color = 'var(--rose)';
          border = 'var(--rose-border)';
        } else if (rec?.correct) {
          bg = 'var(--emerald-soft)';
          color = 'var(--emerald)';
          border = 'var(--emerald-border)';
        } else if (isBm) {
          bg = 'var(--amber-soft)';
          color = 'var(--amber)';
          border = 'var(--amber-border)';
        }
        if (isCurrent) {
          border = 'var(--cyan)';
        }
        return (
          <button
            key={q.id}
            type="button"
            onClick={() => {
              setCurrentIdx(i);
              onPick?.();
            }}
            className="font-mono-num h-9 rounded-lg text-xs font-semibold border transition-colors"
            style={{
              backgroundColor: bg,
              color,
              borderColor: border,
              boxShadow: isCurrent ? '0 0 0 1px var(--cyan)' : undefined,
            }}
          >
            {i + 1}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-4 pb-24 lg:pb-10">
      {/* Mode switcher bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1">
          <button
            type="button"
            onClick={() => onModeChange('practice')}
            className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: mode === 'practice' ? 'var(--cyan)' : 'transparent',
              color: mode === 'practice' ? '#082f49' : 'var(--text-muted)',
            }}
          >
            <Play className="h-3.5 w-3.5" />
            立即練習
          </button>
          <button
            type="button"
            onClick={() => onModeChange('flashcard')}
            className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: mode === 'flashcard' ? 'var(--amber)' : 'transparent',
              color: mode === 'flashcard' ? '#451a03' : 'var(--text-muted)',
            }}
          >
            <Layers className="h-3.5 w-3.5" />
            極速閃卡
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
          <span className="hidden sm:inline">← / → 換題 · Space 翻面 · B 收藏</span>
        </div>
      </div>

      <FilterBar
        filter={filter}
        chapters={chapters}
        totalMatched={questions.length}
        onChange={onFilterChange}
        onResetFilters={onResetFilters}
      />

      {questions.length === 0 ? (
        <div className="rounded-2xl surface-card p-10 text-center space-y-3">
          <p className="text-base font-bold text-[var(--text)]">目前篩選條件下沒有符合的題目</p>
          <p className="text-xs text-[var(--text-muted)]">試著放寬關鍵字或清除篩選條件。</p>
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center rounded-xl bg-[var(--cyan)] px-4 py-2 text-xs font-bold text-slate-950"
          >
            清除全部篩選
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Desktop side navigator */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-20 rounded-2xl surface-card p-4 space-y-3 max-h-[calc(100dvh-6rem)] overflow-auto">
            <div className="flex items-center justify-between text-xs font-bold text-[var(--text-muted)]">
              <span>題號導覽</span>
              <span className="font-mono-num">
                {currentIdx + 1} / {questions.length}
              </span>
            </div>
            {renderGrid()}
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-[var(--text-subtle)] pt-2 border-t border-[var(--border)]">
              <span className="text-[var(--emerald)]">■ 答對</span>
              <span className="text-[var(--rose)]">■ 錯題</span>
              <span className="text-[var(--amber)]">■ 收藏</span>
              <span>■ 未答</span>
            </div>
          </aside>

          {/* Main question area */}
          <div className="lg:col-span-9 space-y-4">
            <QuestionCard
              question={currentQ}
              index={currentIdx}
              total={questions.length}
              mode={mode}
              record={store.answered[currentQ.id]}
              isBookmarked={bmSet.has(currentQ.id)}
              isWrong={wrongSet.has(currentQ.id)}
              isMastered={masterSet.has(currentQ.id)}
              onAnswer={(sel, ok) => onAnswer(currentQ.id, sel, ok)}
              onToggleBookmark={() => onToggleBookmark(currentQ.id)}
              onToggleWrong={(f) => onToggleWrong(currentQ.id, f)}
              onToggleMastered={(f) => onToggleMastered(currentQ.id, f)}
              onOpenImage={onOpenImage}
            />

            {/* Desktop Prev / Next controls */}
            <div className="hidden lg:flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={currentIdx <= 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)] disabled:opacity-35 hover:bg-[var(--surface-hover)]"
              >
                <ChevronLeft className="h-4 w-4" />
                上一題
              </button>
              <button
                type="button"
                disabled={currentIdx >= questions.length - 1}
                onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold bg-[var(--cyan)] text-slate-950 disabled:opacity-35 hover:opacity-90"
              >
                下一題
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile sticky thumb bar */}
      {questions.length > 0 && (
        <nav
          aria-label="手機版換題操作列"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--border-strong)] bg-[var(--surface)]/95 backdrop-blur px-3 py-2.5 flex items-center justify-between gap-2"
          style={{ paddingBottom: 'max(0.625rem, env(safe-area-inset-bottom))' }}
        >
          <button
            type="button"
            disabled={currentIdx <= 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm font-semibold text-[var(--text)] disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
            上一題
          </button>
          <button
            type="button"
            onClick={() => drawerRef.current?.showModal()}
            className="min-h-[44px] px-3.5 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-xs font-mono-num font-bold text-[var(--cyan)]"
          >
            <Grid3x3 className="h-4 w-4" />
            {currentIdx + 1}/{questions.length}
          </button>
          <button
            type="button"
            disabled={currentIdx >= questions.length - 1}
            onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1 rounded-xl bg-[var(--cyan)] text-sm font-bold text-slate-950 disabled:opacity-35"
          >
            下一題
            <ChevronRight className="h-4 w-4" />
          </button>
        </nav>
      )}

      {/* Mobile question grid drawer (<dialog>) */}
      <dialog
        ref={drawerRef}
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-labelledby="drawer-title"
        className="w-[min(94vw,460px)] rounded-2xl surface-card shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)] bg-[var(--surface-elevated)]">
          <h1 id="drawer-title" className="text-sm font-bold text-[var(--text)]">
            快速跳轉題號（{questions.length} 題）
          </h1>
          <button
            type="button"
            onClick={() => drawerRef.current?.close()}
            aria-label="關閉題號面板"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-4 max-h-[65dvh] overflow-auto">
          {renderGrid(() => drawerRef.current?.close())}
        </div>
      </dialog>
    </div>
  );
}
