import React, { useEffect, useState } from "react";
import { Play } from "lucide-react";
import type { MusicPlaylist, Song } from "@/types/music";
import styles from "./music.module.css";

function shuffleSongs(list: Song[]): Song[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const MusicPick: React.FC<{ data: MusicPlaylist | null }> = ({ data }) => {
  const initialSongs = data?.songs ?? [];
  const [songs, setSongs] = useState<Song[]>(initialSongs);

  useEffect(() => {
    if (initialSongs.length > 1) {
      setSongs(shuffleSongs(initialSongs));
    }
  }, [initialSongs]);

  if (!songs.length) return null;

  return (
    <div className={styles.wrapper}>
      <h3 className={styles.heading}>Favorite Songs</h3>

      <div className={styles.list}>
        {songs.map((song, i) => (
          <a
            key={`${song.url}-${i}`}
            href={song.url}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.card}
            title={`Watch "${song.title}" on YouTube`}
          >
            {song.thumbnail && (
              <span className={styles.thumb}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={song.thumbnail} alt={song.title} loading="lazy" />
                <span className={styles.playBadge} aria-hidden="true">
                  <Play size={12} fill="currentColor" />
                </span>
              </span>
            )}
            <span className={styles.meta}>
              <span className={styles.songTitle}>{song.title}</span>
            </span>
          </a>
        ))}
      </div>
    </div>
  );
};

export default MusicPick;
