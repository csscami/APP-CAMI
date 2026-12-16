import { MediaType } from '../types/lifeos';

export interface MediaSearchSuggestion {
  id: string;
  type: MediaType;
  title: string;
  creator: string;
  coverUrl: string;
  totalProgress: number;
  unitLabel: string;
  subtitle?: string;
  tvmazeShowId?: number;
}

function extractDirectorFromPTDescription(desc?: string): string {
  if (!desc) return '';
  const match = desc.match(/dirigid[oa]\s+por\s+([^,;()]+)/i);
  if (match && match[1]) return match[1].trim();
  const createdMatch = desc.match(/criad[oa]\s+por\s+([^,;()]+)/i);
  if (createdMatch && createdMatch[1]) return createdMatch[1].trim();
  return '';
}

async function searchBooks(query: string, signal: AbortSignal): Promise<MediaSearchSuggestion[]> {
  const encoded = encodeURIComponent(query);

  const [olResult, itunesResult] = await Promise.allSettled([
    fetch(
      `https://openlibrary.org/search.json?q=${encoded}&limit=6&fields=key,title,author_name,number_of_pages_median,cover_i,first_publish_year`,
      { signal }
    ).then((r) => (r.ok ? r.json() : null)),
    fetch(
      `https://itunes.apple.com/search?term=${encoded}&media=ebook&limit=5&country=BR`,
      { signal }
    ).then((r) => (r.ok ? r.json() : null)),
  ]);

  const suggestions: MediaSearchSuggestion[] = [];
  const seen = new Set<string>();

  // Prioritize iTunes BR results first for Portuguese titles, enriched with Open Library page counts if matched
  const olDocs: Array<{
    key?: string;
    title?: string;
    author_name?: string[];
    number_of_pages_median?: number;
    cover_i?: number;
    first_publish_year?: number;
  }> =
    olResult.status === 'fulfilled' && olResult.value?.docs ? olResult.value.docs : [];

  if (itunesResult.status === 'fulfilled' && Array.isArray(itunesResult.value?.results)) {
    for (const item of itunesResult.value.results) {
      const title = String(item.trackCensoredName || item.trackName || '').trim();
      const creator = String(item.artistName || 'Autor desconhecido').trim();
      if (!title) continue;
      const dedupeKey = `${title.toLowerCase()}::${creator.toLowerCase()}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);

      const olMatch = olDocs.find(
        (d) =>
          d.number_of_pages_median &&
          d.title &&
          (d.title.toLowerCase().includes(title.toLowerCase()) ||
            title.toLowerCase().includes(d.title.toLowerCase()))
      );

      const rawArt = String(item.artworkUrl100 || item.artworkUrl60 || '');
      const coverUrl = rawArt ? rawArt.replace(/100x100bb|60x60bb/g, '300x300bb') : '';

      suggestions.push({
        id: `itb-${item.trackId || Math.random()}`,
        type: 'Livro',
        title,
        creator,
        coverUrl,
        totalProgress: olMatch?.number_of_pages_median || 280,
        unitLabel: 'págs',
        subtitle: olMatch?.number_of_pages_median
          ? `${olMatch.number_of_pages_median} págs`
          : 'Edição BR',
      });
    }
  }

  for (const doc of olDocs) {
    const title = String(doc.title || '').trim();
    const creator = doc.author_name?.[0] ? String(doc.author_name[0]).trim() : 'Autor desconhecido';
    if (!title) continue;
    const dedupeKey = `${title.toLowerCase()}::${creator.toLowerCase()}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const coverUrl = doc.cover_i
      ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
      : '';
    const pages = doc.number_of_pages_median || 260;

    suggestions.push({
      id: `ol-${doc.key || Math.random()}`,
      type: 'Livro',
      title,
      creator,
      coverUrl,
      totalProgress: pages,
      unitLabel: 'págs',
      subtitle: [doc.first_publish_year, doc.number_of_pages_median ? `${pages} págs` : null]
        .filter(Boolean)
        .join(' · '),
    });
  }

  return suggestions.slice(0, 6);
}

async function searchSeries(query: string, signal: AbortSignal): Promise<MediaSearchSuggestion[]> {
  const encoded = encodeURIComponent(query);
  const res = await fetch(`https://api.tvmaze.com/search/shows?q=${encoded}`, { signal });
  if (!res.ok) return [];
  const data = (await res.json()) as Array<{
    show?: {
      id?: number;
      name?: string;
      image?: { medium?: string; original?: string };
      network?: { name?: string };
      webChannel?: { name?: string };
      premiered?: string;
    };
  }>;

  const suggestions: MediaSearchSuggestion[] = [];
  for (const entry of data.slice(0, 6)) {
    const show = entry.show;
    if (!show?.name) continue;
    const network = show.webChannel?.name || show.network?.name || 'Série';
    const year = show.premiered ? show.premiered.slice(0, 4) : '';
    const coverUrl = show.image?.medium || show.image?.original || '';

    suggestions.push({
      id: `tvm-${show.id}`,
      type: 'Série',
      title: show.name,
      creator: network,
      coverUrl,
      totalProgress: 10,
      unitLabel: 'eps',
      subtitle: [network, year].filter(Boolean).join(' · '),
      tvmazeShowId: show.id,
    });
  }
  return suggestions;
}

async function searchMovies(query: string, signal: AbortSignal): Promise<MediaSearchSuggestion[]> {
  const encodedWiki = encodeURIComponent(`${query} filme`);
  const encodedItunes = encodeURIComponent(query);

  const [wikiRes, itunesRes] = await Promise.allSettled([
    fetch(
      `https://pt.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodedWiki}&gsrlimit=6&prop=pageimages|pageterms&piprop=thumbnail&pithumbsize=300&format=json&origin=*`,
      { signal }
    ).then((r) => (r.ok ? r.json() : null)),
    fetch(
      `https://itunes.apple.com/search?term=${encodedItunes}&media=movie&entity=movie&limit=4`,
      { signal }
    ).then((r) => (r.ok ? r.json() : null)),
  ]);

  const suggestions: MediaSearchSuggestion[] = [];
  const seen = new Set<string>();

  if (itunesRes.status === 'fulfilled' && Array.isArray(itunesRes.value?.results)) {
    for (const m of itunesRes.value.results) {
      const title = String(m.trackName || '').trim();
      if (!title) continue;
      const key = title.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);

      const mins = m.trackTimeMillis ? Math.round(m.trackTimeMillis / 60000) : 115;
      const rawArt = String(m.artworkUrl100 || '');
      suggestions.push({
        id: `itm-${m.trackId || Math.random()}`,
        type: 'Filme',
        title,
        creator: String(m.artistName || 'Diretor'),
        coverUrl: rawArt ? rawArt.replace(/100x100bb/g, '300x300bb') : '',
        totalProgress: mins,
        unitLabel: 'min',
        subtitle: `${mins} min`,
      });
    }
  }

  if (wikiRes.status === 'fulfilled' && wikiRes.value?.query?.pages) {
    const pagesObj = wikiRes.value.query.pages as Record<
      string,
      {
        pageid: number;
        index?: number;
        title?: string;
        thumbnail?: { source?: string };
        terms?: { description?: string[] };
      }
    >;
    const pages = Object.values(pagesObj).sort((a, b) => (a.index ?? 99) - (b.index ?? 99));

    for (const p of pages) {
      const rawTitle = String(p.title || '').trim();
      const desc = p.terms?.description?.[0] || '';
      if (!rawTitle) continue;
      // Clean "(filme de 2015)" suffix from Wikipedia titles
      const cleanTitle = rawTitle.replace(/\s*\([^)]*filme[^)]*\)/gi, '').trim();
      const key = cleanTitle.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);

      const director = extractDirectorFromPTDescription(desc) || 'Cinema';
      suggestions.push({
        id: `wp-${p.pageid}`,
        type: 'Filme',
        title: cleanTitle,
        creator: director,
        coverUrl: p.thumbnail?.source || '',
        totalProgress: 120,
        unitLabel: 'min',
        subtitle: desc || 'Filme',
      });
    }
  }

  return suggestions.slice(0, 6);
}

export async function searchMediaTitles(
  query: string,
  type: MediaType,
  signal: AbortSignal
): Promise<MediaSearchSuggestion[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  try {
    if (type === 'Livro') return await searchBooks(trimmed, signal);
    if (type === 'Série') return await searchSeries(trimmed, signal);
    return await searchMovies(trimmed, signal);
  } catch {
    return [];
  }
}

export async function fetchSeriesEpisodeCount(showId: number): Promise<number | null> {
  try {
    const res = await fetch(`https://api.tvmaze.com/shows/${showId}/episodes`);
    if (!res.ok) return null;
    const episodes = (await res.json()) as Array<{ id: number }>;
    return Array.isArray(episodes) && episodes.length > 0 ? episodes.length : null;
  } catch {
    return null;
  }
}
