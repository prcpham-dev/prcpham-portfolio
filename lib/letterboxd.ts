import { ONE_DAY_MS, withCache } from "@/lib/cache";
import type { Film, FilmList, LetterboxdData } from "@/types/letterboxd";

const UA = "Mozilla/5.0 (compatible; PortfolioBot/1.0)";

const decode = (s: string) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&#0?39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

const LETTERBOXD_USERNAME = "prc_mp4";
const LIST_SLUG = "top-movies";
const RECENT_LIMIT = 8;

const tag = (xml: string, name: string) => {
  const m = xml.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`));
  return m ? decode(m[1].trim()) : null;
};

async function get(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  }
}

/** Recent diary entries from the public RSS feed. */
async function fetchRssFilms(username: string): Promise<Film[]> {
  const xml = await get(`https://letterboxd.com/${username}/rss/`);
  if (!xml) return [];
  const items = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];
  const films: Film[] = [];
  for (const item of items) {
    const title = tag(item, "letterboxd:filmTitle");
    if (!title) continue; // skip lists etc.
    const link = tag(item, "link") ?? "";
    const slug = link.match(/\/film\/([^/]+)\//)?.[1] ?? "";
    films.push({
      title,
      poster: item.match(/<img src="([^"]+)"/)?.[1] ?? null,
      url: slug ? `https://letterboxd.com/${username}/film/${slug}/reviews/` : link,
    });
  }
  return films;
}

/** Title and poster for a single film via its page's JSON-LD. */
async function fetchFilm(slug: string, username: string): Promise<Film | null> {
  const html = await get(`https://letterboxd.com/film/${slug}/`);
  if (!html) return null;
  const json = html.match(/<script type="application\/ld\+json">\s*(?:\/\*.*?\*\/)?([\s\S]*?)(?:\/\*.*?\*\/)?\s*<\/script>/);
  let title = slug;
  let poster: string | null = null;
  if (json) {
    try {
      const data = JSON.parse(json[1]);
      title = data.name ?? title;
      poster = data.image ?? null;
    } catch {
    }
  }
  return {
    title: decode(title),
    poster,
    url: `https://letterboxd.com/${username}/film/${slug}/reviews/`,
  };
}

/** Films from one of your Letterboxd lists (public list pages aren't blocked). */
async function fetchList(username: string, listSlug: string): Promise<FilmList | null> {
  const url = `https://letterboxd.com/${username}/list/${listSlug}/`;
  const html = await get(url);
  if (!html) return null;
  const name =
    decode(html.match(/<meta property="og:title" content="([^"]+)"/)?.[1] ?? listSlug).replace(/\s*[‎•|].*$/, "");
  const slugs = [...new Set([...html.matchAll(/data-item-slug="([^"]+)"/g)].map((m) => m[1]))];
  const films = (await Promise.all(slugs.map((s) => fetchFilm(s, username)))).filter((f): f is Film => !!f);
  return { name, films };
}

export async function getLetterboxdData(): Promise<LetterboxdData> {
  const username = LETTERBOXD_USERNAME;

  const [rss, list] = await Promise.all([
    fetchRssFilms(username),
    LIST_SLUG
      ? withCache(`letterboxd-${username}-${LIST_SLUG}`, ONE_DAY_MS, () => fetchList(username, LIST_SLUG))
      : Promise.resolve(null),
  ]);

  return {
    recent: rss.slice(0, RECENT_LIMIT),
    list,
  };
}
