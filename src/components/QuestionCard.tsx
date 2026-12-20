import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Lightbulb,
  Sparkles,
  XCircle,
  ZoomIn,
} from 'lucide-react';
import type { AnswerRecord, Question, StudyMode } from '../types/quiz';
import { evaluateAnswer } from '../utils/examGenerator';

interface QuestionCardProps {
  question: Question;
  index: number;
  total: number;
  mode: StudyMode;
  record?: AnswerRecord;
  isBookmarked: boolean;
  isWrong: boolean;
  isMastered: boolean;
  onAnswer: (selectedKey: string, correct: boolean) => void;
  onToggleBookmark: () => void;
  onToggleWrong: (forceAdd?: boolean) => void;
  onToggleMastered: (force?: boolean) => void;
  onOpenImage: (src: string, caption: string | null) => void;
}

export function QuestionCard({
  question,
  index,
  total,
  mode,
  record,
  isBookmarked,
  isWrong,
  isMastered,
  onAnswer,
  onToggleBookmark,
  onToggleWrong,
  onToggleMastered,
  onOpenImage,
}: QuestionCardProps) {
  const [localSelected, setLocalSelected] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [showFullExp, setShowFullExp] = useState(false);
  const [hideOptionsInFlash, setHideOptionsInFlash] = useState(false);

  // Reset per-question transient states when navigating
  useEffect(() => {
    setLocalSelected(null);
    setRevealed(false);
    setShowFullExp(false);
  }, [question.id, mode]);

  // Spacebar shortcut inside flashcard / self_rate
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.code === 'Space') {
        if (mode === 'flashcard' || question.kind === 'self_rate') {
          e.preventDefault();
          setRevealed((v) => !v);
        }
      } else if (e.key.toLowerCase() === 'f' && question.image) {
        e.preventDefault();
        onOpenImage(question.image, question.imageCaption);
      } else if (mode === 'practice' && question.kind !== 'self_rate' && !localSelected) {
        const keys = Object.keys(question.options).sort();
        const lower = e.key.toUpperCase();
        if (keys.includes(lower)) {
          e.preventDefault();
          handlePick(lower);
        } else if (/^[1-7]$/.test(e.key)) {
          const k = keys[Number(e.key) - 1];
          if (k) {
            e.preventDefault();
            handlePick(k);
          }
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handlePick = (key: string) => {
    setLocalSelected(key);
    setRevealed(true);
    setShowFullExp(true);
    const isCorrect = evaluateAnswer(question, key);
    onAnswer(key, isCorrect);
  };

  const optionKeys = Object.keys(question.options).sort();
  const isAnsweredThisSession = Boolean(localSelected);
  const effectiveCorrect = localSelected ? evaluateAnswer(question, localSelected) : false;

  const srcText = question.sources.map((s) => `${s.label} Q${s.qNum}`).join(' ／ ');

  return (
    <article className="rounded-2xl surface-card overflow-hidden">
      {/* Header metadata bar */}
      <div className="px-4 sm:px-6 py-3 border-b border-[var(--border)] bg-[var(--surface-elevated)] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono-num text-xs font-bold text-[var(--text)]">
            {index + 1} / {total}
          </span>
          <span className="rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[var(--surface)] border border-[var(--border)] text-[var(--text-muted)]">
            {question.subjectLabel}
            {question.kind === 'matching_mcq' ? ' · 配對' : question.kind === 'self_rate' ? ' · 簡答自評' : ''}
          </span>
          {question.repeatCount >= 2 && (
            <span className="font-mono-num rounded-md px-2 py-0.5 text-[11px] font-bold bg-[var(--amber-soft)] text-[var(--amber)] border border-[var(--amber-border)]">
              ★×{question.repeatCount} 高頻
            </span>
          )}
          {question.isLatest && (
            <span className="rounded-md px-2 py-0.5 text-[11px] font-bold bg-[var(--cyan-soft)] text-[var(--cyan)] border border-[var(--cyan-border)]">
              最新屆
            </span>
          )}
          {question.hasTrap && (
            <span className="rounded-md px-2 py-0.5 text-[11px] font-bold bg-[var(--rose-soft)] text-[var(--rose)] border border-[var(--rose-border)]">
              勘誤 / 反轉
            </span>
          )}
          {question.slideRef && (
        <span className="text-[11px] font-medium text-[var(--text-muted)] whitespace-nowrap">{question.slideRef}</span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {mode === 'flashcard' && optionKeys.length > 0 && (
            <button
              type="button"
              onClick={() => setHideOptionsInFlash((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-medium border border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
              title="切換顯示選項"
            >
              {hideOptionsInFlash ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{hideOptionsInFlash ? '顯示選項' : '隱藏選項'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleBookmark}
            aria-pressed={isBookmarked}
            aria-label={isBookmarked ? '取消收藏' : '加入收藏'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors"
            style={{
              backgroundColor: isBookmarked ? 'var(--amber-soft)' : 'var(--surface)',
              borderColor: isBookmarked ? 'var(--amber-border)' : 'var(--border)',
              color: isBookmarked ? 'var(--amber)' : 'var(--text-muted)',
            }}
          >
            <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 sm:p-6 space-y-5">
        <div className="space-y-1.5">
          <div className="text-[11px] text-[var(--text-subtle)] leading-snug">
            {question.chapter} ｜ 來源：{srcText}
          </div>
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)] leading-relaxed">
            {question.stem}
          </h2>
        </div>

        {/* Attached exam figure */}
        {question.image && (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3 flex flex-col items-center gap-2.5">
            <button
              type="button"
              onClick={() => onOpenImage(question.image!, question.imageCaption)}
              className="group relative max-w-full rounded-lg overflow-hidden bg-white"
              aria-label="放大檢視真題附圖"
            >
              <img
                src={question.image}
                alt={question.imageCaption || '真題附圖'}
                className="max-h-72 w-auto h-auto object-contain block"
              />
              <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-slate-950/85 px-2.5 py-1 text-[11px] font-semibold text-white">
                <ZoomIn className="h-3.5 w-3.5" />
                點圖放大（F）
              </span>
            </button>
            {question.imageCaption && (
              <p className="text-[11px] text-[var(--text-muted)] text-center leading-relaxed">
                {question.imageCaption}
              </p>
            )}
          </div>
        )}

        {/* PRACTICE MODE: MCQ / MATCHING */}
        {mode === 'practice' && question.kind !== 'self_rate' && (
          <div className="space-y-2.5">
            {optionKeys.map((k, optIdx) => {
              const isSelected = localSelected === k;
              const isRightOption = question.isGiftQuestion || question.acceptedAnswers.includes(k);

              let bg = 'var(--surface-elevated)';
              let border = 'var(--border)';
              let textCol = 'var(--text)';
              let badgeBg = 'var(--surface)';
              let badgeCol = 'var(--cyan)';

              if (isAnsweredThisSession) {
                if (isRightOption) {
                  bg = 'var(--emerald-soft)';
                  border = 'var(--emerald-border)';
                  badgeBg = 'var(--emerald)';
                  badgeCol = '#052e16';
                } else if (isSelected && !isRightOption) {
                  bg = 'var(--rose-soft)';
                  border = 'var(--rose-border)';
                  badgeBg = 'var(--rose)';
                  badgeCol = '#450a0a';
                } else {
                  textCol = 'var(--text-muted)';
                }
              }

              return (
                <button
                  key={k}
                  type="button"
                  disabled={isAnsweredThisSession}
                  onClick={() => handlePick(k)}
                  className="w-full text-left rounded-xl px-4 py-3 border transition-colors flex items-start gap-3 min-h-[48px] hover:border-[var(--cyan-border)] disabled:cursor-default"
                  style={{ backgroundColor: bg, borderColor: border, color: textCol }}
                >
                  <span
                    className="font-mono-num shrink-0 mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold border border-[var(--border-strong)]"
                    style={{ backgroundColor: badgeBg, color: badgeCol }}
                  >
                    {k}
                  </span>
                  <span className="text-sm leading-relaxed flex-1">{question.options[k]}</span>
                  {!isAnsweredThisSession && (
                    <span className="hidden sm:inline font-mono-num text-[10px] text-[var(--text-subtle)] shrink-0 mt-1">
                      {optIdx + 1}
                    </span>
                  )}
                  {isAnsweredThisSession && isRightOption && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--emerald)] mt-0.5" />
                  )}
                  {isAnsweredThisSession && isSelected && !isRightOption && (
                    <XCircle className="h-5 w-5 shrink-0 text-[var(--rose)] mt-0.5" />
                  )}
                </button>
              );
            })}
            {record && !isAnsweredThisSession && (
              <p className="text-[11px] text-[var(--text-subtle)] pt-1">
                上次紀錄：{record.correct ? '答對' : `答錯（選 ${record.selected}）`}。重新作答會即時更新錯題本。
              </p>
            )}
          </div>
        )}

        {/* FLASHCARD MODE OR SELF-RATE */}
        {(mode === 'flashcard' || question.kind === 'self_rate') && (
          <div className="space-y-3">
            {mode === 'flashcard' && optionKeys.length > 0 && !hideOptionsInFlash && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {optionKeys.map((k) => {
                  const highlightRight = revealed && (question.isGiftQuestion || question.acceptedAnswers.includes(k));
                  return (
                    <div
                      key={k}
                      className="rounded-xl px-3 py-2 border text-xs sm:text-sm leading-relaxed flex items-start gap-2"
                      style={{
                        backgroundColor: highlightRight ? 'var(--emerald-soft)' : 'var(--surface-elevated)',
                        borderColor: highlightRight ? 'var(--emerald-border)' : 'var(--border)',
                        color: 'var(--text)',
                      }}
                    >
                      <span className="font-mono-num font-bold text-[var(--cyan)] shrink-0">({k})</span>
                      <span>{question.options[k]}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {!revealed ? (
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="w-full rounded-xl py-4 px-5 border-2 border-dashed border-[var(--cyan-border)] bg-[var(--cyan-soft)] text-[var(--cyan)] font-bold text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
              >
                <Sparkles className="h-4 w-4" />
                {question.kind === 'self_rate' ? '揭曉標準答案與詳解（Space）' : '翻開答案與一句話考點（Space）'}
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onAnswer('known', true);
                    onToggleMastered(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl py-3 px-4 text-sm font-bold border border-[var(--emerald-border)] bg-[var(--emerald-soft)] text-[var(--emerald)] hover:opacity-90"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  我記得 / 已熟練{isMastered ? ' ✓' : ''}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onAnswer('unknown', false);
                    onToggleWrong(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl py-3 px-4 text-sm font-bold border border-[var(--rose-border)] bg-[var(--rose-soft)] text-[var(--rose)] hover:opacity-90"
                >
                  <XCircle className="h-4 w-4" />
                  還不熟（進錯題本）{isWrong ? ' •' : ''}
                </button>
              </div>
            )}
          </div>
        )}

        {/* ANSWER & EXPLANATION PANEL */}
        {revealed && (
          <div className="space-y-3 pt-2">
            {/* Correct Answer summary */}
            <div className="rounded-xl p-4 border border-[var(--emerald-border)] bg-[var(--emerald-soft)] space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-bold text-[var(--emerald)]">
                  正確答案：({question.correctAnswerRaw}) {question.answerSummary}
                </div>
                {mode === 'practice' && isAnsweredThisSession && question.kind !== 'self_rate' && (
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                    style={{
                      backgroundColor: effectiveCorrect ? 'rgba(52,211,153,0.22)' : 'rgba(248,113,113,0.22)',
                      color: effectiveCorrect ? 'var(--emerald)' : 'var(--rose)',
                    }}
                  >
                    {question.isGiftQuestion ? '送分題' : effectiveCorrect ? '答對！' : `答錯（已收進錯題本）`}
                  </span>
                )}
              </div>
              {question.acceptedAnswers.length > 1 && (
                <p className="text-xs text-[var(--emerald)]/90">
                  註：本題為雙解題，作答 {question.acceptedAnswers.join(' 或 ')} 皆算正確。
                </p>
              )}
            </div>

            {/* Key Takeaway (always visible when revealed) */}
            {question.keyTakeaway && (
              <div className="rounded-xl p-4 border border-[var(--amber-border)] bg-[var(--amber-soft)] flex items-start gap-2.5">
                <Lightbulb className="h-4 w-4 shrink-0 text-[var(--amber)] mt-0.5" />
                <div className="text-xs sm:text-sm text-[var(--text)] leading-relaxed">
                  <strong className="text-[var(--amber)]">考點提煉：</strong>
                  {question.keyTakeaway}
                </div>
              </div>
            )}

            {/* Discrepancy / Erratum warning */}
            {question.discrepancyNote && (
              <div className="rounded-xl p-4 border border-[var(--rose-border)] bg-[var(--rose-soft)] flex items-start gap-2.5">
                <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--rose)] mt-0.5" />
                <div className="text-xs sm:text-sm text-[var(--text)] leading-relaxed">
                  <strong className="text-[var(--rose)]">答案勘誤／原卷提醒：</strong>
                  {question.discrepancyNote}
                </div>
              </div>
            )}

            {/* Explanations (always open in practice, toggleable in flashcard) */}
            {question.explanations.length > 0 && (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowFullExp((v) => !v)}
                  className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text)]"
                >
                  <span>逐選項詳解（{question.explanations.length} 條）</span>
                  {showFullExp || mode === 'practice' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>
                {(showFullExp || mode === 'practice') && (
                  <ul className="px-4 pb-4 space-y-2 border-t border-[var(--border)] pt-3 text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                    {question.explanations.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
