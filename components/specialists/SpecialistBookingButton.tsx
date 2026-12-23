"use client";
import { useState } from "react";
import { useModal } from "@/components/forms/useModal";
import { SpecialistLeadForm } from "./SpecialistLeadForm";
import styles from "./SpecialistBookingButton.module.css";
export function SpecialistBookingButton({ specialist, children = "Записаться к специалисту", className, question, service }: { specialist: string; children?: React.ReactNode; className?: string; question?: boolean; service?: string }) {
  const [open, setOpen] = useState(false);
  const dialog = useModal(open, () => setOpen(false));
  return <><button type="button" className={className} onClick={() => setOpen(true)}>{children}</button>{open && <div className={styles.overlay} onClick={() => setOpen(false)}><div ref={dialog} className={styles.dialog} role="dialog" aria-modal="true" aria-label={`${question ? "Вопрос" : "Запись"}: ${specialist}`} tabIndex={-1} onClick={e => e.stopPropagation()}><button type="button" className={styles.close} aria-label="Закрыть форму" onClick={() => setOpen(false)}>×</button><SpecialistLeadForm specialist={specialist} question={question} service={service} /></div></div>}</>;
}
