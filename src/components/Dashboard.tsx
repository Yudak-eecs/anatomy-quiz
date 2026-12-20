import { AlertCircle, Bookmark, Brain, CheckCircle2, Flame, Layers, Play, Timer } from 'lucide-react';
import type { ProgressStore, Question, SubjectId } from '../types/quiz';
import { SUBJECT_META, SUBJECT_ORDER } from '../types/quiz';
import { getSubjectStats } from '../utils/examGenerator';

interface DashboardProps {
  questions: Question[];
  cnTotal: number;
  store: ProgressStore;
  onStartSubject: (subject: SubjectId, mode: 'practice' | 'flashcard', preset?: 'high_yield' | 'latest') => void;
  onStartWrongBook: () => void;
  onStartBookmarks: () => void;
  onStartCnTriple: () => void;
  onStartMockExam: () => void;
}

export function Dashboard({
  questions,
  cnTotal,
  store,
  onStartSubject,
  onStartWrongBook,
  onStartBookmarks,
  onStartCnTriple,
  onStartMockExam,
}: DashboardProps) {
  const totalCore = questions.length + cnTotal;
  const totalAnswered = Object.keys(store.answered).length + Object.keys(store.cnAnswered).filter((id) => !id.startsWith('cn-b')).length;
  const totalCorrect =
    Object.values(store.answered).filter((r) => r.correct).length +
    Object.entries(store.cnAnswered).filter(([id, r]) => !id.startsWith('cn-b') && r.correct).length;
  const overallAcc = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
  const overallPct = totalCore > 0 ? Math.round((totalAnswered / totalCore) * 100) : 0;

  return (
    <div className="space-y-6 pb-10">
      {/* Compact Hero / Stats Bar */}
      <section className="rounded-2xl surface-card p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold border border-[var(--cyan-border)] bg-[var(--cyan-soft)] text-[var(--cyan)]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              KMU 牙醫期末核心必背版（{totalCore} 題）
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text)]">
              大體解剖學極簡暗黑刷題網
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">
              精選四大核心題庫（頭 141＋腦神經 15、頸 128、謝侑霖上肢 65、下肢 164），支援鍵盤快刷、極速閃卡與 50 題配分模考。
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="rounded-xl surface-elevated px-4 py-3 text-center">
              <div className="font-mono-num text-xl font-bold text-[var(--cyan)]">{totalAnswered}/{totalCore}</div>
              <div className="text-[11px] text-[var(--text-muted)] mt-0.5">總進度 ({overallPct}%)</div>
            </div>
            <div className="rounded-xl surface-elevated px-4 py-3 text-center">
              <div className="font-mono-num text-xl font-bold text-[var(--emerald)]">{overallAcc}%</div>
              <div className="text-[11px] text-[var(--text-muted)] mt-0.5">綜合正確率</div>
            </div>
            <button
              type="button"
              onClick={onStartWrongBook}
              className="rounded-xl surface-elevated px-4 py-3 text-center hover:border-[var(--rose-border)] transition-colors"
            >
              <div className="font-mono-num text-xl font-bold text-[var(--rose)]">{store.wrongIds.length}</div>
              <div className="text-[11px] text-[var(--text-muted)] mt-0.5">待清錯題</div>
            </button>
            <button
              type="button"
              onClick={onStartBookmarks}
              className="rounded-xl surface-elevated px-4 py-3 text-center hover:border-[var(--amber-border)] transition-colors"
            >
              <div className="font-mono-num text-xl font-bold text-[var(--amber)]">{store.bookmarkedIds.length}</div>
              <div className="text-[11px] text-[var(--text-muted)] mt-0.5">收藏星號</div>
            </button>
          </div>
        </div>

        {/* Overall progress bar */}
        <div className="mt-5 h-2 w-full rounded-full bg-[var(--surface-elevated)] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${overallPct}%`,
              background: 'linear-gradient(90deg, var(--cyan), var(--emerald))',
            }}
          />
        </div>
      </section>

      {/* Primary Quick Modes */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={onStartMockExam}
          className="group text-left rounded-2xl surface-card p-5 border hover:border-[var(--cyan-border)] transition-colors flex flex-col justify-between gap-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--cyan-soft)] text-[var(--cyan)] border border-[var(--cyan-border)]">
              <Timer className="h-5 w-5" />
            </div>
            <span className="font-mono-num rounded-full px-2.5 py-0.5 text-[11px] font-semibold bg-[var(--surface-elevated)] text-[var(--text-muted)]">
              60 min · 50 題
            </span>
          </div>
          <div>
            <h2 className="text-base font-bold text-[var(--text)] group-hover:text-[var(--cyan)] transition-colors">
              官方配分模擬測驗
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
              嚴格按頸 13（26%）＋頭 13（26%）＋上肢 12（24%）＋下肢 12（24%）抽題，交卷即出各科弱點分析。
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onStartCnTriple}
          className="group text-left rounded-2xl surface-card p-5 border hover:border-[var(--rose-border)] transition-colors flex flex-col justify-between gap-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--rose-soft)] text-[var(--rose)] border border-[var(--rose-border)]">
              <Brain className="h-5 w-5" />
            </div>
            <span className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold bg-[var(--rose-soft)] text-[var(--rose)] border border-[var(--rose-border)]">
              防雷打亂模式
            </span>
          </div>
          <div>
            <h2 className="text-base font-bold text-[var(--text)] group-hover:text-[var(--rose)] transition-colors">
              腦神經三合一臨床配對
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
              15 題牙醫必考＋3 題眼外肌補充，內建「高醫打亂羅馬數字」開關，完整演練三欄全對拿分。
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onStartWrongBook}
          className="group text-left rounded-2xl surface-card p-5 border hover:border-[var(--amber-border)] transition-colors flex flex-col justify-between gap-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--amber-soft)] text-[var(--amber)] border border-[var(--amber-border)]">
              <AlertCircle className="h-5 w-5" />
            </div>
            <span className="font-mono-num rounded-full px-2.5 py-0.5 text-[11px] font-semibold bg-[var(--surface-elevated)] text-[var(--amber)]">
              {store.wrongIds.length} 題待清
            </span>
          </div>
          <div>
            <h2 className="text-base font-bold text-[var(--text)] group-hover:text-[var(--amber)] transition-colors">
              全站錯題清零本
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
              自動收錄所有答錯或標記「還不熟」的題目；重刷答對後自動移出，專攻盲點省時提分。
            </p>
          </div>
        </button>
      </section>

      {/* Four Subject Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[var(--text-muted)] uppercase tracking-wider">四大核心考科</h2>
          <button
            type="button"
            onClick={onStartBookmarks}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--amber)] hover:underline"
          >
            <Bookmark className="h-3.5 w-3.5" />
            查看收藏星號（{store.bookmarkedIds.length}）
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SUBJECT_ORDER.map((subj) => {
            const meta = SUBJECT_META[subj];
            const st = getSubjectStats(questions, store, subj);
            const pct = st.total > 0 ? Math.round((st.answered / st.total) * 100) : 0;

            return (
              <article key={subj} className="rounded-2xl surface-card p-5 flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-[var(--text)]">
                        {meta.label} <span className="text-sm font-medium text-[var(--text-muted)]">{meta.en}</span>
                      </h3>
                      <span className="font-mono-num rounded-full px-2 py-0.5 text-[11px] font-semibold bg-[var(--cyan-soft)] text-[var(--cyan)] border border-[var(--cyan-border)]">
                        配分 {meta.weight}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-1">{meta.desc}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono-num text-base font-bold text-[var(--text)]">
                      {st.total}
                      {subj === 'head' ? <span className="text-xs text-[var(--text-muted)]"> +{cnTotal}</span> : null}
                      <span className="text-xs font-normal text-[var(--text-muted)]"> 題</span>
                    </div>
                    <div className="font-mono-num text-[11px] text-[var(--emerald)]">
                      正確率 {st.accuracy}%
                    </div>
                  </div>
                </div>

                {/* Progress bar + mini stats */}
                <div className="space-y-1.5">
                  <div className="h-1.5 w-full rounded-full bg-[var(--surface-elevated)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--cyan)] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                    <span className="font-mono-num">已刷 {st.answered}/{st.total}（{pct}%）</span>
                    <div className="flex items-center gap-3">
                      <span className="text-[var(--amber)] font-mono-num">★×2+：{st.highYieldCount}</span>
                      <span className="text-[var(--cyan)] font-mono-num">最新屆：{st.latestCount}</span>
                      <span className="text-[var(--rose)] font-mono-num">錯題：{st.wrongCount}</span>
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onStartSubject(subj, 'practice')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold bg-[var(--cyan)] text-slate-950 hover:opacity-90 transition-opacity"
                  >
                    <Play className="h-3.5 w-3.5" />
                    立即練習
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartSubject(subj, 'flashcard')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    極速閃卡
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartSubject(subj, 'practice', 'high_yield')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold border border-[var(--amber-border)] bg-[var(--amber-soft)] text-[var(--amber)] hover:opacity-90 transition-opacity"
                  >
                    <Flame className="h-3.5 w-3.5" />
                    高頻衝刺
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
