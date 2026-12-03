import type { GetStaticProps, NextPage } from "next";
import { getLetterboxdData } from "@/lib/letterboxd";
import type { LetterboxdData } from "@/types/letterboxd";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import Hero from "../components/hero/Hero";
import GamesShowcase from "../components/games/GamesShowcase";
import Intro from "../components/intro/Intro";
import Experience from "../components/experience/Experience";
import Projects from "../components/projects/Projects";

type HomeProps = { movies: LetterboxdData | null };

export const getStaticProps: GetStaticProps<HomeProps> = async () => {
  let movies: LetterboxdData | null = null;
  try {
    movies = await getLetterboxdData();
  } catch {
    movies = null;
  }
  // Re-fetch from Letterboxd at most once an hour.
  return { props: { movies }, revalidate: 3600 };
};

const Home: NextPage<HomeProps> = ({ movies }) => {
  return (
    <>
      <Header />
      <main className="flex flex-col items-center w-full min-h-screen bg-[var(--color-bg)]">
        <Hero />
        <Intro movies={movies} />
        <Experience />
        <Projects />
        <GamesShowcase />
      </main>
      <Footer />
    </>
  );
};

export default Home;
