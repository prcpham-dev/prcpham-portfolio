import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { MusicPlaylist, Song } from "@/types/music";

const YOUTUBE_PLAYLIST_ID = "PLAKDKnrtwGaYapYh5cPpBmlyzZsmaZRoA";
const BROWSE_URL = "https://music.youtube.com/youtubei/v1/browse";
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const CACHE_FILE = path.join(os.tmpdir(), `prcpham-music-${YOUTUBE_PLAYLIST_ID}.json`);
const MAX_PAGES = 20;

let memoryCache: { expiresAt: number; data: MusicPlaylist } | null = null;

type YtmNode = Record<string, unknown>;

function readDiskCache(): { expiresAt: number; data: MusicPlaylist } | null {
  try {
    if (!fs.existsSync(CACHE_FILE)) return null;
    const raw = JSON.parse(fs.readFileSync(CACHE_FILE, "utf8"));
    if (raw && typeof raw.expiresAt === "number" && raw.data?.songs?.length) {
      return raw;
    }
  } catch {
  }
  return null;
}

function writeDiskCache(entry: { expiresAt: number; data: MusicPlaylist }) {
  try {
    fs.writeFileSync(CACHE_FILE, JSON.stringify(entry), "utf8");
  } catch {
  }
}

function extractSongsAndContinuation(data: unknown): {
  songs: Song[];
  continuation: string | null;
} {
  const songs: Song[] = [];
  let continuation: string | null = null;

  const walk = (node: unknown) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (const item of node) walk(item);
      return;
    }

    const obj = node as YtmNode;

    if (obj.musicResponsiveListItemRenderer) {
      const r = obj.musicResponsiveListItemRenderer as YtmNode;
      const playlistItemData = r.playlistItemData as YtmNode | undefined;
      const videoId =
        (playlistItemData?.videoId as string | undefined) ??
        ((
          (
            (
              (r.overlay as YtmNode | undefined)?.musicItemThumbnailOverlayRenderer as YtmNode | undefined
            )?.content as YtmNode | undefined
          )?.musicPlayButtonRenderer as YtmNode | undefined
        )?.playNavigationEndpoint as YtmNode | undefined)?.watchEndpoint
          ? ((
              (
                (
                  (
                    (
                      (r.overlay as YtmNode | undefined)?.musicItemThumbnailOverlayRenderer as YtmNode | undefined
                    )?.content as YtmNode | undefined
                  )?.musicPlayButtonRenderer as YtmNode | undefined
                )?.playNavigationEndpoint as YtmNode | undefined
              )?.watchEndpoint as YtmNode | undefined
            )?.videoId as string | undefined)
          : undefined;

      const flexColumns = (r.flexColumns as YtmNode[] | undefined) ?? [];
      const readRuns = (colIndex: number) =>
        (
          (
            (flexColumns[colIndex]?.musicResponsiveListItemFlexColumnRenderer as YtmNode | undefined)?.text as
              | YtmNode
              | undefined
          )?.runs as { text?: string }[] | undefined
        )
          ?.map((x) => x.text ?? "")
          .join("") ?? "";

      const title = readRuns(0).trim();
      const artist = readRuns(1).trim();

      if (videoId && title) {
        songs.push({
          title: artist ? `${artist} - ${title}` : title,
          url: `https://www.youtube.com/watch?v=${videoId}`,
          thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        });
      }
      return;
    }

    if (!continuation && obj.continuationEndpoint) {
      const token = (
        (obj.continuationEndpoint as YtmNode).continuationCommand as YtmNode | undefined
      )?.token as string | undefined;
      if (token) continuation = token;
    }

    if (!continuation && obj.nextContinuationData) {
      const token = (obj.nextContinuationData as YtmNode).continuation as string | undefined;
      if (token) continuation = token;
    }

    for (const val of Object.values(obj)) {
      walk(val);
    }
  };

  walk(data);
  return { songs, continuation };
}

async function fetchYtmBrowse(body: Record<string, unknown>): Promise<unknown | null> {
  try {
    const res = await fetch(BROWSE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: "https://music.youtube.com",
      },
      body: JSON.stringify({
        context: {
          client: {
            clientName: "WEB_REMIX",
            clientVersion: "1.20240101.01.00",
          },
        },
        ...body,
      }),
    });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

async function fetchAllPlaylistSongs(playlistId: string): Promise<MusicPlaylist | null> {
  const firstPage = await fetchYtmBrowse({ browseId: `VL${playlistId}` });
  if (!firstPage) return null;

  const first = extractSongsAndContinuation(firstPage);
  const allSongs: Song[] = [...first.songs];
  let continuation = first.continuation;
  let pages = 1;

  while (continuation && pages < MAX_PAGES) {
    const nextPage = await fetchYtmBrowse({ continuation });
    if (!nextPage) break;
    const parsed = extractSongsAndContinuation(nextPage);
    allSongs.push(...parsed.songs);
    continuation = parsed.continuation;
    pages += 1;
  }

  if (!allSongs.length) return null;
  return { name: "Favorite Songs", songs: allSongs };
}

export async function getMusicPlaylist(): Promise<MusicPlaylist | null> {
  if (!YOUTUBE_PLAYLIST_ID) return null;

  const now = Date.now();
  if (memoryCache && memoryCache.expiresAt > now) {
    return memoryCache.data;
  }

  const disk = readDiskCache();
  if (disk && disk.expiresAt > now) {
    memoryCache = disk;
    return disk.data;
  }

  const fresh = await fetchAllPlaylistSongs(YOUTUBE_PLAYLIST_ID);
  if (fresh) {
    const entry = { expiresAt: now + CACHE_TTL_MS, data: fresh };
    memoryCache = entry;
    writeDiskCache(entry);
    return fresh;
  }

  // Fallback to stale cache if YouTube is temporarily unreachable
  return memoryCache?.data ?? disk?.data ?? null;
}
