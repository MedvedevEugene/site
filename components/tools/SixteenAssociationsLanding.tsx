"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { SixteenAssociationsWizard } from "./SixteenAssociationsWizard";
import styles from "./SixteenAssociationsLanding.module.css";
const practiceSteps = [
  ["Запрос", "Выберите одну важную для вас тему."],
  ["16 ассоциаций", "Запишите первые слова, которые приходят в голову."],
  ["Попарное объединение", "Найдите общее слово для каждой пары."],
  ["Итоговое слово", "Посмотрите, как оно связано с вашим запросом."],
];
const questions = [
  ["Сколько времени занимает практика?", "Обычно 15–30 минут. Вы можете двигаться в своём темпе: здесь нет таймера и правильных ответов."],
  ["Можно ли проходить её повторно?", "Да. Можно исследовать другую тему или вернуться к прежней через некоторое время. Новые ассоциации — повод заметить, как меняется ваше отношение к запросу."],
  ["Что даёт ИИ-разбор?", "Дополнительные наблюдения, возможные гипотезы, смысловые темы и вопросы для дальнейшего исследования. Разбор стоит 490 ₽ и доступен по желанию. Базовое прохождение и основной результат бесплатны."],
  ["Сохраняются ли результаты?", "Черновик и результат можно сохранить в этом браузере. Для сохранения исследования в личном кабинете необходимо зарегистрироваться на сайте."],
];
export function SixteenAssociationsLanding() {
  const [query, setQuery] = useState("");
  const [started, setStarted] = useState(false);
  const [resumeDraft, setResumeDraft] = useState(false);
  const [draft, setDraft] = useState<{ query: string; done: boolean } | null>(null);
  function refreshDraft() { try { const saved = JSON.parse(localStorage.getItem("izhsiz-associations-draft") || "null"); setDraft(typeof saved?.query === "string" ? { query: saved.query, done: saved.done === true } : null); } catch { setDraft(null); } }
  useEffect(refreshDraft, []);
  function start(event: FormEvent<HTMLFormElement>) { event.preventDefault(); if (query.trim().length >= 2) { setResumeDraft(false); setStarted(true); window.scrollTo({ top: 0 }); } }
  if (started) return <SixteenAssociationsWizard initialQuery={query.trim()} resumeDraft={resumeDraft} onExit={() => { setStarted(false); refreshDraft(); window.scrollTo({ top: 0 }); }} />;
  return <div className={styles.page}>
    <section className={styles.intro}><div className={styles.container}>
      <nav className={styles.breadcrumbs} aria-label="Хлебные крошки"><Link href="/online-services">Онлайн-сервисы</Link> / 16 ассоциаций</nav>
      <div className={styles.hero}><div><p className={styles.eyebrow}>Практика саморефлексии</p><h1>16 ассоциаций</h1><p>Практика саморефлексии, которая помогает исследовать важный запрос через собственные ассоциации и увидеть скрытые смысловые связи.</p><ul className={styles.meta}><li>Бесплатно</li><li>15–30 минут</li><li>Можно сохранить результат</li></ul><form onSubmit={start}><label>Что вы хотите исследовать?<input required minLength={2} maxLength={120} value={query} onChange={e => setQuery(e.target.value)} placeholder="Например: деньги, отношения, смена работы" /></label><button type="submit" disabled={query.trim().length < 2}>Начать практику</button></form>{draft && <button type="button" className={styles.resume} onClick={() => { setQuery(draft.query); setResumeDraft(true); setStarted(true); }}>{draft.done ? "Открыть сохранённый результат" : "Продолжить черновик"} →</button>}</div><div className={styles.assetSpace} aria-hidden="true" /></div>
      <h2 className={styles.processTitle}>Как это работает</h2><ol className={styles.process}>{practiceSteps.map(([title, description], index) => <li key={title}><h3><span>0{index + 1}</span>{title}</h3><p>{description}</p></li>)}</ol>
    </div></section>
    <section className={styles.outcome}><div className={`${styles.container} ${styles.split}`}><div><p className={styles.eyebrow}>К чему приведёт практика</p><h2>Увидите, куда на самом деле ведёт ваш запрос</h2><p>В результате прохождения практики останется не только итоговое слово. Вы увидите весь путь от первых ассоциаций до финального смысла и сможете зафиксировать собственные наблюдения.</p><ul className={styles.benefits}>{["Итоговое слово вашего исследования", "Всю цепочку: 16 → 8 → 4 → 2 → 1", "Личные наблюдения и заметки", "Сохранение результата в личном кабинете"].map(text => <li key={text}>{text}</li>)}</ul></div><div><div className={styles.resultAssetSpace} aria-hidden="true" /><p>Хотите посмотреть глубже?</p><h3>Персональный ИИ-разбор ИЖСИЗ <span>490 руб.</span></h3><p>Наблюдения · возможные гипотезы · смысловые темы · вопросы для дальнейшего исследования.</p><p>ИИ-разбор опирается на системный подход и методические материалы ИЖСИЗ.</p></div></div></section>
    <section className={`${styles.container} ${styles.method}`}><article><h2>О методе 16 ассоциаций</h2><p>«16 ассоциаций Юнга» — название, под которым эту практику ищут в интернете. В сервисе ИЖСИЗ мы предлагаем её как способ самостоятельного исследования важной темы через собственные слова и смысловые связи. По сути это практика саморефлексии, а не клинический психологический тест: здесь нет нормативных шкал, оценки личности или заключения о состоянии психического здоровья. Она приглашает обратить внимание на то, как вы сами воспринимаете свой запрос в данный момент.</p><p>Метод 16 ассоциаций начинается с выбора темы: например, отношений, денег или смены работы. Вы записываете шестнадцать слов, которые приходят в голову в связи с запросом. Затем объединяете соседние слова попарно, находя для каждой пары новую ассоциацию. Так шестнадцать слов превращаются в восемь, затем в четыре, два и одно итоговое слово. Не нужно специально искать красивую формулировку или пытаться угадать ожидаемый ответ. Важнее замечать собственный отклик и позволять неожиданным связям появляться без спешки.</p><p>Итоговое слово не является готовой расшифровкой запроса. Его значение складывается из вашего контекста, опыта и того пути, который привёл к результату. Вернитесь к отдельным парам, посмотрите, какие слова повторяют похожую тему, а какие вызывают удивление или сопротивление. Можно спросить себя: что здесь знакомо, что стало неожиданным и какое новое понимание появилось? Собственная рефлексия помогает связать получившийся результат с реальной ситуацией, а не принимать его как универсальный ответ.</p><p>Если вы искали «тест 16 ассоциаций онлайн», используйте сервис как пространство для наблюдения за собой. Можно возвращаться к одной теме в разное время или исследовать новые запросы. Различия между прохождениями сами по себе ничего не доказывают, но дают материал для размышления. По желанию этот материал можно дополнить ИИ-разбором или обсудить со специалистом. При этом ваше понимание собственных слов остаётся главным ориентиром: ни итоговое слово, ни автоматический разбор не определяют, какие решения вам следует принимать.</p></article><aside><h2>Вопросы о практике</h2>{questions.map(([question, answer]) => <details key={question} open><summary>{question}<span /></summary><p>{answer}</p></details>)}</aside></section>
  </div>;
}
