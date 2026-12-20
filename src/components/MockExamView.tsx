import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flag,
  Play,
  RotateCcw,
  Timer,
  XCircle,
  ZoomIn,
} from 'lucide-react';
import type { ExamHistoryItem, ProgressStore, Question, SubjectId } from '../types/quiz';
import { SUBJECT_META, SUBJECT_ORDER } from '../types/quiz';
import { evaluateAnswer, generateWeightedMockExam } from '../utils/examGenerator';

interface MockExamViewProps {
  allQuestions: Question[];
  store: ProgressStore;
  onFinishSave: (item: ExamHistoryItem, wrongIds: string[]) => void;
  onOpenImage: (src: string, caption: string | null) => void;
}

type Stage = 'setup' | 'running' | 'report';

function formatTimer(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function MockExamView({ allQuestions, store, onFinishSave, onOpenImage }: MockExamViewProps) {
  const [stage, setStage] = useState<Stage>('setup');
  const [weightMode, setWeightMode] = useState<'uniform' | 'high_yield'>('high_yield');
  const [paper, setPaper] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [idx, setIdx] = useState(0);
  const [remainingSec, setRemainingSec] = useState(3600);
  const [reviewWrongOnly, setReviewWrongOnly] = useState(true);
  const [lastReport, setLastReport] = useState<ExamHistoryItem | null>(null);
  const confirmRef = useRef<HTMLDialogElement>(null);

  // Countdown timer
  useEffect(() => {
    if (stage !== 'running') return;
    const id = window.setInterval(() => {
      setRemainingSec((s) => {
        if (s <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [stage]);

  const startExam = () => {
    const nextPaper = generateWeightedMockExam(allQuestions, weightMode);
    setPaper(nextPaper);
    setAnswers({});
    setFlags({});
    setIdx(0);
    setRemainingSec(3600);
    setLastReport(null);
    setStage('running');
  };

  const submitExam = () => {
    confirmRef.current?.close();
    const bySubject: Record<SubjectId, { correct: number; total: number }> = {
      neck: { correct: 0, total: 0 },
      head: { correct: 0, total: 0 },
      upper_limb: { correct: 0, total: 0 },
      lower_limb: { correct: 0, total: 0 },
    };
    let correctCount = 0;
    const wrongIds: string[] = [];

    for (const q of paper) {
      bySubject[q.subject].total += 1;
      const sel = answers[q.id];
      const ok = sel ? evaluateAnswer(q, sel) : false;
      if (ok) {
        correctCount += 1;
        bySubject[q.subject].correct += 1;
      } else {
        wrongIds.push(q.id);
      }
    }

    const report: ExamHistoryItem = {
      id: `exam-${Date.now()}`,
      date: Date.now(),
      weightMode,
      score: Math.round((correctCount / paper.length) * 100),
      total: paper.length,
      correctCount,
      durationSec: Math.max(1, 3600 - remainingSec),
      bySubject,
    };
    setLastReport(report);
    onFinishSave(report, wrongIds);
    setReviewWrongOnly(wrongIds.length > 0);
    setStage('report');
  };

  // Auto-submit when timer hits 0
  useEffect(() => {
    if (stage === 'running' && remainingSec === 0) {
      submitExam();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, remainingSec]);

  if (stage === 'setup') {
    return (
      <div className="space-y-5 pb-12 max-w-3xl mx-auto">
        <section className="rounded-2xl surface-card p-6 space-y-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold bg-[var(--cyan-soft)] text-[var(--cyan)] border border-[var(--cyan-border)]">
              <Timer className="h-3.5 w-3.5" />
              完全比照正式期末配分
            </div>
            <h1 className="text-2xl font-bold text-[var(--text)]">50 題配分計時模擬考</h1>
            <p className="text-sm text-[var(--text-muted)]">
              限時 60 分鐘、滿分 100 分（每題 2 分）。交卷後即時產出四科得分率並可一鍵收納錯題。
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {SUBJECT_ORDER.map((s) => (
              <div key={s} className="rounded-xl surface-elevated p-3 text-center">
                <div className="text-xs text-[var(--text-muted)]">{SUBJECT_META[s].label}</div>
                <div className="font-mono-num text-xl font-bold text-[var(--cyan)] mt-0.5">
                  {SUBJECT_META[s].mockCount} 題
                </div>
                <div className="font-mono-num text-[11px] text-[var(--text-subtle)]">{SUBJECT_META[s].weight}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setWeightMode('high_yield')}
              className="text-left rounded-xl p-4 border transition-colors"
              style={{
                backgroundColor: weightMode === 'high_yield' ? 'var(--amber-soft)' : 'var(--surface-elevated)',
                borderColor: weightMode === 'high_yield' ? 'var(--amber-border)' : 'var(--border)',
              }}
            >
              <div className="text-sm font-bold text-[var(--amber)]">高頻／最新屆加權衝刺（推薦）</div>
              <p className="text-xs text-[var(--text-muted)] mt-1">優先提高 ★×2+ 與 BM115 / D114 題目出現機率。</p>
            </button>
            <button
              type="button"
              onClick={() => setWeightMode('uniform')}
              className="text-left rounded-xl p-4 border transition-colors"
              style={{
                backgroundColor: weightMode === 'uniform' ? 'var(--cyan-soft)' : 'var(--surface-elevated)',
                borderColor: weightMode === 'uniform' ? 'var(--cyan-border)' : 'var(--border)',
              }}
            >
              <div className="text-sm font-bold text-[var(--cyan)]">全題庫均等隨機抽題</div>
              <p className="text-xs text-[var(--text-muted)] mt-1">四科可自動計分題庫完全均等亂數抽取。</p>
            </button>
          </div>

          <button
            type="button"
            onClick={startExam}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--cyan)] py-3.5 text-sm font-bold text-slate-950 hover:opacity-90 transition-opacity"
          >
            <Play className="h-4 w-4" />
            立即開始 50 題模擬考（60:00）
          </button>
        </section>

        {/* History */}
        {store.examHistory.length > 0 && (
          <section className="rounded-2xl surface-card p-5 space-y-3">
            <h2 className="text-sm font-bold text-[var(--text-muted)]">近期模擬考成績</h2>
            <div className="space-y-2">
              {store.examHistory.slice(0, 6).map((h) => (
                <div
                  key={h.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl surface-elevated px-4 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono-num text-base font-bold text-[var(--emerald)]">{h.score} 分</span>
                    <span className="text-[var(--text-muted)]">
                      {new Date(h.date).toLocaleString('zh-TW', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="rounded px-1.5 py-0.5 bg-[var(--surface)] border border-[var(--border)] text-[var(--text-subtle)]">
                      {h.weightMode === 'high_yield' ? '加權衝刺' : '全隨機'}
                    </span>
                  </div>
                  <div className="font-mono-num text-[var(--text-muted)]">
                    對 {h.correctCount}/{h.total} · 耗時 {formatTimer(h.durationSec)}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  if (stage === 'running') {
    const q = paper[idx];
    const unansweredCount = paper.filter((x) => !answers[x.id]).length;
    const optionKeys = Object.keys(q.options).sort();

    return (
      <div className="space-y-4 pb-12">
        {/* Sticky exam bar */}
        <div className="rounded-2xl surface-card px-4 py-3 flex flex-wrap items-center justify-between gap-3 sticky top-16 z-20">
          <div className="flex items-center gap-3">
            <span
              className="font-mono-num inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-bold border"
              style={{
                backgroundColor: remainingSec < 300 ? 'var(--rose-soft)' : 'var(--surface-elevated)',
                borderColor: remainingSec < 300 ? 'var(--rose-border)' : 'var(--border-strong)',
                color: remainingSec < 300 ? 'var(--rose)' : 'var(--cyan)',
              }}
            >
              <Timer className="h-4 w-4" />
              {formatTimer(remainingSec)}
            </span>
            <span className="font-mono-num text-xs text-[var(--text-muted)]">
              已作答 <strong className="text-[var(--text)]">{paper.length - unansweredCount}</strong>/{paper.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => confirmRef.current?.showModal()}
            className="rounded-xl px-4 py-2 text-xs font-bold bg-[var(--emerald)] text-slate-950 hover:opacity-90"
          >
            交卷並結算成績
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Question grid */}
          <aside className="lg:col-span-3 rounded-2xl surface-card p-4 space-y-3 order-2 lg:order-1">
            <div className="text-xs font-bold text-[var(--text-muted)]">模擬考題號（50 題）</div>
            <div className="grid grid-cols-10 lg:grid-cols-5 gap-1.5">
              {paper.map((item, i) => {
                const done = Boolean(answers[item.id]);
                const flagged = Boolean(flags[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setIdx(i)}
                    className="font-mono-num h-8 rounded-lg text-xs font-bold border transition-colors"
                    style={{
                      backgroundColor: flagged ? 'var(--amber-soft)' : done ? 'var(--cyan-soft)' : 'var(--surface-elevated)',
                      borderColor: i === idx ? 'var(--emerald)' : flagged ? 'var(--amber-border)' : done ? 'var(--cyan-border)' : 'var(--border)',
                      color: flagged ? 'var(--amber)' : done ? 'var(--cyan)' : 'var(--text-muted)',
                    }}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Question card */}
          <article className="lg:col-span-9 rounded-2xl surface-card p-5 space-y-5 order-1 lg:order-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono-num text-sm font-bold text-[var(--cyan)]">第 {idx + 1} / {paper.length} 題</span>
                <span className="rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[var(--surface-elevated)] border border-[var(--border)] text-[var(--text-muted)]">
                  {q.subjectLabel}
                </span>
              </div>
              <button
                type="button"
                aria-pressed={Boolean(flags[q.id])}
                onClick={() => setFlags((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold border"
                style={{
                  backgroundColor: flags[q.id] ? 'var(--amber-soft)' : 'var(--surface-elevated)',
                  borderColor: flags[q.id] ? 'var(--amber-border)' : 'var(--border)',
                  color: flags[q.id] ? 'var(--amber)' : 'var(--text-muted)',
                }}
              >
                <Flag className="h-3.5 w-3.5" />
                {flags[q.id] ? '已標記待檢' : '標記待檢'}
              </button>
            </div>

            <h2 className="text-base sm:text-lg font-bold text-[var(--text)] leading-relaxed">{q.stem}</h2>

            {q.image && (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3 flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => onOpenImage(q.image!, q.imageCaption)}
                  className="relative rounded-lg overflow-hidden bg-white"
                >
                  <img src={q.image} alt={q.imageCaption || '真題附圖'} className="max-h-64 w-auto object-contain block" />
                  <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-slate-950/85 px-2 py-0.5 text-[11px] text-white">
                    <ZoomIn className="h-3 w-3" />
                    放大
                  </span>
                </button>
              </div>
            )}

            <div className="space-y-2.5">
              {optionKeys.map((k) => {
                const picked = answers[q.id] === k;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: k }))}
                    className="w-full text-left rounded-xl px-4 py-3 border flex items-start gap-3 transition-colors"
                    style={{
                      backgroundColor: picked ? 'var(--cyan-soft)' : 'var(--surface-elevated)',
                      borderColor: picked ? 'var(--cyan-border)' : 'var(--border)',
                      color: 'var(--text)',
                    }}
                  >
                    <span
                      className="font-mono-num shrink-0 mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold border border-[var(--border-strong)]"
                      style={{
                        backgroundColor: picked ? 'var(--cyan)' : 'var(--surface)',
                        color: picked ? '#082f49' : 'var(--cyan)',
                      }}
                    >
                      {k}
                    </span>
                    <span className="text-sm leading-relaxed">{q.options[k]}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={idx <= 0}
                onClick={() => setIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text)] disabled:opacity-35"
              >
                <ChevronLeft className="h-4 w-4" />
                上一題
              </button>
              <button
                type="button"
                disabled={idx >= paper.length - 1}
                onClick={() => setIdx((i) => Math.min(paper.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold bg-[var(--cyan)] text-slate-950 disabled:opacity-35"
              >
                下一題
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </article>
        </div>

        {/* Confirm submit native dialog */}
        <dialog
          ref={confirmRef}
          {...({ closedby: 'any' } as Record<string, string>)}
          aria-labelledby="submit-confirm-title"
          className="w-[min(92vw,420px)] rounded-2xl surface-card p-6 shadow-2xl space-y-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-[var(--amber)] shrink-0 mt-0.5" />
            <div>
              <h1 id="submit-confirm-title" className="text-base font-bold text-[var(--text)]">
                確定現在交卷？
              </h1>
              <p className="text-sm text-[var(--text-muted)] mt-1">
                {unansweredCount > 0
                  ? `你還有 ${unansweredCount} 題尚未作答，未作答題目將以答錯計分並收入錯題本。`
                  : '全部 50 題皆已作答完成！交卷後立即顯示成績分析與詳解。'}
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              autoFocus
              onClick={() => confirmRef.current?.close()}
              className="rounded-xl px-4 py-2 text-xs font-semibold border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text)]"
            >
              繼續作答
            </button>
            <button
              type="button"
              onClick={submitExam}
              className="rounded-xl px-4 py-2 text-xs font-bold bg-[var(--emerald)] text-slate-950"
            >
              確定交卷
            </button>
          </div>
        </dialog>
      </div>
    );
  }

  // Report stage
  const r = lastReport!;
  const reviewList = paper.filter((q) => {
    const ok = answers[q.id] ? evaluateAnswer(q, answers[q.id]) : false;
    return reviewWrongOnly ? !ok : true;
  });

  return (
    <div className="space-y-5 pb-12">
      <section className="rounded-2xl surface-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-[var(--cyan)]">模擬考成績報告（錯題已自動收進錯題本）</div>
            <h1 className="text-3xl font-bold font-mono-num text-[var(--text)] mt-1">
              {r.score} <span className="text-base font-normal text-[var(--text-muted)]">/ 100 分</span>
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              答對 {r.correctCount} / {r.total} 題 · 耗時 {formatTimer(r.durationSec)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setStage('setup')}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold bg-[var(--cyan)] text-slate-950 shrink-0"
          >
            <RotateCcw className="h-4 w-4" />
            再考一次
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {SUBJECT_ORDER.map((s) => {
            const sub = r.bySubject[s];
            const pct = sub.total > 0 ? Math.round((sub.correct / sub.total) * 100) : 0;
            return (
              <div key={s} className="rounded-xl surface-elevated p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--text)]">{SUBJECT_META[s].label}</span>
                  <span className="font-mono-num font-bold text-[var(--cyan)]">{pct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--surface)] overflow-hidden">
                  <div className="h-full rounded-full bg-[var(--emerald)]" style={{ width: `${pct}%` }} />
                </div>
                <div className="font-mono-num text-[11px] text-[var(--text-muted)]">
                  對 {sub.correct}/{sub.total} 題
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="flex items-center justify-between">
        <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1">
          <button
            type="button"
            onClick={() => setReviewWrongOnly(true)}
            className="rounded-lg px-3 py-1.5 text-xs font-semibold"
            style={{
              backgroundColor: reviewWrongOnly ? 'var(--rose-soft)' : 'transparent',
              color: reviewWrongOnly ? 'var(--rose)' : 'var(--text-muted)',
            }}
          >
            只看錯題（{paper.length - r.correctCount}）
          </button>
          <button
            type="button"
            onClick={() => setReviewWrongOnly(false)}
            className="rounded-lg px-3 py-1.5 text-xs font-semibold"
            style={{
              backgroundColor: !reviewWrongOnly ? 'var(--cyan-soft)' : 'transparent',
              color: !reviewWrongOnly ? 'var(--cyan)' : 'var(--text-muted)',
            }}
          >
            查看全部（{paper.length}）
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {reviewList.map((q) => {
          const sel = answers[q.id];
          const ok = sel ? evaluateAnswer(q, sel) : false;
          return (
            <article key={q.id} className="rounded-2xl surface-card p-4 sm:p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  {ok ? <CheckCircle2 className="h-4 w-4 text-[var(--emerald)]" /> : <XCircle className="h-4 w-4 text-[var(--rose)]" />}
                  <span className="font-semibold text-[var(--text-muted)]">{q.subjectLabel}</span>
                  <span className="font-mono-num text-[var(--text-subtle)]">
                    你選：{sel || '未作答'} ／ 正解：{q.correctAnswerRaw}
                  </span>
                </div>
              </div>
              <h3 className="text-sm sm:text-base font-bold text-[var(--text)] leading-relaxed">{q.stem}</h3>
              {q.keyTakeaway && (
                <p className="text-xs text-[var(--amber)] leading-relaxed">
                  <strong>考點提煉：</strong>
                  {q.keyTakeaway}
                </p>
              )}
              {q.explanations.length > 0 && (
                <ul className="text-xs text-[var(--text-muted)] space-y-1 pt-1 border-t border-[var(--border)]">
                  {q.explanations.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
