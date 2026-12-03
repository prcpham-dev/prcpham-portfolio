'use client';

import React from 'react';
import Image from 'next/image';
import { motion, useScroll, useTransform, MotionValue } from 'framer-motion';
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

const BearHat = ({ hat }: { hat: Hat }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    src={hat.src}
    alt={hat.alt}
    className={styles.bearHat}
  />
);

// Desktop: full parallax with shared scrollY (no extra listeners per image)
const ParallaxImage = ({
  src, pos, scrollY, hat
}: {
  src: string;
  pos: typeof positions[number];
  scrollY: MotionValue<number>;
  hat?: Hat | null;
}) => {
  const y = useTransform(scrollY, [0, 3000], [0, pos.speed * 3000]);

  return (
    <motion.div
      style={{
        position: 'absolute',
        top: pos.top,
        left: pos.left,
        right: pos.right,
        width: pos.width,
        height: pos.height,
        y
      }}
      initial={{ opacity: 0, filter: 'blur(10px)' }}
      animate={{ opacity: 1, filter: 'blur(0px)' }}
      whileHover={{ filter: 'contrast(1.2)' }}
      transition={{ duration: 1 }}
      className={`pointer-events-auto cursor-crosshair z-0 ${pos.displayClass}`}
    >
      <div className="relative w-full h-full rounded-sm overflow-hidden border border-[var(--color-brand-accent)]/30">
        <Image src={src} alt="Cyberpunk Aesthetic Scatter" fill className="object-cover" loading="lazy" sizes="25vw" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#ff003c]/10 to-transparent mix-blend-overlay pointer-events-none" />
      </div>
      {hat && <BearHat hat={hat} />}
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
    transition={{ duration: 1.2 }}
    className={`z-0 ${pos.displayClass}`}
  >
    <div className="relative w-full h-full rounded-sm overflow-hidden border border-[var(--color-brand-accent)]/20">
      <Image src={src} alt="Cyberpunk Aesthetic Scatter" fill className="object-cover" loading="lazy" sizes="50vw" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#ff003c]/10 to-transparent mix-blend-overlay pointer-events-none" />
    </div>
    {hat && <BearHat hat={hat} />}
  </motion.div>
);

const ScatteredPictures: React.FC<{ isMobile?: boolean }> = ({ isMobile = false }) => {
  const activeHat = useActiveHat();

  // On desktop: one shared scroll listener drives opacity + parallax
  // On mobile: no scroll hooks at all — images are static
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 400, 800], [1, 1, 0]);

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
    <motion.div
      style={{ opacity }}
      className="fixed inset-0 w-full h-[150vh] pointer-events-none z-0 overflow-visible"
    >
      {images.map((src, idx) => (
        <ParallaxImage
          key={src}
          src={src}
          pos={positions[idx]}
          scrollY={scrollY}
          hat={src.includes("03-v3") ? activeHat : null}
        />
      ))}
    </motion.div>
  );
};

export default ScatteredPictures;
