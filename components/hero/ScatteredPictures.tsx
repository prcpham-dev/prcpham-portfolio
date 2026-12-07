'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
  type PanInfo,
} from 'framer-motion';
import { useActiveHat } from '@/lib/hats';
import type { Hat } from '@/types/hats';
import styles from './hero.module.css';

const images = [
  "/ProfilePics/01-v2.jpeg",
  "/ProfilePics/02.jpeg",
  "/ProfilePics/04-v2.jpeg",
  "/ProfilePics/03-v3.jpeg",
  "/ProfilePics/05-v3.jpeg",
  "/ProfilePics/06-v3.jpeg",
  "/ProfilePics/07-v1.jpeg"
];

const positions = [
  { top: "45%", left: "15%", width: "clamp(160px, 14vw, 240px)", height: "clamp(200px, 19vw, 320px)", speed: 0.1, displayClass: "hidden sm:block" },
  { top: "15%", right: "7%", width: "clamp(160px, 15vw, 260px)", height: "clamp(210px, 22vw, 380px)", speed: -0.15, displayClass: "hidden sm:block" },
  { top: "35%", mobileTop: "50%", left: "4%", width: "clamp(140px, 12vw, 220px)", height: "clamp(180px, 16vw, 290px)", speed: -0.05, displayClass: "block" },
  { top: "12%", left: "6%", width: "clamp(130px, 12vw, 220px)", height: "clamp(130px, 12vw, 220px)", speed: 0.12, displayClass: "block" },
  { top: "4%", left: "22%", width: "clamp(190px, 16vw, 280px)", height: "clamp(130px, 11vw, 190px)", speed: -0.1, displayClass: "hidden lg:block" },
  { top: "42%", right: "26%", width: "clamp(210px, 18vw, 320px)", height: "clamp(130px, 11vw, 190px)", speed: -0.08, displayClass: "hidden lg:block" },
  { top: "46%", right: "6%", width: "clamp(210px, 18vw, 320px)", height: "clamp(130px, 11vw, 190px)", speed: -0.08, displayClass: "hidden lg:block" },
];

const OVERLAP_THRESHOLD = 0.28;
const WALL_RESTITUTION = 0.88;
const FRICTION_PER_SEC = 0.45; // smooth gradual slowdown per second
const STOP_SPEED = 12; // px/s

const BearHat = ({ hat }: { hat: Hat }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    src={hat.src}
    alt={hat.alt}
    draggable={false}
    className={styles.bearHat}
  />
);

type CardHandle = {
  el: HTMLDivElement | null;
  x: MotionValue<number>;
  y: MotionValue<number>;
  vx: number;
  vy: number;
  dragging: boolean;
};

