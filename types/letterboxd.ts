export type Film = {
  title: string;
  poster: string | null;
  url: string;
};

export type FilmList = {
  name: string;
  films: Film[];
};

export type LetterboxdData = {
  recent: Film[];
  list: FilmList | null;
};

