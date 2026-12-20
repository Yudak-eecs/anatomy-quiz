import { Search, Shuffle, X } from 'lucide-react';
import type { FilterState, SubjectId } from '../types/quiz';
import { SUBJECT_META, SUBJECT_ORDER } from '../types/quiz';

interface FilterBarProps {
  filter: FilterState;
  chapters: string[];
  totalMatched: number;
  onChange: (patch: Partial<FilterState>) => void;
  onResetFilters: () => void;
}

export function FilterBar({ filter, chapters, totalMatched, onChange, onResetFilters }: FilterBarProps) {
  const hasActive =
    filter.highYieldOnly ||
    filter.latestOnly ||
    filter.trapOnly ||
    filter.imageOnly ||
    filter.unansweredOnly ||
    filter.wrongOnly ||
    filter.bookmarkedOnly ||
    filter.chapter !== 'all' ||
    filter.search.trim().length > 0;

  const pills: Array<{ key: keyof FilterState; label: string; color: string }> = [
    { key: 'highYieldOnly', label: '★×2+ 高頻', color: 'amber' },
    { key: 'latestOnly', label: 'BM115 / D114', color: 'cyan' },
    { key: 'trapOnly', label: '反轉 / 勘誤陷阱', color: 'rose' },
    { key: 'imageOnly', label: '含真題附圖', color: 'emerald' },
    { key: 'unansweredOnly', label: '僅未刷過', color: 'cyan' },
    { key: 'wrongOnly', label: '僅錯題本', color: 'rose' },
    { key: 'bookmarkedOnly', label: '僅收藏', color: 'amber' },
  ];

  return (
    <section className="rounded-2xl surface-card p-4 space-y-3" aria-label="題庫篩選條件">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
        {/* Subject select */}
        <div className="md:col-span-3">
          <label htmlFor="filter-subject" className="sr-only">
            選擇考科
          </label>
          <select
            id="filter-subject"
            value={filter.subject}
            onChange={(e) => onChange({ subject: e.target.value as SubjectId | 'all', chapter: 'all' })}
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 py-2 text-sm text-[var(--text)]"
          >
            <option value="all">全部四大考科</option>
            {SUBJECT_ORDER.map((s) => (
              <option key={s} value={s}>
                {SUBJECT_META[s].label}（{SUBJECT_META[s].weight}）
              </option>
            ))}
          </select>
        </div>

        {/* Chapter select */}
        <div className="md:col-span-4">
          <label htmlFor="filter-chapter" className="sr-only">
            選擇章節或考點
          </label>
          <select
            id="filter-chapter"
            value={filter.chapter}
            onChange={(e) => onChange({ chapter: e.target.value })}
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 py-2 text-sm text-[var(--text)] truncate"
          >
            <option value="all">全部章節 / 考點</option>
            {chapters.map((ch) => (
              <option key={ch} value={ch}>
                {ch}
              </option>
            ))}
          </select>
        </div>

        {/* Search input */}
        <div className="md:col-span-5 relative">
          <label htmlFor="filter-search" className="sr-only">
            搜尋關鍵字
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-subtle)]" />
          <input
            id="filter-search"
            type="search"
            value={filter.search}
            onChange={(e) => onChange({ search: e.target.value })}
            placeholder="搜尋中英文名詞、來源（如 BM115、海綿竇）"
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] pl-9 pr-8 py-2 text-sm text-[var(--text)] placeholder:text-[var(--text-subtle)]"
          />
          {filter.search && (
            <button
              type="button"
              onClick={() => onChange({ search: '' })}
              aria-label="清除搜尋"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-subtle)] hover:text-[var(--text)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Pills row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {pills.map((p) => {
            const active = Boolean(filter[p.key]);
            return (
              <button
                key={p.key}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ [p.key]: !active } as Partial<FilterState>)}
                className="rounded-full px-3 py-1 text-xs font-semibold border transition-colors"
                style={{
                  backgroundColor: active ? `var(--${p.color}-soft)` : 'var(--surface-elevated)',
                  borderColor: active ? `var(--${p.color}-border)` : 'var(--border)',
                  color: active ? `var(--${p.color})` : 'var(--text-muted)',
                }}
              >
                {p.label}
              </button>
            );
          })}
          <button
            type="button"
            aria-pressed={filter.shuffle}
            onClick={() => onChange({ shuffle: !filter.shuffle })}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold border transition-colors"
            style={{
              backgroundColor: filter.shuffle ? 'var(--cyan-soft)' : 'var(--surface-elevated)',
              borderColor: filter.shuffle ? 'var(--cyan-border)' : 'var(--border)',
              color: filter.shuffle ? 'var(--cyan)' : 'var(--text-muted)',
            }}
          >
            <Shuffle className="h-3 w-3" />
            亂序
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="font-mono-num text-[var(--text-muted)]">
            符合 <strong className="text-[var(--text)]">{totalMatched}</strong> 題
          </span>
          {hasActive && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-[var(--cyan)] hover:underline font-medium"
            >
              清除篩選
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
