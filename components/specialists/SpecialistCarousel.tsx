"use client";

import { useEffect, useRef, useState } from "react";
import type { SpecialistProfile } from "@/lib/specialists-data";
import { SpecialistCard } from "./SpecialistCard";
import styles from "./SpecialistCarousel.module.css";

type Props = {
  specialists: readonly SpecialistProfile[];
  highlightFirst?: boolean;
};

export function SpecialistCarousel({ specialists, highlightFirst = false }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ start: true, end: false });

  function updatePosition() {
    const el = track.current;
    if (!el) return;
    const start = el.scrollLeft < 2;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
    setPosition(old => old.start === start && old.end === end ? old : { start, end });
  }

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const observer = new ResizeObserver(updatePosition);
    observer.observe(el);
    updatePosition();
    return () => observer.disconnect();
  }, [specialists.length]);

  function scroll(direction: number) {
    const el = track.current;
    const card = el?.firstElementChild;
    if (!el || !card) return;
    const step = card.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap);
    el.scrollBy({
      left: direction * step,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <div className={styles.carousel}>
      <div className={styles.track} ref={track} onScroll={updatePosition}>
        {specialists.map((specialist, i) => (
          <SpecialistCard
            specialist={specialist}
            key={specialist.slug}
            featured={highlightFirst && i === 0}
            className={styles.item}
          />
        ))}
      </div>
      {specialists.length > 1 && !(position.start && position.end) && (
        <div className={styles.controls}>
          <button type="button" onClick={() => scroll(-1)} disabled={position.start} aria-label="Предыдущие специалисты">‹</button>
          <button type="button" onClick={() => scroll(1)} disabled={position.end} aria-label="Следующие специалисты">›</button>
        </div>
      )}
    </div>
  );
}
