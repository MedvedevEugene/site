"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { RESONANCE_CARDS } from "@/lib/site-data";



function CarouselArrow({
  direction,
  onClick,
  disabled,
}: {
  direction: "prev" | "next";
  onClick: () => void;
  disabled?: boolean;
}) {
  const path = direction === "prev" ? "M23 13L15.5 20L23 27" : "M17 13L24.5 20L17 27";

  return (
    <button
      type="button"
      aria-label={direction === "prev" ? "Предыдущий слайд" : "Следующий слайд"}
      onClick={onClick}
      disabled={disabled}
      className={`resonance-carousel__control resonance-carousel__control--${direction}${disabled ? " resonance-carousel__control--disabled" : ""}`}
    >
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden
        className="w-full h-full"
      >
        <path
          d={path}
          stroke="#ffffff"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </button>
  );
}

export function ResonanceCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });
  const [dragging, setDragging] = useState(false);
  const [edges, setEdges] = useState({ start: true, end: false });

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    function update() {
      if (!track) return;
      const start = track.scrollLeft < 2;
      const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
      setEdges(old => old.start === start && old.end === end ? old : { start, end });
    }
    const observer = new ResizeObserver(update);
    observer.observe(track);
    track.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      track.removeEventListener("scroll", update);
    };
  }, []);

  function scroll(direction: number) {
    const track = trackRef.current;
    if (!track) return;
    const step = track.children[1]?.getBoundingClientRect().left - track.children[0]?.getBoundingClientRect().left;
    if (step) track.scrollBy({ left: direction * step, behavior: "smooth" });
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    const track = trackRef.current;
    dragRef.current.moved = false;
    if (!track || event.button !== 0 || event.pointerType !== "mouse") return;

    dragRef.current = {
      active: true,
      startX: event.clientX,
      scrollLeft: track.scrollLeft,
      moved: false,
    };
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const track = trackRef.current;
    if (!track || !dragRef.current.active) return;

    const delta = event.clientX - dragRef.current.startX;
    if (!dragRef.current.moved) {
      if (Math.abs(delta) <= 5) return;
      dragRef.current.moved = true;
      track.setPointerCapture(event.pointerId);
      setDragging(true);
    }
    track.scrollLeft = dragRef.current.scrollLeft - delta;
  }

  function endDrag(event: React.PointerEvent<HTMLDivElement>) {
    const track = trackRef.current;
    if (!track || !dragRef.current.active) return;

    dragRef.current.active = false;
    setDragging(false);
    if (track.hasPointerCapture(event.pointerId)) {
      track.releasePointerCapture(event.pointerId);
    }
  }

  function onCardClick(event: React.MouseEvent<HTMLAnchorElement>) {
    if (event.detail > 0 && dragRef.current.moved) {
      event.preventDefault();
      dragRef.current.moved = false;
    }
  }

  return (
    <section className="resonance-section">
      <div className="container-site section-heading-band">
        <h2 className="section-title">
          Что вам откликается
          <br />
          сейчас?
        </h2>
      </div>

      <div className="resonance-carousel">
        <div
          ref={trackRef}
          className={`resonance-carousel__track${dragging ? " resonance-carousel__track--dragging" : ""}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={event => { if (!dragRef.current.moved) endDrag(event); }}
          onLostPointerCapture={() => {
            dragRef.current.active = false;
            setDragging(false);
          }}
        >
          {RESONANCE_CARDS.map((card) => (
            <Link
              key={card.href + card.titleLines.join("-")}
              href={card.href}
              onClick={onCardClick}
              draggable={false}
              className="resonance-card"
            >
              <Image
                src={card.image}
                alt=""
                fill
                className="object-cover"
                sizes="(max-width: 480px) 280px, 360px"
                draggable={false}
              />
              <div className="resonance-card__filter" />
              <div className="resonance-card__content">
                <p className="resonance-card__title">
                  {card.titleLines.map((line) => (
                    <span key={line}>
                      {line}
                      <br />
                    </span>
                  ))}
                </p>
                <div className="resonance-card__btn-wrapper">
                  <span className="btn-resonance">Откликается</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="resonance-carousel__controls">
          <CarouselArrow direction="prev" onClick={() => scroll(-1)} disabled={edges.start} />
          <CarouselArrow direction="next" onClick={() => scroll(1)} disabled={edges.end} />
        </div>
      </div>
    </section>
  );
}
