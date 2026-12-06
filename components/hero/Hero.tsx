import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import ScatteredPictures from './ScatteredPictures';
import styles from './hero.module.css';

const Hero: React.FC = () => {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <section className={styles.section}>
      <video
        className={styles.bgVideo}
        src="/Items/prometheus.mp4"
        poster="/Items/Prometheus.png"
        autoPlay
        loop
        muted
        playsInline
        disablePictureInPicture
        aria-hidden="true"
      />

      <ScatteredPictures isMobile={!isDesktop} />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className={styles.content}
      >
        <h1 className={styles.title} data-text="PERCY PHAM">
          PERCY PHAM
        </h1>
      </motion.div>
    </section>
  );
};

export default Hero;
