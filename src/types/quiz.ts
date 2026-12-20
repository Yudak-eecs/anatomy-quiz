export type SubjectId = 'head' | 'neck' | 'upper_limb' | 'lower_limb';

export type QuestionKind = 'mcq' | 'matching_mcq' | 'self_rate';

export type StudyMode = 'practice' | 'flashcard';

export type ViewRoute = 'dashboard' | 'study' | 'cn_triple' | 'mock_exam';

export interface QuestionSource {
  label: string;
  qNum: string;
}

export interface Question {
  id: string;
  subject: SubjectId;
  subjectLabel: string;
  chapter: string;
  kind: QuestionKind;
  sources: QuestionSource[];
  repeatCount: number;
  slideRef: string;
  stem: string;
  options: Record<string, string>;
  correctAnswerRaw: string;
  acceptedAnswers: string[];
  isGiftQuestion: boolean;
  isLatest: boolean;
  hasTrap: boolean;
  answerSummary: string;
  explanations: string[];
  keyTakeaway: string;
  discrepancyNote: string;
  image: string | null;
  imageCaption: string | null;
}

export interface CnOptionA {
  roman: string;
  key: string;
  en: string;
  zh: string;
}

export interface CnOptionB {
  code: string;
  key: string;
  en: string;
  zh: string;
}

export interface CnOptionC {
  code: string;
  key: string;
  en: string;
  zh: string;
}

export interface CnTripleItem {
  id: string;
  symptomEn: string;
  symptomZh: string;
  years: string;
  repeatCount: number;
  cnKey: string;
  componentKey: string;
  foramenKey: string;
  note: string;
  isErratum: boolean;
  isBonus: boolean;
}

export interface CnMatchingData {
  partAStandard: CnOptionA[];
  partAScrambled: CnOptionA[];
  partBComponents: CnOptionB[];
  partCForamina: CnOptionC[];
  items: CnTripleItem[];
}

export interface AnswerRecord {
  selected: string;
  correct: boolean;
  timestamp: number;
}

export interface ExamHistoryItem {
  id: string;
  date: number;
  weightMode: 'uniform' | 'high_yield';
  score: number;
  total: number;
  correctCount: number;
  durationSec: number;
  bySubject: Record<SubjectId, { correct: number; total: number }>;
}

export interface ProgressStore {
  answered: Record<string, AnswerRecord>;
  wrongIds: string[];
  bookmarkedIds: string[];
  masteredIds: string[];
  cnAnswered: Record<string, { cnKey: string; componentKey: string; foramenKey: string; correct: boolean }>;
  cnWrongIds: string[];
  examHistory: ExamHistoryItem[];
}

export interface FilterState {
  subject: SubjectId | 'all';
  chapter: string;
  highYieldOnly: boolean;
  latestOnly: boolean;
  trapOnly: boolean;
  imageOnly: boolean;
  unansweredOnly: boolean;
  wrongOnly: boolean;
  bookmarkedOnly: boolean;
  search: string;
  shuffle: boolean;
}

export const SUBJECT_META: Record<
  SubjectId,
  { label: string; en: string; weight: string; mockCount: number; desc: string }
> = {
  neck: {
    label: '頸部',
    en: 'Neck',
    weight: '26%',
    mockCount: 13,
    desc: '13 大考訊與歷屆精解（含 BM115 期末）',
  },
  head: {
    label: '頭部',
    en: 'Head',
    weight: '26%',
    mockCount: 13,
    desc: '牙醫本系 110–114 五屆完整版（含 7 張原圖）',
  },
  upper_limb: {
    label: '上肢',
    en: 'Upper Limb',
    weight: '24%',
    mockCount: 12,
    desc: '謝侑霖親出 62 題 ＋ 115 新卷 Q48–50',
  },
  lower_limb: {
    label: '下肢',
    en: 'Lower Limb',
    weight: '24%',
    mockCount: 12,
    desc: '歷屆單選＋36 配對＋15 簡答（含 BM115）',
  },
};

export const SUBJECT_ORDER: SubjectId[] = ['neck', 'head', 'upper_limb', 'lower_limb'];

export const DEFAULT_FILTER: FilterState = {
  subject: 'all',
  chapter: 'all',
  highYieldOnly: false,
  latestOnly: false,
  trapOnly: false,
  imageOnly: false,
  unansweredOnly: false,
  wrongOnly: false,
  bookmarkedOnly: false,
  search: '',
  shuffle: false,
};
