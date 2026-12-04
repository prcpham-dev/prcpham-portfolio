import React, { useEffect, useRef } from "react";
import type { Film, LetterboxdData } from "@/types/letterboxd";
import styles from "./movies.module.css";

const CAROUSEL_MAX_VISIBLE = 8;
const SCROLL_SPEED_PX_PER_SEC = 34;

const Poster: React.FC<{ film: Film; big?: boolean; decorative?: boolean; eager?: boolean }> = ({
  film,
  big,
  decorative,
  eager,
}) => (
  <a
    href={film.url}
    target="_blank"
    rel="noopener noreferrer"
    tabIndex={decorative ? -1 : undefined}
    className={`${styles.poster} ${big ? styles.big : ""}`}
    title={film.title}
  >
    {film.poster ? (
      <img src={film.poster} alt={decorative ? "" : film.title} loading={eager ? "eager" : "lazy"} />
    ) : (
      <span className={styles.noPoster}>{film.title}</span>
    )}
  </a>
);

const FilmCarousel: React.FC<{ films: Film[]; big?: boolean }> = ({ films, big }) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const firstSetRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const carryRef = useRef(0);
  const lastScrollRef = useRef(0);
  const resumeTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mql.matches;
    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mql.addEventListener("change", onMotionChange);

    const onWheel = (e: WheelEvent) => {
      // Allow browser pinch-to-zoom
      if (e.ctrlKey) return;

      const raw = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (raw === 0) return;

      e.preventDefault();
      pausedRef.current = true;

      const multiplier = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? el.clientWidth : 1;
      const amount = raw * multiplier;

      const firstSet = firstSetRef.current;
      const half = firstSet?.offsetWidth ?? 0;
      let next = el.scrollLeft + amount;

      if (!reducedMotionRef.current && half > 0 && el.scrollWidth > half + 10) {
        next = ((next % half) + half) % half;
      }

      el.scrollLeft = next;
      lastScrollRef.current = el.scrollLeft;
    };

    el.addEventListener("wheel", onWheel, { passive: false });

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      const firstSet = firstSetRef.current;

      if (firstSet && !pausedRef.current && !reducedMotionRef.current) {
        const half = firstSet.offsetWidth;
        if (half > 0 && el.scrollWidth > half + 10) {
          const delta = SCROLL_SPEED_PX_PER_SEC * dt + carryRef.current;
          const whole = Math.floor(delta);
          carryRef.current = delta - whole;

          if (whole > 0) {
            let next = el.scrollLeft + whole;
            if (next >= half) next -= half;
            el.scrollLeft = next;
            lastScrollRef.current = next;
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(resumeTimerRef.current);
      el.removeEventListener("wheel", onWheel);
      mql.removeEventListener("change", onMotionChange);
    };
  }, [films.length]);

  const handleScroll = () => {
    const el = scrollerRef.current;
    const firstSet = firstSetRef.current;
    if (!el || !firstSet || reducedMotionRef.current) return;

    const half = firstSet.offsetWidth;
    if (half <= 0 || el.scrollWidth <= half + 10) return;

    const cur = el.scrollLeft;
    if (cur >= half) {
      el.scrollLeft = cur - half;
    } else if (cur <= 0 && lastScrollRef.current > 0 && pausedRef.current) {
      el.scrollLeft = half - 1;
    }
    lastScrollRef.current = el.scrollLeft;
  };

  return (
    <div
      ref={scrollerRef}
      className={styles.carousel}
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
      }}
      onTouchStart={() => {
        window.clearTimeout(resumeTimerRef.current);
        pausedRef.current = true;
      }}
      onTouchEnd={() => {
        window.clearTimeout(resumeTimerRef.current);
        resumeTimerRef.current = window.setTimeout(() => {
          pausedRef.current = false;
        }, 2000);
      }}
      onScroll={handleScroll}
    >
      <div className={styles.carouselTrack}>
        <div ref={firstSetRef} className={styles.carouselSet}>
          {films.map((f, i) => (
            <Poster key={`a-${f.title}-${i}`} film={f} big={big} eager />
          ))}
        </div>
        <div className={`${styles.carouselSet} ${styles.carouselDuplicate}`} aria-hidden="true">
          {films.map((f, i) => (
            <Poster key={`b-${f.title}-${i}`} film={f} big={big} decorative eager />
          ))}
        </div>
      </div>
    </div>
  );
};

const Group: React.FC<{
  label: string;
  films: Film[];
  big?: boolean;
  carousel?: boolean;
  subtitle?: boolean;
}> = ({ label, films, big, carousel, subtitle }) => {
  if (!films.length) return null;

  const shouldLoop = Boolean(carousel && films.length > CAROUSEL_MAX_VISIBLE);

  return (
    <div className={styles.group}>
      {subtitle ? (
        <h4 className={styles.subLabel}>{label}</h4>
      ) : (
        <h3 className={styles.label}>{label}</h3>
      )}
      {shouldLoop ? (
        <FilmCarousel films={films} big={big} />
      ) : (
        <div className={carousel ? styles.scrollRow : styles.row}>
          {films.map((f, i) => (
            <Poster key={`${f.title}-${i}`} film={f} big={big} />
          ))}
        </div>
      )}
    </div>
  );
};

const Movies: React.FC<{ data: LetterboxdData | null }> = ({ data }) => {
  if (!data) return null;

  return (
    <div className={styles.wrapper}>
      {data.list && <Group label={data.list.name} films={data.list.films} big carousel />}
      <Group label="Recently Watched" films={data.recent} subtitle />
    </div>
  );
};

export default Movies;
