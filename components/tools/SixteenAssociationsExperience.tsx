"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { SixteenAssociationsWizard } from "./SixteenAssociationsWizard";
import styles from "./SixteenAssociationsExperience.module.css";
type Session = { id: string; tool: string; createdAt: string; status: string };
export function SixteenAssociationsExperience() {
  const [query, setQuery] = useState("");
  const [started, setStarted] = useState(false);
  const [resumeDraft, setResumeDraft] = useState(false);
  const [draftQuery, setDraftQuery] = useState<string | null>(null);
  const [draftDone, setDraftDone] = useState(false);
  function refreshDraft() { try { const draft = JSON.parse(localStorage.getItem("izhsiz-associations-draft") || "null"); setDraftDone(draft?.done === true); setDraftQuery(typeof draft?.query === "string" ? draft.query : null); } catch { setDraftQuery(null); } }
  useEffect(refreshDraft, []);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [historyState, setHistoryState] = useState<
    "loading" | "ready" | "guest" | "error"
  >("loading");
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/auth/me", { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error("Authentication check failed");
        const auth = await response.json();
        if (!auth.user) return null;
        return fetch("/api/account/sessions", { signal: controller.signal });
      })
      .then(async (r) => {
        if (!r || r.status === 401) {
          setHistoryState("guest");
          return;
        }
        if (!r.ok) throw new Error("History failed");
        const data = await r.json();
        setSessions(
          (data.sessions || []).filter(
            (s: Session) => s.tool === "sixteen_associations",
          ),
        );
        setHistoryState("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setHistoryState("error");
      });
    return () => controller.abort();
  }, []);
  function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (query.trim().length >= 2) { setResumeDraft(false); setStarted(true); }
  }
  if (started) return <SixteenAssociationsWizard initialQuery={query.trim()} resumeDraft={resumeDraft} onExit={() => { setStarted(false); refreshDraft(); }} />;
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div>
          <p className={styles.eyebrow}>Онлайн-сервис ИЖСИЗ · Бесплатно</p>
          <h1>16 ассоциаций</h1>
          <p>
            Практика саморефлексии, которая помогает посмотреть на важный запрос
            через собственные ассоциации и заметить личные смысловые связи.
          </p>
          <div className={styles.links}>
            <a href="#instructions">Как работает практика</a>
            <a href="#method">О методе</a>
          </div>
        </div>
        <aside className={styles.route}>
          <p className={styles.eyebrow}>15–30 минут</p>
          <div aria-label="16, 8, 4, 2, 1">
            {[16, 8, 4, 2, 1].map((n) => (
              <span key={n}>{n}</span>
            ))}
          </div>
          <h2>Базовый результат — бесплатно</h2>
          <p>
            Итоговое слово, весь путь ассоциаций и возможность сохранить собственную
            рефлексию. ИИ-разбор — отдельно.
          </p>
        </aside>
      </section>
      <section className={styles.start} id="request">
        <form onSubmit={start}>
          <p className={styles.eyebrow}>Шаг 1</p>
          <h2>С чем вы хотите поработать?</h2>
          <p>Сформулируйте тему одним словом или короткой фразой. Она останется ориентиром на протяжении всей практики.</p>
          <label>
            Ваш запрос
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              minLength={2}
              maxLength={120}
              required
              placeholder="Например: деньги, отношения, смена работы"
            />
          </label>
          <button type="submit" disabled={query.trim().length < 2}>
            Продолжить
          </button>
        </form>
        <div id="instructions">
          <p className={styles.eyebrow}>Перед началом</p><h2>Как проходить</h2>
          <ol>
            <li><strong>Пишите первое, что приходит</strong><span>Не ищите идеальный ответ.</span></li>
            <li><strong>Ориентируйтесь на себя</strong><span>Связь может быть понятна только вам.</span></li>
            <li><strong>Не ищите диагноз</strong><span>Это практика саморефлексии.</span></li>
          </ol>
        </div>
      </section>
      <section className={styles.history}>
        <p className={styles.eyebrow}>Личный кабинет</p><h2>Мои исследования</h2>{draftQuery && <div className={styles.draft}><div><strong>{draftQuery}</strong><p>{draftDone ? "Результат на этом устройстве" : "Черновик на этом устройстве"}</p></div><button type="button" onClick={() => { setQuery(draftQuery || ""); setResumeDraft(true); setStarted(true); }}>{draftDone ? "Открыть результат →" : "Продолжить →"}</button></div>}
        {historyState === "loading" ? (
          <p role="status">Загружаем исследования…</p>
        ) : historyState === "guest" ? (
          <p>
            Для доступа к сохранённым исследованиям{" "}
            <Link href="/account">войдите в личный кабинет</Link>.
          </p>
        ) : historyState === "error" ? (
          <p role="alert">
            Не удалось загрузить исследования.{" "}
            <Link href="/account">Открыть личный кабинет →</Link>
          </p>
        ) : sessions.length ? (
          <ul>
            {sessions.map((s) => (
              <li key={s.id}>
                <div>
                  <strong>16 ассоциаций</strong>
                  <span>
                    {new Date(s.createdAt).toLocaleDateString("ru-RU")}
                  </span>
                </div>
                <Link href={`/16-associations/result/${s.id}`}>Открыть →</Link>
              </li>
            ))}
          </ul>
        ) : (
          <p>Здесь появятся ваши завершённые исследования.</p>
        )}
      </section>
      <details className={styles.method} id="method"><summary>О методе 16 ассоциаций</summary><p>В основе практики — последовательное объединение собственных ассоциаций: 16 → 8 → 4 → 2 → 1. Полученное слово — повод для личной рефлексии, а не диагноз или универсальное толкование. Вы сами определяете, какой смысл имеет результат в контексте вашего запроса.</p></details>
    </div>
  );
}
