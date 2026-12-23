"use client";

import { Children, useState, type ReactNode } from "react";
import styles from "./SpecialistsPage.module.css";

export function SpecialistGrid({ children }: { children: ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className={styles.container}>
      <div id="specialist-list" className={styles.grid} data-expanded={expanded}>
        {children}
      </div>
      {Children.count(children) > 3 && (
        <button
          type="button"
          className={`${styles.primary} ${styles.showMore}`}
          aria-expanded={expanded}
          aria-controls="specialist-list"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Свернуть" : "Показать ещё"}
        </button>
      )}
    </div>
  );
}
