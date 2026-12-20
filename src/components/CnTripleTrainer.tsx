import { useState } from 'react';
import { AlertTriangle, CheckCircle2, ChevronDown, ChevronUp, ShieldAlert, XCircle } from 'lucide-react';
import type { CnMatchingData, ProgressStore } from '../types/quiz';

interface CnTripleTrainerProps {
  data: CnMatchingData;
  store: ProgressStore;
  onRecord: (
    id: string,
    payload: { cnKey: string; componentKey: string; foramenKey: string; correct: boolean }
  ) => void;
}

export function CnTripleTrainer({ data, store, onRecord }: CnTripleTrainerProps) {
  const [scrambled, setScrambled] = useState(true);
  const [includeBonus, setIncludeBonus] = useState(false);
  const [wrongOnly, setWrongOnly] = useState(false);
  const [showRef, setShowRef] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, { cnKey: string; componentKey: string; foramenKey: string }>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});

  const partA = scrambled ? data.partAScrambled : data.partAStandard;
  const wrongSet = new Set(store.cnWrongIds);

  const visibleItems = data.items.filter((item) => {
    if (!includeBonus && item.isBonus) return false;
    if (wrongOnly && !wrongSet.has(item.id)) return false;
    return true;
  });

  const coreIds = data.items.filter((i) => !i.isBonus).map((i) => i.id);
  const coreCorrect = coreIds.filter((id) => store.cnAnswered[id]?.correct).length;

  const setDraft = (id: string, field: 'cnKey' | 'componentKey' | 'foramenKey', val: string) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: {
        cnKey: prev[id]?.cnKey ?? '',
        componentKey: prev[id]?.componentKey ?? '',
        foramenKey: prev[id]?.foramenKey ?? '',
        [field]: val,
      },
    }));
    setSubmitted((prev) => ({ ...prev, [id]: false }));
  };

  const handleCheck = (id: string) => {
    const item = data.items.find((x) => x.id === id);
    const d = drafts[id];
    if (!item || !d || !d.cnKey || !d.componentKey || !d.foramenKey) return;
    const isCorrect =
      d.cnKey === item.cnKey && d.componentKey === item.componentKey && d.foramenKey === item.foramenKey;
    setSubmitted((prev) => ({ ...prev, [id]: true }));
    onRecord(id, { ...d, correct: isCorrect });
  };

  const findALabel = (key: string) => {
    const opt = partA.find((x) => x.key === key);
    return opt ? `${opt.roman}. ${opt.en}（${opt.zh}）` : key;
  };
  const findBLabel = (key: string) => {
    const opt = data.partBComponents.find((x) => x.key === key);
    return opt ? `${opt.code}. ${opt.key}` : key;
  };
  const findCLabel = (key: string) => {
    const opt = data.partCForamina.find((x) => x.key === key);
    return opt ? `${opt.code}. ${opt.en}（${opt.zh}）` : key;
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Header + Warning */}
      <section className="rounded-2xl surface-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[var(--text)]">腦神經三合一臨床症狀配對專訓</h1>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
              牙醫本系 110–112 必考 15 種症狀（＋109 醫學 3 題眼外肌補充），三欄全對才算通過！
            </p>
          </div>
          <div className="font-mono-num rounded-xl surface-elevated px-4 py-2.5 text-center shrink-0">
            <div className="text-lg font-bold text-[var(--emerald)]">
              {coreCorrect}/{coreIds.length}
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">核心全對</div>
          </div>
        </div>

        {/* Red Trap Warning */}
        <div className="rounded-xl p-4 border border-[var(--rose-border)] bg-[var(--rose-soft)] flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 shrink-0 text-[var(--rose)] mt-0.5" />
          <div className="text-xs sm:text-sm text-[var(--text)] leading-relaxed">
            <strong className="text-[var(--rose)]">高醫考場最高防雷警示：</strong>
            歷屆配合題故意打亂 Part A（腦神經）的羅馬數字順序，例如
            <span className="font-mono-num font-semibold"> I=Accessory、VIII=Glossopharyngeal、IX=Hypoglossal、X=Olfactory、XI=Vestibulocochlear、XII=Vagus</span>
            。作答時務必看英文神經名稱再選代號，絕不可照習慣硬背 CN I–XII！
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={scrambled}
              onClick={() => {
                setScrambled((v) => !v);
                setSubmitted({});
              }}
              className="rounded-full px-3.5 py-1.5 text-xs font-bold border transition-colors"
              style={{
                backgroundColor: scrambled ? 'var(--rose-soft)' : 'var(--surface-elevated)',
                borderColor: scrambled ? 'var(--rose-border)' : 'var(--border-strong)',
                color: scrambled ? 'var(--rose)' : 'var(--text-muted)',
              }}
            >
              {scrambled ? '防雷模式：打亂羅馬數字（開）' : '防雷模式：標準 CN I–XII 順序'}
            </button>

            <button
              type="button"
              aria-pressed={includeBonus}
              onClick={() => setIncludeBonus((v) => !v)}
              className="rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors"
              style={{
                backgroundColor: includeBonus ? 'var(--cyan-soft)' : 'var(--surface-elevated)',
                borderColor: includeBonus ? 'var(--cyan-border)' : 'var(--border)',
                color: includeBonus ? 'var(--cyan)' : 'var(--text-muted)',
              }}
            >
              +109 醫學眼外肌 3 題
            </button>

            <button
              type="button"
              aria-pressed={wrongOnly}
              onClick={() => setWrongOnly((v) => !v)}
              className="rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors"
              style={{
                backgroundColor: wrongOnly ? 'var(--amber-soft)' : 'var(--surface-elevated)',
                borderColor: wrongOnly ? 'var(--amber-border)' : 'var(--border)',
                color: wrongOnly ? 'var(--amber)' : 'var(--text-muted)',
              }}
            >
              只看錯題（{store.cnWrongIds.length}）
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowRef((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--cyan)] hover:underline"
          >
            {showRef ? '收合' : '展開'}功能分部口訣與對照表
            {showRef ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>

        {/* Collapsible Cheat Sheet */}
        {showRef && (
          <div className="rounded-xl p-4 border border-[var(--amber-border)] bg-[var(--amber-soft)] space-y-2 text-xs leading-relaxed text-[var(--text)]">
            <div className="font-bold text-[var(--amber)]">Part B 功能分部（Functional Components）速記</div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              <li><strong>GSE（體節運動）</strong>：III、IV、VI、XII（眼外肌＋舌肌）</li>
              <li><strong>SVE（鰓弓運動）</strong>：V3 咀嚼、VII 表情、IX 莖突咽、X 咽喉、XI</li>
              <li><strong>GVE（副交感）</strong>：III 縮瞳、VII 淚/鼻/顎下/舌下、IX 腮腺、X</li>
              <li><strong>SSA（特殊體感）</strong>：II 視覺、VIII 聽覺平衡</li>
              <li><strong>SVA（特殊內感）</strong>：I 嗅覺、VII/IX/X 味覺</li>
              <li><strong>GSA（一般體感）</strong>：V 臉牙下顎、VII 耳廓、IX、X</li>
            </ul>
          </div>
        )}
      </section>

      {/* Cards */}
      <div className="space-y-4">
        {visibleItems.length === 0 ? (
          <div className="rounded-2xl surface-card p-10 text-center text-sm text-[var(--text-muted)]">
            目前沒有待複習的腦神經錯題！
          </div>
        ) : (
          visibleItems.map((item, idx) => {
            const d = drafts[item.id] ?? { cnKey: '', componentKey: '', foramenKey: '' };
            const isChecked = submitted[item.id];
            const prevRec = store.cnAnswered[item.id];
            const canCheck = Boolean(d.cnKey && d.componentKey && d.foramenKey);

            const okA = d.cnKey === item.cnKey;
            const okB = d.componentKey === item.componentKey;
            const okC = d.foramenKey === item.foramenKey;
            const allOk = okA && okB && okC;

            return (
              <article key={item.id} className="rounded-2xl surface-card p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-mono-num text-xs font-bold text-[var(--cyan)]">#{idx + 1}</span>
                      {item.repeatCount >= 4 && (
                        <span className="font-mono-num rounded-md px-2 py-0.5 text-[11px] font-bold bg-[var(--amber-soft)] text-[var(--amber)] border border-[var(--amber-border)]">
                          ★×{item.repeatCount} 必考
                        </span>
                      )}
                      {item.isBonus && (
                        <span className="rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[var(--cyan-soft)] text-[var(--cyan)] border border-[var(--cyan-border)]">
                          醫學 109 補充
                        </span>
                      )}
                      {item.isErratum && (
                        <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[var(--rose-soft)] text-[var(--rose)] border border-[var(--rose-border)]">
                          <AlertTriangle className="h-3 w-3" />
                          原卷勘誤
                        </span>
                      )}
                      <span className="text-[11px] text-[var(--text-subtle)]">{item.years}</span>
                    </div>
                    <h2 className="text-base font-bold text-[var(--text)]">
                      {item.symptomEn}
                      <span className="ml-2 text-sm font-medium text-[var(--text-muted)]">（{item.symptomZh}）</span>
                    </h2>
                  </div>

                  {prevRec && (
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                      style={{
                        backgroundColor: prevRec.correct ? 'var(--emerald-soft)' : 'var(--rose-soft)',
                        color: prevRec.correct ? 'var(--emerald)' : 'var(--rose)',
                      }}
                    >
                      {prevRec.correct ? '曾全對' : '曾答錯'}
                    </span>
                  )}
                </div>

                {/* 3 Select Columns */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label htmlFor={`${item.id}-a`} className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
                      Part A｜腦神經 {scrambled ? '（已打亂）' : '（標準）'}
                    </label>
                    <select
                      id={`${item.id}-a`}
                      value={d.cnKey}
                      onChange={(e) => setDraft(item.id, 'cnKey', e.target.value)}
                      className="w-full rounded-xl px-3 py-2.5 text-xs sm:text-sm border bg-[var(--surface-elevated)] text-[var(--text)]"
                      style={{
                        borderColor: isChecked ? (okA ? 'var(--emerald-border)' : 'var(--rose-border)') : 'var(--border-strong)',
                      }}
                    >
                      <option value="">請選擇腦神經...</option>
                      {partA.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.roman}. {opt.en}（{opt.zh}）
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor={`${item.id}-b`} className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
                      Part B｜功能分部
                    </label>
                    <select
                      id={`${item.id}-b`}
                      value={d.componentKey}
                      onChange={(e) => setDraft(item.id, 'componentKey', e.target.value)}
                      className="w-full rounded-xl px-3 py-2.5 text-xs sm:text-sm border bg-[var(--surface-elevated)] text-[var(--text)]"
                      style={{
                        borderColor: isChecked ? (okB ? 'var(--emerald-border)' : 'var(--rose-border)') : 'var(--border-strong)',
                      }}
                    >
                      <option value="">請選擇功能分部...</option>
                      {data.partBComponents.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.code}. {opt.key}（{opt.zh}）
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor={`${item.id}-c`} className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
                      Part C｜進出顱底孔洞
                    </label>
                    <select
                      id={`${item.id}-c`}
                      value={d.foramenKey}
                      onChange={(e) => setDraft(item.id, 'foramenKey', e.target.value)}
                      className="w-full rounded-xl px-3 py-2.5 text-xs sm:text-sm border bg-[var(--surface-elevated)] text-[var(--text)]"
                      style={{
                        borderColor: isChecked ? (okC ? 'var(--emerald-border)' : 'var(--rose-border)') : 'var(--border-strong)',
                      }}
                    >
                      <option value="">請選擇進出孔洞...</option>
                      {data.partCForamina.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.code}. {opt.en}（{opt.zh}）
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={!canCheck}
                    onClick={() => handleCheck(item.id)}
                    className="rounded-xl px-4 py-2 text-xs font-bold bg-[var(--cyan)] text-slate-950 disabled:opacity-35 hover:opacity-90"
                  >
                    批改此題
                  </button>

                  {isChecked && (
                    <span
                      className="inline-flex items-center gap-1.5 text-xs font-bold"
                      style={{ color: allOk ? 'var(--emerald)' : 'var(--rose)' }}
                    >
                      {allOk ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                      {allOk ? '三欄全對！' : '未全對（已記進錯題）'}
                    </span>
                  )}
                </div>

                {isChecked && (
                  <div
                    className="rounded-xl p-3.5 border text-xs sm:text-sm space-y-1 leading-relaxed"
                    style={{
                      backgroundColor: allOk ? 'var(--emerald-soft)' : 'var(--surface-elevated)',
                      borderColor: allOk ? 'var(--emerald-border)' : 'var(--border-strong)',
                    }}
                  >
                    <div className="font-semibold text-[var(--text)]">
                      正解：<span className="text-[var(--emerald)]">{findALabel(item.cnKey)}</span> ｜{' '}
                      <span className="text-[var(--amber)]">{findBLabel(item.componentKey)}</span> ｜{' '}
                      <span className="text-[var(--cyan)]">{findCLabel(item.foramenKey)}</span>
                    </div>
                    <p className="text-[var(--text-muted)] text-xs">{item.note}</p>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
