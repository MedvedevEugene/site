import Link from "next/link";
import { notFound } from "next/navigation";
import { createPageMetadata } from "@/components/ui/PageShell";
import { getDefaultSpecialist } from "@/lib/specialists-data";
import { getSpecialistDisplayRecords } from "@/lib/content";
import { resolveSpecialist } from "@/lib/specialists-display";
import { specialistPages } from "@/lib/specialist-pages";
import { SpecialistPhoto } from "@/components/specialists/SpecialistPhoto";
import { SpecialistBookingButton } from "@/components/specialists/SpecialistBookingButton";
import styles from "./profile.module.css";
async function profile(slug: string) {
 const records = await getSpecialistDisplayRecords();
 const record = records.find(s => s.slug === slug);
 if (record?.published === false) return null;
 return record ? resolveSpecialist(record) : getDefaultSpecialist(slug);
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
 return createPageMetadata((await profile((await params).slug))?.name || "Специалист");
}
export default async function TeacherPage({ params }: { params: Promise<{ slug: string }> }) {
 const {slug} = await params;
 const teacher = await profile(slug);
 if (!teacher) notFound();
 const content = specialistPages[slug] || {city:'',instrumental:'',paragraphs:[teacher.bio],groups:[{title:'С какими запросами работает:',items:teacher.services}]};
 const isAsya = slug === 'asya-bykovskaya';
 const bodyPractices = slug === 'ekaterina-skulochenko';
 const row = (title:string, subtitle:string) => <><span><strong>{title}</strong><small>{subtitle}</small></span><span className={styles.arrow} aria-hidden="true">↗</span></>;
 return <>
  <section className={styles.hero}><div className={styles.container}>
   <Link className={styles.back} href="/specialists">← Все специалисты</Link>
   <div className={styles.intro}><div className={styles.photo}><SpecialistPhoto name={teacher.name} photo={teacher.photo} priority /></div><div className={styles.info}>
    <span className={styles.eyebrow}>Специалист института</span><h1>{teacher.name}</h1>
    <div className={styles.tags}>{(content.tags || teacher.tags).map(tag=><span key={tag}>{tag}</span>)}</div>
    <p className={styles.summary}>{content.summary || teacher.summary}</p>
    <dl className={styles.prices}><div><dt>Индивидуальная расстановка</dt><dd>{isAsya ? '15 000' : '7 000'} руб.</dd></div><div><dt>Личный сеттинг</dt><dd>{isAsya ? '10 000' : '5 000'} руб./час</dd></div></dl>
    {content.city && <p className={styles.location}>Онлайн · Очно в {content.city}</p>}
    <div className={styles.actions}><SpecialistBookingButton specialist={teacher.name} className={styles.button}/><SpecialistBookingButton specialist={teacher.name} className={styles.button} question>Задать вопрос</SpecialistBookingButton></div>
   </div></div>
  </div></section>
  <section className={styles.about}><div className={styles.container}><span className={styles.eyebrow}>Подробнее</span><h2>О специалисте</h2><div className={styles.biography}>
   {content.paragraphs.map(p=><p key={p}>{p}</p>)}
   {content.groups.map(group=><div className={styles.group} key={group.title}><h3>{group.title}</h3><ul>{group.items.map(item=><li key={item}>{item}</li>)}</ul></div>)}
  </div></div></section>
  <section className={styles.formats}><div className={styles.container}><span className={styles.eyebrow}>Выберите подходящий формат</span><h2>{content.instrumental ? `Где можно работать с ${content.instrumental}` : "Форматы работы"}</h2><div className={styles.formatGrid}>
   <article className={styles.formatCard}><span className={styles.pill}>Личная работа</span><h3>Индивидуальная работа</h3><SpecialistBookingButton specialist={teacher.name} className={styles.formatRow} service="Личный сеттинг">{row('Личный сеттинг','Индивидуальная консультация один на один')}</SpecialistBookingButton><SpecialistBookingButton specialist={teacher.name} className={styles.formatRow} service="Индивидуальная расстановка">{row('Индивидуальная расстановка','Онлайн или очно')}</SpecialistBookingButton></article>
   <article className={styles.formatCard}><span className={styles.pill}>{bodyPractices?'Работа с телом':'Обучение'}</span><h3>{bodyPractices?'Телесные практики':'Программы ИЖСИЗ'}</h3>
    {bodyPractices ? <><SpecialistBookingButton specialist={teacher.name} className={styles.formatRow} service="Добаюкивание">{row('Добаюкивание','Практика бережного восстановления контакта с собой')}</SpecialistBookingButton><SpecialistBookingButton specialist={teacher.name} className={styles.formatRow} service="Пеленание">{row('Пеленание','Телесная практика завершения и интеграции пережитого опыта')}</SpecialistBookingButton></> : <><Link className={styles.formatRow} href="/base-cource">{row('Базовый курс по системным расстановкам','Старт в методе')}</Link><Link className={styles.formatRow} href="/business-cource">{row('Бизнес-расстановки','Для практиков и руководителей')}</Link></>}
   </article>
  </div></div></section>
 </>;
}
