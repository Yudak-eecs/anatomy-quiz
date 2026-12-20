import type { FilterState, ProgressStore, Question, SubjectId } from '../types/quiz';
import { SUBJECT_META, SUBJECT_ORDER } from '../types/quiz';

export function evaluateAnswer(question: Question, selectedKey: string): boolean {
  if (question.isGiftQuestion) return true;
  if (question.kind === 'self_rate') return selectedKey === 'known';
  return question.acceptedAnswers.includes(selectedKey);
}

export function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function filterQuestions(
  questions: Question[],
  filter: FilterState,
  store: ProgressStore
): Question[] {
  const qLower = filter.search.trim().toLowerCase();
  const wrongSet = new Set(store.wrongIds);
  const bmSet = new Set(store.bookmarkedIds);

  const res = questions.filter((q) => {
    if (filter.subject !== 'all' && q.subject !== filter.subject) return false;
    if (filter.chapter !== 'all' && q.chapter !== filter.chapter) return false;
    if (filter.highYieldOnly && q.repeatCount < 2) return false;
    if (filter.latestOnly && !q.isLatest) return false;
    if (filter.trapOnly && !q.hasTrap) return false;
    if (filter.imageOnly && !q.image) return false;
    if (filter.unansweredOnly && store.answered[q.id]) return false;
    if (filter.wrongOnly && !wrongSet.has(q.id)) return false;
    if (filter.bookmarkedOnly && !bmSet.has(q.id)) return false;
    if (qLower) {
      const hay = [
        q.stem,
        q.chapter,
        q.slideRef,
        q.answerSummary,
        q.keyTakeaway,
        ...Object.values(q.options),
        ...q.sources.map((s) => `${s.label} Q${s.qNum}`),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(qLower)) return false;
    }
    return true;
  });

  return filter.shuffle ? shuffleArray(res) : res;
}

/**
 * Weighted 50-question Mock Exam strictly matching official exam breakdown:
 * Neck 13 (26%) + Head 13 (26%) + Upper Limb 12 (24%) + Lower Limb 12 (24%) = 50.
 */
export function generateWeightedMockExam(
  questions: Question[],
  weightMode: 'uniform' | 'high_yield'
): Question[] {
  const picked: Question[] = [];
  for (const subj of SUBJECT_ORDER) {
    const quota = SUBJECT_META[subj].mockCount;
    const pool = questions.filter(
      (q) => q.subject === subj && (q.kind === 'mcq' || q.kind === 'matching_mcq') && !q.isGiftQuestion
    );
    if (weightMode === 'high_yield') {
      const weighted = pool
        .map((q) => {
          const base =
            (q.repeatCount >= 2 ? 2.6 : 0) +
            (q.isLatest ? 2.2 : 0) +
            (q.hasTrap ? 0.8 : 0) +
            (q.image ? 0.5 : 0);
          return { q, score: base + Math.random() * 2.5 };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, quota)
        .map((x) => x.q);
      picked.push(...weighted);
    } else {
      picked.push(...shuffleArray(pool).slice(0, quota));
    }
  }
  return picked;
}

export function getSubjectStats(questions: Question[], store: ProgressStore, subj: SubjectId) {
  const subQs = questions.filter((q) => q.subject === subj);
  const answeredQs = subQs.filter((q) => store.answered[q.id]);
  const correctQs = answeredQs.filter((q) => store.answered[q.id]?.correct);
  const wrongSet = new Set(store.wrongIds);
  const wrongCount = subQs.filter((q) => wrongSet.has(q.id)).length;
  const latestCount = subQs.filter((q) => q.isLatest).length;
  const highYieldCount = subQs.filter((q) => q.repeatCount >= 2).length;
  return {
    total: subQs.length,
    answered: answeredQs.length,
    correct: correctQs.length,
    wrongCount,
    latestCount,
    highYieldCount,
    accuracy: answeredQs.length > 0 ? Math.round((correctQs.length / answeredQs.length) * 100) : 0,
  };
}
