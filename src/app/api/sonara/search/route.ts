import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export interface YouTubeSearchResult {
  videoId: string;
  title: string;
  artist: string;
  album: string;
  thumbnail: string;
  durationSec: number;
}

interface CacheEntry {
  expiresAt: number;
  results: YouTubeSearchResult[];
}

const CACHE_TTL_MS = 15 * 60 * 1000;
const searchCache = new Map<string, CacheEntry>();

const BLOCKED_PATTERNS = [
  "kumpulan lagu",
  "lagu santai viral",
  "full album",
  "nonstop",
  "kompilasi",
  "koleksi lagu",
  "1 jam",
  "2 jam",
  "3 jam",
  "podcast",
  "audiobook",
  "asmr",
  "karaoke version",
  "instrumental only",
];

function parseDurationSec(text: string): number {
  const match = /\b(?:(\d{1,2}):)?(\d{1,2}):(\d{2})\b/.exec(text);
  if (!match) return 0;
  const parts = match[0]
    .split(":")
    .map((segment) => Number.parseInt(segment, 10))
    .filter((num) => Number.isFinite(num));

  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  return 0;
}

function isCompilationOrSpam(title: string, durationSec: number): boolean {
  if (durationSec > 720 || (durationSec >= 1 && durationSec < 40)) {
    return true;
  }
  const lower = title.toLowerCase();
  return BLOCKED_PATTERNS.some((pattern) => lower.includes(pattern));
}

function upgradeThumbnailUrl(rawUrl: string, videoId: string): string {
  if (!rawUrl) {
    return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  }
  if (rawUrl.includes("googleusercontent.com") || rawUrl.includes("ggpht.com")) {
    return rawUrl.replace(/=w\d+-h\d+[^&?]*/i, "=w300-h300-l90-rj");
  }
  return rawUrl;
}

type JsonRecord = Record<string, unknown>;

function asRecord(value: unknown): JsonRecord | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as JsonRecord)
    : null;
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function readString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function joinRunsText(runsValue: unknown): string {
  return asArray(runsValue)
    .map((run) => readString(asRecord(run)?.text))
    .join("");
}