// Desktop: full parallax with shared scrollY (no extra listeners per image)
const ParallaxImage = ({
  idx,
  src,
  pos,
  scrollY,
  hat,
  constraintsRef,
  interactive,
  registerCard,
  onStartDrag,
  onThrow,
}: {
  idx: number;
  src: string;
  pos: typeof positions[number];
  scrollY: MotionValue<number>;
  hat?: Hat | null;
  constraintsRef: React.RefObject<HTMLDivElement | null>;
  interactive: boolean;
  registerCard: (idx: number, handle: CardHandle | null) => void;
  onStartDrag: (idx: number) => void;
  onThrow: (idx: number, vx: number, vy: number) => void;
}) => {
  const parallaxY = useTransform(scrollY, [0, 3000], [0, pos.speed * 3000]);
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);

  const setCardRef = useCallback(
    (el: HTMLDivElement | null) => {
      registerCard(idx, el ? { el, x: dragX, y: dragY, vx: 0, vy: 0, dragging: false } : null);
    },
    [idx, dragX, dragY, registerCard]
  );

  return (
    <motion.div
      style={{
        position: 'absolute',
        top: pos.top,
        left: pos.left,
        right: pos.right,
        width: pos.width,
        height: pos.height,
        y: parallaxY
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={`pointer-events-none select-none z-0 ${pos.displayClass}`}
    >
      <motion.div
        ref={setCardRef}
        drag={interactive}
        dragConstraints={constraintsRef}
        dragElastic={0.05}
        dragMomentum={false}
        style={{ x: dragX, y: dragY }}
        whileDrag={{ scale: 1.04, zIndex: 20 }}
        onDragStart={() => onStartDrag(idx)}
        onDragEnd={(_e, info: PanInfo) => onThrow(idx, info.velocity.x, info.velocity.y)}
        className={`relative w-full h-full select-none ${interactive ? 'pointer-events-auto cursor-grab active:cursor-grabbing' : 'pointer-events-none'
          }`}
      >
        <div className="relative w-full h-full rounded-sm overflow-hidden border border-[var(--color-brand-accent)]/30">
          <Image src={src} alt="Cyberpunk Aesthetic Scatter" fill className="object-cover" priority sizes="25vw" draggable={false} />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#ff003c]/10 to-transparent mix-blend-overlay pointer-events-none" />
        </div>
        {hat && <BearHat hat={hat} />}
      </motion.div>
    </motion.div>
  );
};

// Mobile: zero JS scroll overhead — static positions, just a fade-in
const StaticImage = ({
  src, pos, hat
}: {
  src: string;
  pos: typeof positions[number];
  hat?: Hat | null;
}) => (
  <motion.div
    style={{
      position: 'absolute',
      top: pos.mobileTop || pos.top,
      left: pos.left,
      right: pos.right,
      width: pos.width,
      height: pos.height,
    }}
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ duration: 0.5 }}
    className={`z-0 ${pos.displayClass}`}
  >
    <div className="relative w-full h-full rounded-sm overflow-hidden border border-[var(--color-brand-accent)]/20">
      <Image src={src} alt="Cyberpunk Aesthetic Scatter" fill className="object-cover" priority sizes="50vw" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#ff003c]/10 to-transparent mix-blend-overlay pointer-events-none" />
    </div>
    {hat && <BearHat hat={hat} />}
  </motion.div>
);

