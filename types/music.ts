export type Song = {
  title: string;
  url: string;
  thumbnail: string | null;
};

export type MusicPlaylist = {
  name: string;
  songs: Song[];
};
