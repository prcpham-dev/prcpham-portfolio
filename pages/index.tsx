import type { GetStaticProps, NextPage } from "next";
import Head from "next/head";
import { getLetterboxdData } from "@/lib/letterboxd";
import { getMusicPlaylist } from "@/lib/music";
import type { LetterboxdData } from "@/types/letterboxd";
import type { MusicPlaylist } from "@/types/music";

import Header from "@/components/header/Header";
import Footer from "@/components/footer/Footer";
import Hero from "@/components/hero/Hero";
import GamesShowcase from "@/components/games/GamesShowcase";
import Intro from "@/components/intro/Intro";
import Experience from "@/components/experience/Experience";
import Projects from "@/components/projects/Projects";

type HomeProps = {
  movies: LetterboxdData | null;
  music: MusicPlaylist | null;
};

export const getStaticProps: GetStaticProps<HomeProps> = async () => {
  const [moviesResult, musicResult] = await Promise.allSettled([
    getLetterboxdData(),
    getMusicPlaylist(),
  ]);
  return {
    props: {
      movies: moviesResult.status === "fulfilled" ? moviesResult.value : null,
      music: musicResult.status === "fulfilled" ? musicResult.value : null,
    },
    revalidate: 3600,
  };
};

const SITE_URL = "https://prcpham.com/";
const SITE_TITLE = "Percy Pham";
const SITE_DESCRIPTION =
  "A simple showcase of Phong (Percy) Pham's (prcpham) work, web applications, tools, and games.";

const PERSON_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Percy Pham",
  url: SITE_URL,
  description: SITE_DESCRIPTION,
};

const Home: NextPage<HomeProps> = ({ movies, music }) => {
  return (
    <>
      <Head>
        <title>{SITE_TITLE}</title>
        <meta name="description" content={SITE_DESCRIPTION} />
        <link rel="canonical" href={SITE_URL} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={SITE_URL} />
        <meta property="og:site_name" content={PERSON_JSON_LD.name} />
        <meta property="og:title" content={SITE_TITLE} />
        <meta property="og:description" content={SITE_DESCRIPTION} />
        <meta name="twitter:card" content="summary_large_image" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON_JSON_LD) }}
        />
      </Head>
      <Header />
      <main className="flex flex-col items-center w-full min-h-screen bg-[var(--color-bg)]">
        <Hero />
        <Intro movies={movies} music={music} />
        <Experience />
        <Projects />
        <GamesShowcase />
      </main>
      <Footer />
    </>
  );
};

export default Home;
