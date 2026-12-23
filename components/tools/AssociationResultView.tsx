"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { AssociationsTree } from "@/components/tools/AssociationsTree";
import { AiReportView } from "@/components/tools/AiReportView";
import { useModal } from "@/components/forms/useModal";
import styles from "./AssociationResultView.module.css";
import { isValidAiReport } from "@/lib/ai-report";

type Payload = { query: string; level1: string[]; level2: string[]; level3: string[]; level4: string[]; finalWord: string };
export function AssociationResultView({ sessionId, initialPayload, onNewPractice }: { sessionId: string; initialPayload?: Payload; onNewPractice?: () => void }) {
  const [reflections, setReflections] = useState({ meaning: "", nextStep: "" });
  const [notesSaved, setNotesSaved] = useState(false);
  const [notesError, setNotesError] = useState(false);
  const [payload, setPayload] = useState<Payload | null>(initialPayload || null);
  const [error, setError] = useState(false);
  const [cachedReport, setCachedReport] = useState<string | null>(null);
  const [consentOpen, setConsentOpen] = useState(false);
  const [includeReflection, setIncludeReflection] = useState(false);
  const [paymentUnavailable, setPaymentUnavailable] = useState(false);
  const dialog = useModal(consentOpen, () => setConsentOpen(false));
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(`associations-notes:${sessionId}`) || "null");
      if (typeof saved?.meaning === "string" && typeof saved?.nextStep === "string") setReflections(saved);
    } catch { /* Browser storage may be unavailable. */ }
  }, [sessionId]);
  useEffect(() => {
    if (initialPayload) return;
    const controller = new AbortController();
    fetch(`/api/tool-sessions?id=${encodeURIComponent(sessionId)}`, { signal: controller.signal })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(session => {
        setPayload(session.payload as Payload);
        if (session.aiReport && isValidAiReport(session.aiReport)) setCachedReport(session.aiReport);
      }).catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [sessionId, initialPayload]);
  function saveNotes(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      localStorage.setItem(`associations-notes:${sessionId}`, JSON.stringify(reflections));
      setNotesSaved(true); setNotesError(false);
    } catch { setNotesError(true); }
  }
  if (error) return <div className={styles.card}><p role="alert">Сессия не найдена или ссылка устарела.</p><Link href="/16-associations" className="btn btn-primary">Пройти заново</Link></div>;
  if (!payload) return <div className={styles.card} role="status">Загрузка…</div>;
  const columns = [
    { title: "16 ассоциаций", words: payload.level1 }, { title: "8 слов", words: payload.level2 },
    { title: "4 слова", words: payload.level3 }, { title: "2 слова", words: payload.level4 },
    { title: "Итог", words: [payload.finalWord] },
  ];
  return <div className={styles.result}>
    <header className={styles.heading}><div><p className={styles.completed}>✓ Практика завершена</p><h1>Ваш результат</h1><p>Запрос: {payload.query}</p></div>{onNewPractice ? <button type="button" className="btn btn-outline" onClick={onNewPractice}>Новая практика</button> : <Link className="btn btn-outline" href="/16-associations">Новая практика</Link>}</header>
    <section className={styles.card}>
      <div className={styles.key}><span>Итоговое слово</span><h2>{payload.finalWord}</h2><p>{payload.level4.join(" + ")} = {payload.finalWord}</p></div>
      <p>Не торопитесь искать универсальное толкование. Посмотрите, какое значение это слово имеет именно для вас и вашего исходного запроса.</p>
      <details className={styles.path}><summary>Посмотреть весь путь 16 → 1</summary><AssociationsTree columns={columns} /></details>
      <p className={styles.caption}>16 исходных ассоциаций → 8 объединений → 4 слова → 2 слова → итоговое слово</p>
    </section>
    <section className={`${styles.card} ${styles.observations}`}>
      <p className={styles.eyebrow}>Собственная рефлексия</p><h3>Что вы замечаете в своём результате?</h3>
      <ul><li>Что для вас означает итоговое слово?</li><li>Что в цепочке оказалось неожиданным?</li><li>Как результат связан с исходным запросом?</li></ul>
      <form onSubmit={saveNotes}>
        <label>Мои мысли<textarea rows={2} placeholder="Запишите то, что хочется сохранить..." value={reflections.meaning} onChange={e => { setReflections({ ...reflections, meaning: e.target.value }); setNotesSaved(false); }} /></label>
        <label>Что хочется сделать или заметить дальше?<textarea rows={2} placeholder="Например: понаблюдать за этой темой..." value={reflections.nextStep} onChange={e => { setReflections({ ...reflections, nextStep: e.target.value }); setNotesSaved(false); }} /></label>
        <div className={styles.save}><button className="btn btn-primary" type="submit">Сохранить исследование</button>{notesSaved && <span role="status">✓ Сохранено в этом браузере</span>}</div>
        {notesError && <p role="alert">Браузер не разрешил сохранить исследование. Скопируйте свои мысли перед закрытием страницы.</p>}
      </form>
    </section>
    <section className={styles.report}>
      <p className={styles.eyebrow}>Дополнительно</p><h3>Хотите посмотреть на результат глубже?</h3><p>Персональный ИИ-разбор ИЖСИЗ рассматривает всю цепочку ассоциаций с опорой на системный подход и методические материалы института.</p>
      <ul className={styles.tags}>{["Смысловые темы", "Повторяющиеся переходы", "Возможные напряжения и ресурсы", "Вопросы для дальнейшей работы"].map(tag => <li key={tag}>{tag}</li>)}</ul>
      {!cachedReport && <div className={styles.purchase}><strong>490 ₽</strong><button type="button" onClick={() => { setPaymentUnavailable(false); setConsentOpen(true); }}>Получить расширенный разбор</button></div>}
      <AiReportView text={cachedReport} loading={false} collapsible />
    </section>
    {consentOpen && <div className={styles.overlay} onClick={() => setConsentOpen(false)}><div ref={dialog} tabIndex={-1} className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="association-ai-title" onClick={e => e.stopPropagation()}>
      <h3 id="association-ai-title">Персональный ИИ-разбор</h3><p>ИИ рассмотрит весь путь ассоциаций — не только итоговое слово, но и смысловые переходы между этапами.</p><h4>В разбор войдут</h4><ul><li>Ваш исходный запрос</li><li>Вся цепочка ассоциаций 16 → 8 → 4 → 2 → 1</li><li>Итоговое слово</li></ul><label className={styles.consent}><input type="checkbox" checked={includeReflection} onChange={e => setIncludeReflection(e.target.checked)} /><span>Учитывать мою собственную рефлексию<small>Ваши заметки помогут рассмотреть результат в личном контексте.</small></span></label>
      <div className={styles.modalActions}><button type="button" className="btn btn-outline" onClick={() => setConsentOpen(false)}>Не сейчас</button><button type="button" className={styles.purple} onClick={() => setPaymentUnavailable(true)}>Продолжить · 490 ₽</button></div>
      {paymentUnavailable && <p role="status">Онлайн-оплата пока не подключена. Деньги не списаны. <a href="mailto:lifeinstitute@yandex.ru">Связаться с институтом</a></p>}
    </div></div>}
  </div>;
}