async function searchYouTubeMusicInnerTube(
  query: string
): Promise<YouTubeSearchResult[]> {
  const payload = {
    context: {
      client: {
        clientName: "WEB_REMIX",
        clientVersion: "1.20231120.01.00",
        hl: "id",
        gl: "ID",
      },
    },
    query,
    params: "EgWKAQIIAWoKEAkQBRAKEAMQBw%3D%3D",
  };

  const response = await fetch("https://music.youtube.com/youtubei/v1/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      Referer: "https://music.youtube.com/",
      "Accept-Language": "id-ID,id;q=0.9,en-US;q=0.8",
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(6500),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`InnerTube HTTP ${response.status}`);
  }

  const root = asRecord(await response.json());
  const tabs = asArray(
    asRecord(
      asRecord(root?.contents)?.tabbedSearchResultsRenderer
    )?.tabs
  );
  const firstTab = asRecord(tabs[0]);
  const sections = asArray(
    asRecord(
      asRecord(
        asRecord(firstTab?.tabRenderer)?.content
      )?.sectionListRenderer
    )?.contents
  );

  const results: YouTubeSearchResult[] = [];
  const seen = new Set<string>();

  for (const secElem of sections) {
    const secObj = asRecord(secElem);
    if (!secObj) continue;

    const card = asRecord(secObj.musicCardShelfRenderer);
    if (card) {
      const titleRuns = asArray(asRecord(card.title)?.runs);
      const title = joinRunsText(titleRuns).trim();
      const subtitle = joinRunsText(asRecord(card.subtitle)?.runs);

      let videoId = "";
      for (const r of titleRuns) {
        const we = asRecord(
          asRecord(asRecord(r)?.navigationEndpoint)?.watchEndpoint
        );
        const candidate = readString(we?.videoId);
        if (candidate) {
          videoId = candidate;
          break;
        }
      }

      const thumbs = asArray(
        asRecord(
          asRecord(asRecord(card.thumbnail)?.musicThumbnailRenderer)?.thumbnail
        )?.thumbnails
      );
      const rawThumb = readString(asRecord(thumbs[thumbs.length - 1])?.url);
      const durationSec = parseDurationSec(subtitle);

      if (title && videoId && !isCompilationOrSpam(title, durationSec)) {
        const parts = subtitle
          .split("•")
          .map((p) => p.trim())
          .filter(Boolean);
        const first = parts[0] ?? "";
        const isTypePrefix = /^(lagu|video|song|artis)$/i.test(first);
        const artist =
          (isTypePrefix ? parts[1] : first) || "YouTube Music";

        seen.add(videoId);
        results.push({
          videoId,
          title,
          artist,
          album: "Single",
          thumbnail: upgradeThumbnailUrl(rawThumb, videoId),
          durationSec: durationSec >= 40 ? durationSec : 210,
        });
      }
    }

    const isrContents = asArray(
      asRecord(secObj.itemSectionRenderer)?.contents
    );
    const msrContents = asArray(
      asRecord(secObj.musicShelfRenderer)?.contents
    );

    for (const itemElem of [...isrContents, ...msrContents]) {
      const item = asRecord(asRecord(itemElem)?.musicResponsiveListItemRenderer);
      if (!item) continue;

      let videoId = readString(
        asRecord(item.playlistItemData)?.videoId
      );
      if (!videoId) {
        videoId = readString(
          asRecord(
            asRecord(
              asRecord(
                asRecord(
                  asRecord(item.overlay)?.musicItemThumbnailOverlayRenderer
                )?.content
              )?.musicPlayButtonRenderer
            )?.playNavigationEndpoint
          )?.watchEndpoint
            ? asRecord(
                asRecord(
                  asRecord(
                    asRecord(
                      asRecord(
                        asRecord(item.overlay)
                          ?.musicItemThumbnailOverlayRenderer
                      )?.content
                    )?.musicPlayButtonRenderer
                  )?.playNavigationEndpoint
                )?.watchEndpoint
              )?.videoId
            : ""
        );
      }

      const flexCols = asArray(item.flexColumns);
      if (flexCols.length === 0) continue;

      const titleRuns = asArray(
        asRecord(
          asRecord(asRecord(flexCols[0])?.musicResponsiveListItemFlexColumnRenderer)
            ?.text
        )?.runs
      );
      const title = joinRunsText(titleRuns).trim();

      if (!videoId) {
        for (const r of titleRuns) {
          const id = readString(
            asRecord(asRecord(asRecord(r)?.navigationEndpoint)?.watchEndpoint)
              ?.videoId
          );
          if (id) {
            videoId = id;
            break;
          }
        }
      }

      if (!title || !videoId || seen.has(videoId)) continue;

      let artist = "";
      let album = "Single";

      if (flexCols.length > 1) {
        const subRuns = asArray(
          asRecord(
            asRecord(
              asRecord(flexCols[1])?.musicResponsiveListItemFlexColumnRenderer
            )?.text
          )?.runs
        );

        for (const r of subRuns) {
          const rObj = asRecord(r);
          const pageType = readString(
            asRecord(
              asRecord(
                asRecord(
                  asRecord(rObj?.navigationEndpoint)?.browseEndpoint
                )?.browseEndpointContextSupportedConfigs
              )?.browseEndpointContextMusicConfig
            )?.pageType
          );
          const text = readString(rObj?.text).trim();
          if (!text || text === "•") continue;
          if (pageType === "MUSIC_PAGE_TYPE_ARTIST" && !artist) {
            artist = text;
          } else if (
            pageType === "MUSIC_PAGE_TYPE_ALBUM" &&
            album === "Single"
          ) {
            album = text;
          }
        }

        if (!artist) {
          const parts = joinRunsText(subRuns)
            .split("•")
            .map((p) => p.trim())
            .filter(Boolean);
          if (parts.length > 0) {
            const first = parts[0];
            artist = /^(lagu|video|song)$/i.test(first)
              ? parts[1] ?? first
              : first;
            if (
              album === "Single" &&
              parts[1] &&
              parts[1].toLowerCase() !== artist.toLowerCase() &&
              !parts[1].includes(":")
            ) {
              album = parts[1];
            }
          }
        }
      }

      let durationSec = 0;
      for (const fc of asArray(item.fixedColumns)) {
        const fcRuns = asArray(
          asRecord(
            asRecord(asRecord(fc)?.musicResponsiveListItemFixedColumnRenderer)
              ?.text
          )?.runs
        );
        const parsed = parseDurationSec(joinRunsText(fcRuns));
        if (parsed > 0) {
          durationSec = parsed;
          break;
        }
      }

      if (durationSec === 0 && flexCols.length > 1) {
        for (let i = 1; i < flexCols.length; i += 1) {
          const colRuns = asArray(
            asRecord(
              asRecord(
                asRecord(flexCols[i])?.musicResponsiveListItemFlexColumnRenderer
              )?.text
            )?.runs
          );
          const parsed = parseDurationSec(joinRunsText(colRuns));
          if (parsed > 0) {
            durationSec = parsed;
            break;
          }
        }
      }

      if (isCompilationOrSpam(title, durationSec)) continue;

      const thumbs = asArray(
        asRecord(
          asRecord(asRecord(item.thumbnail)?.musicThumbnailRenderer)?.thumbnail
        )?.thumbnails
      );
      const rawThumb = readString(asRecord(thumbs[thumbs.length - 1])?.url);

      seen.add(videoId);
      results.push({
        videoId,
        title,
        artist: artist || "YouTube Music",
        album,
        thumbnail: upgradeThumbnailUrl(rawThumb, videoId),
        durationSec: durationSec >= 40 ? durationSec : 210,
      });

      if (results.length >= 15) break;
    }

    if (results.length >= 15) break;
  }

  return results;
}

