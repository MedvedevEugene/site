import Link from "next/link";
import { SpecialistCard, SpecialistRecruitmentCard } from "./SpecialistCard";
import { SpecialistPhoto } from "./SpecialistPhoto";
import { SpecialistLeadForm } from "./SpecialistLeadForm";
import { SPECIALIST_PROFILES, type SpecialistProfile } from "@/lib/specialists-data";
import styles from "./SpecialistsPage.module.css";
export function SpecialistsPage({ specialists }: { specialists: SpecialistProfile[] }) {
  const catalog = SPECIALIST_PROFILES.flatMap(profile => {
    const specialist = specialists.find(item => item.slug === profile.slug);
    return specialist ? [specialist] : [];
  });
  const hero=[specialists.find(s=>s.slug==="ekaterina-skulochenko"),specialists.find(s=>s.slug==="asya-bykovskaya"),specialists.find(s=>s.slug==="regina-karimulina")].filter((s):s is SpecialistProfile=>Boolean(s));
  return <div className={styles.page}>
    <section className={`${styles.container} ${styles.hero}`}>
      <div><p className={styles.eyebrow}>Специалисты института</p><h1>Специалисты ИЖСИЗ</h1><p className={styles.intro}>Психологи, системные расстановщики, преподаватели и ведущие групп. Узнайте, с какими запросами работает каждый специалист, в каких форматах принимает и какие программы ведёт.</p><div className={styles.actions}><a href="#selection" className={styles.primary}>Подобрать специалиста</a><a href="#specialists" className={styles.outline}>Смотреть специалистов ↓</a></div><p className={styles.note}>Специалисты института могут совмещать психологическую практику, преподавание и ведение групп.</p></div>
      <div className={styles.portraits} aria-label="Специалисты института">{hero.map(s=><Link href={`/teachers/${s.slug}`} key={s.slug} className={styles.portrait}><SpecialistPhoto name={s.name} photo={s.photo} className={styles.portraitImage} /><div><strong>{s.name}</strong><span>{s.role}</span></div></Link>)}</div>
    </section>
    <section id="specialists" className={styles.cream} aria-label="Каталог специалистов"><div className={`${styles.container} ${styles.grid}`}>
      {catalog.map(s=><SpecialistCard key={s.slug} specialist={s} />)}
      <SpecialistRecruitmentCard />
    </div></section>
    <section id="selection" className={`${styles.container} ${styles.selection}`}><div><p className={styles.eyebrow}>Поможем сориентироваться</p><h2>Не знаете, к кому обратиться?</h2><p className={styles.intro}>Кратко опишите ситуацию — координатор поможет подобрать подходящего специалиста и формат работы.</p></div><SpecialistLeadForm /></section>
    <section className={`${styles.cream} ${styles.formats}`}><div className={`${styles.container} ${styles.selection}`}><div><p className={styles.eyebrow}>Форматы работы</p><h2>Сначала хотите выбрать формат помощи?</h2><p>Если вы пока не знаете, какой именно специалист вам нужен, начните с подходящего формата работы.</p><Link href="/psychological-help" className={styles.outline}>Все форматы психологической помощи →</Link></div><nav className={styles.formatLinks} aria-label="Форматы помощи">{[
      { title: "Индивидуальные консультации", description: "Разговор и индивидуальная работа со специалистом.", href: "/individual-consultations" },
      { title: "Индивидуальные расстановки", description: "Системная работа с личным запросом.", href: "/individual-consultations#methods" },
      { title: "Расстановочные группы", description: "Исследование запроса в групповом формате.", href: "/rasstanovochnye-gruppy" },
      { title: "Телесно-ориентированная терапия", description: "Работа с переживаниями через внимание к телесным реакциям.", href: "/telese-terapiya" },
    ].map(format => <Link key={format.title} href={format.href}><span><strong>{format.title}</strong><small>{format.description}</small></span><span aria-hidden="true">↗</span></Link>)}</nav></div></section>
    <section id="join" className={`${styles.container} ${styles.selection} ${styles.join}`}><div><p className={styles.eyebrow}>Команда ИЖСИЗ</p><h2>Расскажите нам о себе</h2><p className={styles.intro}>Оставьте контакты и информацию о вашей практике — мы свяжемся с вами.</p></div><SpecialistLeadForm recruitment /></section>
  </div>;
}