const ScatteredPictures: React.FC<{ isMobile?: boolean }> = ({ isMobile = false }) => {
  const activeHat = useActiveHat();
  const constraintsRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(CardHandle | null)[]>([]);
  const rafRef = useRef<number | null>(null);
  const [interactive, setInteractive] = useState(true);

  // On desktop: one shared scroll listener drives opacity + parallax
  // On mobile: no scroll hooks at all — images are static
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 400, 800], [1, 1, 0]);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const next = latest < 500;
    if (next !== interactive) setInteractive(next);
  });

  const startPhysicsLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const bounds = constraintsRef.current?.getBoundingClientRect();
      if (!bounds) {
        rafRef.current = null;
        return;
      }

      const cards = cardsRef.current;
      let anyMoving = false;

      // Move & reflect off viewport walls (DVD-style bounce)
      for (const card of cards) {
        if (!card?.el || card.dragging) continue;
        if (Math.hypot(card.vx, card.vy) < STOP_SPEED) {
          card.vx = 0;
          card.vy = 0;
          continue;
        }

        anyMoving = true;
        const rect = card.el.getBoundingClientRect();
        let nextX = card.x.get() + card.vx * dt;
        let nextY = card.y.get() + card.vy * dt;

        const nextLeft = rect.left + card.vx * dt;
        const nextRight = rect.right + card.vx * dt;
        const nextTop = rect.top + card.vy * dt;
        const nextBottom = rect.bottom + card.vy * dt;

        if (nextLeft < bounds.left) {
          nextX += bounds.left - nextLeft;
          card.vx = Math.abs(card.vx) * WALL_RESTITUTION;
        } else if (nextRight > bounds.right) {
          nextX -= nextRight - bounds.right;
          card.vx = -Math.abs(card.vx) * WALL_RESTITUTION;
        }

        if (nextTop < bounds.top) {
          nextY += bounds.top - nextTop;
          card.vy = Math.abs(card.vy) * WALL_RESTITUTION;
        } else if (nextBottom > bounds.bottom) {
          nextY -= nextBottom - bounds.bottom;
          card.vy = -Math.abs(card.vy) * WALL_RESTITUTION;
        }

        card.x.set(nextX);
        card.y.set(nextY);

        const damping = Math.pow(FRICTION_PER_SEC, dt);
        card.vx *= damping;
        card.vy *= damping;
      }

      // Bounce off each other when overlapping heavily
      for (let i = 0; i < cards.length; i++) {
        const aCard = cards[i];
        if (!aCard?.el) continue;
        const a = aCard.el.getBoundingClientRect();
        if (a.width === 0 || a.height === 0) continue;

        for (let j = i + 1; j < cards.length; j++) {
          const bCard = cards[j];
          if (!bCard?.el) continue;
          const b = bCard.el.getBoundingClientRect();
          if (b.width === 0 || b.height === 0) continue;

          const overlapW = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const overlapH = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (overlapW <= 0 || overlapH <= 0) continue;

          const minArea = Math.min(a.width * a.height, b.width * b.height);
          if ((overlapW * overlapH) / minArea < OVERLAP_THRESHOLD) continue;

          const ax = a.left + a.width / 2;
          const ay = a.top + a.height / 2;
          const bx = b.left + b.width / 2;
          const by = b.top + b.height / 2;
          let dx = bx - ax;
          let dy = by - ay;
          const dist = Math.hypot(dx, dy) || 1;
          dx /= dist;
          dy /= dist;

          const push = (Math.min(overlapW, overlapH) + 18) * 0.5;
          if (!aCard.dragging) {
            aCard.x.set(aCard.x.get() - dx * push);
            aCard.y.set(aCard.y.get() - dy * push);
            aCard.vx = -dx * Math.max(240, Math.abs(aCard.vx) * 0.85);
            aCard.vy = -dy * Math.max(240, Math.abs(aCard.vy) * 0.85);
            anyMoving = true;
          }
          if (!bCard.dragging) {
            bCard.x.set(bCard.x.get() + dx * push);
            bCard.y.set(bCard.y.get() + dy * push);
            bCard.vx = dx * Math.max(280, Math.abs(bCard.vx) * 0.85);
            bCard.vy = dy * Math.max(280, Math.abs(bCard.vy) * 0.85);
            anyMoving = true;
          }
        }
      }

      if (anyMoving) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const registerCard = useCallback((idx: number, handle: CardHandle | null) => {
    cardsRef.current[idx] = handle;
  }, []);

  const handleStartDrag = useCallback((idx: number) => {
    const card = cardsRef.current[idx];
    if (card) {
      card.dragging = true;
      card.vx = 0;
      card.vy = 0;
    }
  }, []);

  const handleThrow = useCallback(
    (idx: number, vx: number, vy: number) => {
      const card = cardsRef.current[idx];
      if (!card) return;
      card.dragging = false;
      card.vx = Math.max(-1800, Math.min(1800, vx));
      card.vy = Math.max(-1800, Math.min(1800, vy));
      startPhysicsLoop();
    },
    [startPhysicsLoop]
  );

  if (isMobile) {
    return (
      // absolute so they sit inside the hero section and scroll away normally
      // pointer-events:none means this never blocks touch/scroll
      <div className="absolute inset-0 w-full h-full pointer-events-none z-0">
        {images.map((src, idx) => (
          <StaticImage
            key={src}
            src={src}
            pos={positions[idx]}
            hat={src.includes("03-v3") ? activeHat : null}
          />
        ))}
      </div>
    );
  }

  return (
    <>
      <div ref={constraintsRef} className="fixed inset-0 pointer-events-none z-0" aria-hidden="true" />
      <motion.div
        style={{ opacity }}
        className="fixed inset-0 w-full h-[150vh] pointer-events-none z-0 overflow-visible"
      >
        {images.map((src, idx) => (
          <ParallaxImage
            key={src}
            idx={idx}
            src={src}
            pos={positions[idx]}
            scrollY={scrollY}
            constraintsRef={constraintsRef}
            interactive={interactive}
            registerCard={registerCard}
            onStartDrag={handleStartDrag}
            onThrow={handleThrow}
            hat={src.includes("03-v3") ? activeHat : null}
          />
        ))}
      </motion.div>
    </>
  );
};

export default ScatteredPictures;
