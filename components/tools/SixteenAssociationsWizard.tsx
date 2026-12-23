"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AssociationResultView } from "@/components/tools/AssociationResultView";
import { saveToolSession } from "@/components/tools/AiReportView";
import styles from "./SixteenAssociationsWizard.module.css";
import { pairWords } from "@/lib/tool-config";

export function SixteenAssociationsWizard({
  initialQuery = "", resumeDraft = false, onExit,
}: { initialQuery?: string; resumeDraft?: boolean; onExit?: () => void } = {}) {
  const router = useRouter();
  const finishingRef = useRef(false);
  const [finishing, setFinishing] = useState(false);
  const [step, setStep] = useState(initialQuery ? 1 : 0);
  const [query, setQuery] = useState(initialQuery);
  const [level1, setLevel1] = useState(Array(16).fill(""));
  const [level2, setLevel2] = useState(Array(8).fill(""));
  const [level3, setLevel3] = useState(Array(4).fill(""));
  const [level4, setLevel4] = useState(Array(2).fill(""));
  const [finalWord, setFinalWord] = useState("");
  const [done, setDone] = useState(false);
  const [localSessionId, setLocalSessionId] = useState("");
  useEffect(() => { setLocalSessionId(crypto.randomUUID()); }, []);
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, [step, done]);

  const [draftError, setDraftError] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => { fetch("/api/auth/me").then(r => r.json()).then(d => setSignedIn(Boolean(d.user))).catch(() => setSignedIn(false)); }, []);
  useEffect(() => {
    if (!resumeDraft) return;
    try {
      const d = JSON.parse(localStorage.getItem("izhsiz-associations-draft") || "null");
      const valid = (a: unknown, n: number): a is string[] => Array.isArray(a) && a.length === n && a.every(v => typeof v === "string");
      if (typeof d?.query !== "string" || !valid(d.level1,16) || !valid(d.level2,8) || !valid(d.level3,4) || !valid(d.level4,2)) return;
      const restoredId = typeof d.localSessionId === "string" ? d.localSessionId : crypto.randomUUID();
      setLocalSessionId(restoredId);
      if (!d.localSessionId) localStorage.setItem("izhsiz-associations-draft", JSON.stringify({ ...d, localSessionId: restoredId }));
      setQuery(d.query); setLevel1(d.level1); setLevel2(d.level2); setLevel3(d.level3); setLevel4(d.level4); setFinalWord(typeof d.finalWord === "string" ? d.finalWord : ""); setStep(Number.isInteger(d.step) && d.step >= 1 && d.step <= 5 ? d.step : 1);
      setDone(d.done === true && [...d.level1, ...d.level2, ...d.level3, ...d.level4, d.finalWord].every(v => typeof v === "string" && v.trim()));
    } catch { setDraftError("Не удалось открыть черновик."); }
  }, [resumeDraft]);
  function saveDraft() {
    try { localStorage.setItem("izhsiz-associations-draft", JSON.stringify({ query, level1, level2, level3, level4, finalWord, step, localSessionId })); onExit?.(); } catch { setDraftError("Не удалось сохранить черновик. Проверьте, разрешено ли хранение данных в браузере."); }
  }
  function downloadResult() {
    const text = ["16 ассоциаций", "Запрос: " + query, ...[level1,level2,level3,level4,[finalWord]].map(words => words.length + " слов: " + words.join(" · "))].join("\n\n");
    const url = URL.createObjectURL(new Blob([text], {type:"text/plain;charset=utf-8"})); const a = document.createElement("a"); a.href=url; a.download="16-associations.txt"; a.click(); URL.revokeObjectURL(url);
  }
  const pairs1 = pairWords(level1);
  const pairs2 = pairWords(level2);
  const pairs3 = pairWords(level3);

  function canProceed() {
    switch (step) {
      case 0:
        return query.trim().length >= 2 && query.trim().length <= 120;
      case 1:
        return level1.every((w) => w.trim().length > 0);
      case 2:
        return level2.every((w) => w.trim().length > 0);
      case 3:
        return level3.every((w) => w.trim().length > 0);
      case 4:
        return level4.every((w) => w.trim().length > 0);
      case 5:
        return finalWord.trim().length > 0;
      default:
        return false;
    }
  }

  async function finish() {
    if (finishingRef.current || !canProceed()) return;
    finishingRef.current = true;
    setFinishing(true);
    const payload = {
      query: query.trim(),
      level1: level1.map((w) => w.trim()),
      level2: level2.map((w) => w.trim()),
      level3: level3.map((w) => w.trim()),
      level4: level4.map((w) => w.trim()),
      finalWord: finalWord.trim(),
    };
    try { localStorage.setItem("izhsiz-associations-draft", JSON.stringify({ ...payload, step: 5, done: true, localSessionId })); } catch { /* Download remains available when browser storage is disabled. */ }
    let id: string | null = null;
    try {
      if (signedIn) id = await saveToolSession("sixteen_associations", payload);
    } catch {
      /* Keep the completed map available when the network fails. */
    }
    if (id) {
      router.push(`/16-associations/result/${id}`);
      return;
    }
    setFinishing(false);
    finishingRef.current = false;
    setDone(true);

  }

  return (
    <>
      {done ? (
        <div className={styles.resultPage}>
          <AssociationResultView sessionId={"local:" + localSessionId} initialPayload={{query, level1, level2, level3, level4, finalWord}} onNewPractice={() => { if (onExit) onExit(); else { setLocalSessionId(crypto.randomUUID()); setDone(false); setStep(0); setQuery(""); setLevel1(Array(16).fill("")); setLevel2(Array(8).fill("")); setLevel3(Array(4).fill("")); setLevel4(Array(2).fill("")); setFinalWord(""); } }} />
          <div className={styles.resultActions}><button type="button" onClick={downloadResult}>Скачать карту</button><button type="button" onClick={() => window.print()}>Печать</button></div>
        </div>
      ) : (
        <div className={styles.workspace}>
          <div className={styles.workspaceHeading}><div><strong>Ваш запрос</strong><span>{query}</span></div><button type="button" className="btn btn-outline" onClick={saveDraft}>Сохранить и выйти</button></div>{draftError && <p role="alert">{draftError}</p>}
          <ol className={styles.progress} aria-label="Этапы исследования">
            {["16 слов", "8 слов", "4 слова", "2 слова", "Ключ"].map(
              (label, i) => (
                <li
                  key={label}
                  className={i < step ? styles.active : ""}
                  aria-current={i === step - 1 ? "step" : undefined}
                >
                  {i + 1}. {label}
                </li>
              ),
            )}
          </ol>
          <div className={styles.card}>
            {step > 0 && (
              <p className={styles.query}>
                Этап {step} из 5
              </p>
            )}

            {step === 0 && (
              <>
                <h3 className="font-heading text-xl m-0 mb-4">
                  С чем вы хотите поработать?
                </h3>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  maxLength={120}
                  placeholder="деньги, отношения, страх начать своё дело..."
                  className="tool-input"
                />
                <p className="text-xs text-muted mt-2 m-0">
                  {query.length}/120 символов
                </p>
              </>
            )}

            {step === 1 && (
              <>
                <h3 className="font-heading text-xl m-0 mb-4">
                  16 исходных ассоциаций
                </h3>
                <p className="text-sm text-muted m-0 mb-4">
                  Запишите первые слова или короткие выражения, которые приходят в голову. Не анализируйте ответы. Повторы допустимы.
                </p>
                <p className={styles.filled}>Заполнено {level1.filter(w => w.trim()).length} из 16</p><div className={styles.words}><p className={styles.wordsHint}>Не редактируйте себя. Здесь важнее спонтанность, чем красивый или логичный список.</p>
                  {level1.map((val, i) => (
                    <label key={i} className={styles.word}>
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      <input
                        maxLength={120}
                        aria-label={`Ассоциация ${i + 1}`}
                        key={i}
                        value={val}
                        onChange={(e) => {
                          const next = [...level1];
                          next[i] = e.target.value;
                          setLevel1(next);
                        }}
                        placeholder={`Ассоциация ${i + 1}`}
                        className="tool-input"
                      />
                    </label>
                  ))}
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <h3 className="font-heading text-xl m-0 mb-4">
                  Объединение 16 слов в 8
                </h3>
                <div className={styles.pairs}>
                  {pairs1.map(([a, b], i) => (
                    <div key={i} className={styles.pair}>
                      <span className="text-sm text-muted shrink-0">
                        {a} + {b}
                      </span>
                      <input
                        maxLength={120}
                        aria-label={`Объединение пары ${i + 1} в 8 слов`}
                        value={level2[i]}
                        onChange={(e) => {
                          const next = [...level2];
                          next[i] = e.target.value;
                          setLevel2(next);
                        }}
                        placeholder="Объединяющее слово"
                        className="tool-input"
                      />
                    </div>
                  ))}
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <h3 className="font-heading text-xl m-0 mb-4">
                  Объединение 8 слов в 4
                </h3>
                <div className={styles.pairs}>
                  {pairs2.map(([a, b], i) => (
                    <div key={i} className={styles.pair}>
                      <span className="text-sm text-muted shrink-0">
                        {a} + {b}
                      </span>
                      <input
                        maxLength={120}
                        aria-label={`Объединение пары ${i + 1} в 4 слова`}
                        value={level3[i]}
                        onChange={(e) => {
                          const next = [...level3];
                          next[i] = e.target.value;
                          setLevel3(next);
                        }}
                        placeholder="Объединяющее слово"
                        className="tool-input"
                      />
                    </div>
                  ))}
                </div>
              </>
            )}

            {step === 4 && (
              <>
                <h3 className="font-heading text-xl m-0 mb-4">
                  Объединение 4 слов в 2
                </h3>
                <div className={styles.pairs}>
                  {pairs3.map(([a, b], i) => (
                    <div key={i} className={styles.pair}>
                      <span className="text-sm text-muted shrink-0">
                        {a} + {b}
                      </span>
                      <input
                        maxLength={120}
                        aria-label={`Ключевое направление ${i + 1}`}
                        value={level4[i]}
                        onChange={(e) => {
                          const next = [...level4];
                          next[i] = e.target.value;
                          setLevel4(next);
                        }}
                        placeholder="Ключевое направление"
                        className="tool-input"
                      />
                    </div>
                  ))}
                </div>
              </>
            )}

            {step === 5 && (
              <div className={styles.final}>
                <h3 className="font-heading text-xl m-0 mb-4">
                  Остался последний шаг
                </h3>
                <p className="text-sm text-muted m-0 mb-4">
                  Объедините: <strong>{level4[0]}</strong> и{" "}
                  <strong>{level4[1]}</strong>
                </p>
                <input
                  maxLength={120}
                  aria-label="Итоговое слово"
                  value={finalWord}
                  onChange={(e) => setFinalWord(e.target.value)}
                  placeholder="Одно финальное слово"
                  className="tool-input"
                />
              </div>
            )}

            <div className={styles.actions}>
              {step > 0 && (
                <button
                  type="button"
                  className="btn btn-outline"
                  disabled={finishing}
                  onClick={() => step === 1 && onExit ? saveDraft() : setStep((s) => s - 1)}
                >
                  Назад
                </button>
              )}
              <button
                type="button"
                className={`btn btn-primary ${styles.advance}`}
                disabled={finishing || !canProceed()}
                onClick={() => (step === 5 ? finish() : setStep((s) => s + 1))}
              >
                {finishing
                  ? "Сохраняем…"
                  : step === 5
                    ? "Получить результат"
                    : "Далее →"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
