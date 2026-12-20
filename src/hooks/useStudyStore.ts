import { useCallback, useEffect, useState } from 'react';
import type { ExamHistoryItem, ProgressStore, SubjectId } from '../types/quiz';

const STORAGE_KEY = 'kmu_anatomy_sprint_v1';

const EMPTY_STORE: ProgressStore = {
  answered: {},
  wrongIds: [],
  bookmarkedIds: [],
  masteredIds: [],
  cnAnswered: {},
  cnWrongIds: [],
  examHistory: [],
};

function normalizeStore(raw: unknown): ProgressStore {
  if (!raw || typeof raw !== 'object') return EMPTY_STORE;
  const o = raw as Partial<ProgressStore>;
  return {
    answered: o.answered && typeof o.answered === 'object' ? o.answered : {},
    wrongIds: Array.isArray(o.wrongIds) ? [...new Set(o.wrongIds)] : [],
    bookmarkedIds: Array.isArray(o.bookmarkedIds) ? [...new Set(o.bookmarkedIds)] : [],
    masteredIds: Array.isArray(o.masteredIds) ? [...new Set(o.masteredIds)] : [],
    cnAnswered: o.cnAnswered && typeof o.cnAnswered === 'object' ? o.cnAnswered : {},
    cnWrongIds: Array.isArray(o.cnWrongIds) ? [...new Set(o.cnWrongIds)] : [],
    examHistory: Array.isArray(o.examHistory) ? o.examHistory : [],
  };
}

function loadInitial(): ProgressStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STORE;
    return normalizeStore(JSON.parse(raw));
  } catch {
    return EMPTY_STORE;
  }
}

export function useStudyStore() {
  const [store, setStore] = useState<ProgressStore>(loadInitial);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore quota or storage restriction errors
    }
  }, [store]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setStore(normalizeStore(JSON.parse(e.newValue)));
        } catch {
          // ignore malformed cross-tab value
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const recordAnswer = useCallback((id: string, selected: string, correct: boolean) => {
    setStore((prev) => {
      const wrongSet = new Set(prev.wrongIds);
      if (correct) {
        wrongSet.delete(id);
      } else {
        wrongSet.add(id);
      }
      const masteredSet = new Set(prev.masteredIds);
      if (correct) {
        masteredSet.add(id);
      }
      return {
        ...prev,
        answered: {
          ...prev.answered,
          [id]: { selected, correct, timestamp: Date.now() },
        },
        wrongIds: [...wrongSet],
        masteredIds: [...masteredSet],
      };
    });
  }, []);

  const toggleBookmark = useCallback((id: string) => {
    setStore((prev) => {
      const set = new Set(prev.bookmarkedIds);
      if (set.has(id)) set.delete(id);
      else set.add(id);
      return { ...prev, bookmarkedIds: [...set] };
    });
  }, []);

  const toggleWrong = useCallback((id: string, forceAdd?: boolean) => {
    setStore((prev) => {
      const set = new Set(prev.wrongIds);
      if (forceAdd === true) set.add(id);
      else if (forceAdd === false) set.delete(id);
      else if (set.has(id)) set.delete(id);
      else set.add(id);
      return { ...prev, wrongIds: [...set] };
    });
  }, []);

  const toggleMastered = useCallback((id: string, force?: boolean) => {
    setStore((prev) => {
      const set = new Set(prev.masteredIds);
      if (force === true) set.add(id);
      else if (force === false) set.delete(id);
      else if (set.has(id)) set.delete(id);
      else set.add(id);
      return { ...prev, masteredIds: [...set] };
    });
  }, []);

  const recordCnAnswer = useCallback(
    (id: string, payload: { cnKey: string; componentKey: string; foramenKey: string; correct: boolean }) => {
      setStore((prev) => {
        const wrongSet = new Set(prev.cnWrongIds);
        if (payload.correct) wrongSet.delete(id);
        else wrongSet.add(id);
        return {
          ...prev,
          cnAnswered: { ...prev.cnAnswered, [id]: payload },
          cnWrongIds: [...wrongSet],
        };
      });
    },
    []
  );

  const addWrongBatch = useCallback((ids: string[]) => {
    setStore((prev) => ({
      ...prev,
      wrongIds: [...new Set([...prev.wrongIds, ...ids])],
    }));
  }, []);

  const saveExamHistory = useCallback((item: ExamHistoryItem) => {
    setStore((prev) => ({
      ...prev,
      examHistory: [item, ...prev.examHistory].slice(0, 20),
    }));
  }, []);

  const exportBackupJson = useCallback(() => {
    const payload = JSON.stringify({ exportedAt: new Date().toISOString(), data: store }, null, 2);
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `kmu-anatomy-progress-${stamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [store]);

  const importBackupJson = useCallback((text: string): { ok: boolean; message: string } => {
    try {
      const parsed = JSON.parse(text);
      const incoming = normalizeStore(parsed.data ?? parsed);
      setStore((prev) => ({
        answered: { ...prev.answered, ...incoming.answered },
        wrongIds: [...new Set([...prev.wrongIds, ...incoming.wrongIds])],
        bookmarkedIds: [...new Set([...prev.bookmarkedIds, ...incoming.bookmarkedIds])],
        masteredIds: [...new Set([...prev.masteredIds, ...incoming.masteredIds])],
        cnAnswered: { ...prev.cnAnswered, ...incoming.cnAnswered },
        cnWrongIds: [...new Set([...prev.cnWrongIds, ...incoming.cnWrongIds])],
        examHistory: [...incoming.examHistory, ...prev.examHistory]
          .filter((v, i, arr) => arr.findIndex((x) => x.id === v.id) === i)
          .slice(0, 20),
      }));
      return { ok: true, message: '進度已成功匯入並與本機資料合併！' };
    } catch {
      return { ok: false, message: 'JSON 格式錯誤，請確認選擇的是本網站匯出的備份檔案。' };
    }
  }, []);

  const resetProgress = useCallback((scope: 'all' | SubjectId) => {
    if (scope === 'all') {
      setStore(EMPTY_STORE);
      return;
    }
    const prefix = `${scope}-`;
    setStore((prev) => {
      const nextAnswered: ProgressStore['answered'] = {};
      for (const [k, v] of Object.entries(prev.answered)) {
        if (!k.startsWith(prefix)) nextAnswered[k] = v;
      }
      return {
        ...prev,
        answered: nextAnswered,
        wrongIds: prev.wrongIds.filter((id) => !id.startsWith(prefix)),
        bookmarkedIds: prev.bookmarkedIds.filter((id) => !id.startsWith(prefix)),
        masteredIds: prev.masteredIds.filter((id) => !id.startsWith(prefix)),
        cnAnswered: scope === 'head' ? {} : prev.cnAnswered,
        cnWrongIds: scope === 'head' ? [] : prev.cnWrongIds,
      };
    });
  }, []);

  return {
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
  };
}