async function searchYouTubeWebFallback(
  query: string
): Promise<YouTubeSearchResult[]> {
  const response = await fetch(
    `https://www.youtube.com/results?search_query=${encodeURIComponent(
      `${query} official audio`
    )}&hl=id&gl=ID`,
    {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept-Language": "id-ID,id;q=0.9,en-US;q=0.8",
      },
      signal: AbortSignal.timeout(6500),
      cache: "no-store",
    }
  );

  if (!response.ok) {
    return [];
  }

  const html = await response.text();
  const marker = "var ytInitialData = ";
  const startIdx = html.indexOf(marker);
  if (startIdx < 0) return [];

  const jsonStart = startIdx + marker.length;
  const endIdx = html.indexOf(";</script>", jsonStart);
  if (endIdx < 0) return [];

  const data = asRecord(JSON.parse(html.slice(jsonStart, endIdx)));
  const contents = asArray(
    asRecord(
      asRecord(
        asRecord(asRecord(data?.contents)?.twoColumnSearchResultsRenderer)
          ?.primaryContents
      )?.sectionListRenderer
    )?.contents
  );

  const results: YouTubeSearchResult[] = [];
  const seen = new Set<string>();

  for (const section of contents) {
    const items = asArray(
      asRecord(asRecord(section)?.itemSectionRenderer)?.contents
    );
    for (const entry of items) {
      const vr = asRecord(asRecord(entry)?.videoRenderer);
      if (!vr) continue;
      const videoId = readString(vr.videoId);
      if (!videoId || seen.has(videoId)) continue;

      const title =
        joinRunsText(asRecord(vr.title)?.runs).trim() ||
        readString(asRecord(vr.title)?.simpleText).trim();
      const artist =
        joinRunsText(asRecord(vr.ownerText)?.runs).trim() ||
        "YouTube Music";
      const durationText =
        readString(asRecord(vr.lengthText)?.simpleText) ||
        joinRunsText(asRecord(vr.lengthText)?.runs);
      const durationSec = parseDurationSec(durationText);

      if (!title || isCompilationOrSpam(title, durationSec)) continue;

      seen.add(videoId);
      results.push({
        videoId,
        title,
        artist: artist.replace(/\s*-\s*Topic$/i, "").trim(),
        album: "YouTube Music",
        thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        durationSec: durationSec >= 40 ? durationSec : 210,
      });

      if (results.length >= 15) return results;
    }
  }

  return results;
}

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (!query) {
    return NextResponse.json({ results: [] });
  }

  const cacheKey = query.toLowerCase();
  const cached = searchCache.get(cacheKey);
  const now = Date.now();
  if (cached && cached.expiresAt > now) {
    return NextResponse.json(
      { results: cached.results, cached: true },
      { headers: { "Cache-Control": "public, max-age=300" } }
    );
  }

  let results: YouTubeSearchResult[] = [];
  try {
    results = await searchYouTubeMusicInnerTube(query);
  } catch {
    results = [];
  }

  if (results.length === 0) {
    try {
      results = await searchYouTubeWebFallback(query);
    } catch {
      results = [];
    }
  }

  if (results.length > 0) {
    if (searchCache.size >= 100) {
      const oldestKey = searchCache.keys().next().value;
      if (oldestKey) searchCache.delete(oldestKey);
    }
    searchCache.set(cacheKey, {
      expiresAt: now + CACHE_TTL_MS,
      results,
    });
  }

  return NextResponse.json(
    { results, cached: false },
    { headers: { "Cache-Control": "public, max-age=180" } }
  );
}
