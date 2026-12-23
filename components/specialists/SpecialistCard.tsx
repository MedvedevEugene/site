import Link from "next/link";
import { SpecialistPhoto } from "./SpecialistPhoto";
import type { SpecialistProfile } from "@/lib/specialists-data";
import styles from "./SpecialistCard.module.css";
export type SpecialistCardData = SpecialistProfile;
export function SpecialistCard({ specialist, className = "", featured = false }: { specialist: SpecialistProfile; className?: string; featured?: boolean }) {
  return <article className={`${styles.card} ${className}`}>
    <div className={styles.photo}><Link href={`/teachers/${specialist.slug}`} aria-label={specialist.name}><SpecialistPhoto name={specialist.name} photo={specialist.photo} className={styles.image} /></Link></div>
    <div className={styles.body}>
      <h3>{specialist.name}</h3>
      <ul className={styles.tags} aria-label="Направления работы">{specialist.tags.map(tag=><li key={tag}>{tag}</li>)}</ul>
      <p>{specialist.summary}</p>
      <Link href={`/teachers/${specialist.slug}`} className={styles.link} data-featured={featured}>О специалисте <span aria-hidden="true">↗</span></Link>
    </div>
  </article>;
}
export function SpecialistRecruitmentCard() {
  return <article className={styles.card}><div className={`${styles.photo} ${styles.recruitPhoto}`} aria-hidden="true">?</div><div className={styles.body}><h3>Возможно<br/>это ваше место?</h3><ul className={styles.tags}><li>Расстановщик</li></ul><p>Если вы практикующий специалист и хотите стать частью команды ИЖСИЗ, расскажите нам о себе.</p><a href="#join" className={styles.link}>Оставить заявку <span aria-hidden="true">↗</span></a></div></article>;
}
