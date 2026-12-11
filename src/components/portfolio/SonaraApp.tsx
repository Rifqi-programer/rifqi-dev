"use client";

import Image from "next/image";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Loader2, Plus, Share2, X } from "lucide-react";
import {
  formatSonaraTime,
  favoriteTrackIds,
  sonaraTracks,
  topTracks,
  type SonaraTrack,
} from "@/data/sonara";
import { EDITORIAL_EASE, SPRING_SHEET, SPRING_SNAPPY } from "@/lib/motion";
import {
  SonaraArrowBackIcon,
  SonaraArrowDownIcon,
  SonaraArrowUpIcon,
  SonaraBlurIcon,
  SonaraBroomIcon,
  SonaraChevronDownIcon,
  SonaraChevronRightIcon,
  SonaraDeviceMusicIcon,
  SonaraEqualizerGlyph,
  SonaraFlameIcon,
  SonaraFullscreenIcon,
  SonaraHeartIcon,
  SonaraHomeIcon,
  SonaraInfoIcon,
  SonaraLibraryIcon,
  SonaraLyricsIcon,
  SonaraMusicNoteIcon,
  SonaraNextIcon,
  SonaraPauseIcon,
  SonaraPlaylistAddIcon,
  SonaraPlayIcon,
  SonaraPrevIcon,
  SonaraProfileIcon,
  SonaraQueueIcon,
  SonaraRepeatIcon,
  SonaraSearchIcon,
  SonaraShuffleIcon,
  SonaraSleepIcon,
  SonaraSpeedIcon,
  SonaraStorageIcon,
  SonaraTrendingIcon,
  SonaraTuneIcon,
  SonaraVolumeIcon,
} from "./SonaraIcons";

const LIQUID_GLASS_CARD =
  "border border-white/[0.09] border-t-white/[0.32] border-l-white/[0.22] bg-gradient-to-br from-white/[0.13] via-white/[0.06] to-white/[0.02] shadow-[inset_0_1px_1px_rgba(255,255,255,0.24),inset_0_-1px_0_rgba(0,0,0,0.4)]";
const LIQUID_GLASS_PILL =
  "border border-white/[0.12] border-t-white/[0.36] bg-[#12141D]/76 backdrop-blur-2xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.3)]";

export type SonaraTab = "beranda" | "cari" | "pustaka" | "kamu";
export type SonaraView = "tabs" | "now-playing" | "lyrics";
export type SonaraEqMode = "Flat" | "Bass Boost" | "Vocal";

interface SonaraAppProps {
  tracks?: SonaraTrack[];
  trackIndex: number;
  isPlaying: boolean;
  progress: number;
  hasStarted: boolean;
  tab: SonaraTab;
  view: SonaraView;
  eqMode?: SonaraEqMode;
  onTabChange: (tab: SonaraTab) => void;
  onTogglePlay: () => void;
  onSelectTrack: (index: number) => void;
  onSelectOnlineTrack?: (track: SonaraTrack) => void;
  onNext: () => void;
  onPrev: () => void;
  onOpenNowPlaying: () => void;
  onBackToTabs: () => void;
  onToggleLyrics: () => void;
  onSeek: (progress: number) => void;
  volume?: number;
  onVolumeChange?: (volume: number) => void;
}

const TAB_ITEMS = [
  { id: "beranda" as const, label: "Beranda", icon: SonaraHomeIcon },
  { id: "cari" as const, label: "Cari", icon: SonaraSearchIcon },
  { id: "pustaka" as const, label: "Pustaka", icon: SonaraLibraryIcon },
  { id: "kamu" as const, label: "Kamu", icon: SonaraProfileIcon },
];

const LIBRARY_FILTERS = ["Semua", "Playlist", "Disukai", "Perangkat"] as const;
type LibraryFilter = (typeof LIBRARY_FILTERS)[number];

const GLASS_QUALITIES = ["Tinggi", "Seimbang", "Hemat Daya"] as const;

function currentLyricIndex(lyrics: { at: number }[], elapsed: number) {
  let active = 0;
  lyrics.forEach((line, index) => {
    if (line.at <= elapsed) active = index;
  });
  return active;
}

export const Equalizer = memo(function Equalizer({
  active,
  className = "",
}: {
  active: boolean;
  className?: string;
}) {
  const shouldReduce = useReducedMotion();

  return (
    <span aria-hidden className={`flex h-3 items-end gap-[2px] ${className}`}>
      {[0, 1, 2, 3].map((bar) => (
        <span
          key={bar}
          style={{
            animationDelay: `${bar * 0.12}s`,
            animationDuration: `${0.72 + bar * 0.11}s`,
          }}
          className={`h-3 w-[2px] origin-bottom rounded-full bg-current ${
            active && !shouldReduce
              ? "animate-eq"
              : "scale-y-[0.28] opacity-60"
          }`}
        />
      ))}
    </span>
  );
});

function Cover({
  src,
  alt,
  sizes = "120px",
  className = "",
}: {
  src: string;
  alt: string;
  sizes?: string;
  className?: string;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      className={`object-cover ${className}`}
    />
  );
}

const TrackRow = memo(function TrackRow({
  track,
  rankNumber,
  active,
  favorite,
  onSelect,
}: {
  track: SonaraTrack;
  rankNumber?: number;
  active: boolean;
  favorite: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="flex min-h-[48px] w-full items-center gap-2.5 rounded-[10px] px-1 py-1.5 text-left transition-colors hover:bg-white/[0.04] active:bg-white/[0.08]"
    >
      {rankNumber !== undefined && (
        <span className="w-5 shrink-0 text-center text-[11px] font-bold tabular-nums text-white/80">
          {rankNumber}
        </span>
      )}
      <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-[8px] bg-[#26262E]">
        <Cover src={track.cover} alt={track.title} sizes="40px" />
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={`block truncate text-[11px] font-semibold leading-tight ${
            active ? "text-[#1ED760]" : "text-white"
          }`}
        >
          {track.title}
        </span>
        <span className="mt-0.5 block truncate text-[8.5px] text-[#71717A]">
          {track.artist}
        </span>
      </span>
      {favorite && (
        <SonaraHeartIcon filled className="h-3.5 w-3.5 shrink-0 text-[#1DB954]" />
      )}
      <span className="shrink-0 font-mono text-[8px] tabular-nums text-white/40">
        {formatSonaraTime(track.duration)}
      </span>
    </button>
  );
});

function HomeTab({
  onSelectTrack,
  onNotify,
}: {
  onSelectTrack: (index: number) => void;
  onNotify: (message: string) => void;
}) {
  const shouldReduce = useReducedMotion();
  const quickPicks = sonaraTracks.slice(0, 6);
  const carousel = topTracks.slice(0, 5);
  const streakCount = 0;

  return (
    <div>
      <p className="text-[9.5px] font-semibold text-[#71717A]">Beranda</p>
      <h2 className="mt-0.5 font-display text-[20px] font-bold leading-tight tracking-tight text-white">
        Halo, Rifqi
      </h2>

      <div className="mt-3 grid grid-cols-2 gap-1.5">
        {quickPicks.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectTrack(index)}
            className={`flex h-[54px] min-h-[44px] items-center overflow-hidden rounded-[14px] ${LIQUID_GLASS_CARD} text-left transition-colors active:bg-white/[0.12]`}
          >
            <span className="relative h-[54px] w-[54px] shrink-0 overflow-hidden bg-[#26262E]">
              <Cover src={item.cover} alt={item.title} sizes="54px" />
            </span>
            <span className="line-clamp-2 px-2.5 text-[9px] font-semibold leading-[1.25] text-white">
              {item.title}
            </span>
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() =>
          onNotify(
            streakCount > 0
              ? `${streakCount} hari berturut-turut`
              : "Mulai hari ini · Ketuk untuk statistik"
          )
        }
        className={`mt-3 flex w-full items-center gap-3 rounded-[18px] ${LIQUID_GLASS_CARD} p-3 text-left transition-colors active:bg-white/[0.12]`}
      >
        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center">
          {streakCount > 0 && (
            <motion.span
              animate={
                shouldReduce
                  ? undefined
                  : { scale: [1, 1.13, 1], opacity: [0.75, 1, 0.75] }
              }
              transition={{
                duration: 1.6,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute inset-0 rounded-full bg-[radial-gradient(circle,#FF8A00_0%,#E52E71_62%,transparent_72%)] opacity-80"
            />
          )}
          <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-[#1F1B18] text-white/40">
            <SonaraFlameIcon className="h-4 w-4" />
          </span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-bold leading-tight text-white">
            {streakCount} hari berturut-turut
          </span>
          <span className="mt-0.5 block text-[8.5px] text-[#71717A]">
            Mulai hari ini · Ketuk untuk statistik
          </span>
        </span>
        <ArrowRight className="h-3.5 w-3.5 text-white/45" />
      </button>

      <div className="mt-4 flex items-end justify-between">
        <h3 className="font-display text-[17px] font-bold tracking-tight text-white">
          Lanjutkan
        </h3>
        <span className="font-mono text-[7px] uppercase tracking-widest text-[#71717A]">
          {carousel.length} lagu
        </span>
      </div>

      <div className="-mr-4 mt-2.5 flex snap-x gap-2.5 overflow-x-auto pb-2 pr-4 no-scrollbar">
        {carousel.map((item) => {
          const index = sonaraTracks.findIndex((entry) => entry.id === item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTrack(index)}
              className={`w-[108px] shrink-0 snap-start rounded-[18px] ${LIQUID_GLASS_CARD} p-1.5 text-left transition-colors active:bg-white/[0.12]`}
            >
              <span className="relative block aspect-square w-full overflow-hidden rounded-[13px] bg-[#26262E]">
                <Cover src={item.cover} alt={item.title} sizes="96px" />
              </span>
              <span className="mt-1.5 block truncate text-[9.5px] font-semibold text-white">
                {item.title}
              </span>
              <span className="mt-0.5 block truncate text-[7.5px] text-[#71717A]">
                {item.artist} · {formatSonaraTime(item.duration)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface YouTubeSearchApiItem {
  videoId?: string;
  title?: string;
  artist?: string;
  album?: string;
  thumbnail?: string;
  durationSec?: number;
}

const youtubeSearchCache = new Map<string, SonaraTrack[]>();

function filterLocalTracks(normalized: string) {
  return sonaraTracks
    .map((track, index) => ({ track, index }))
    .filter(
      ({ track }) =>
        track.title.toLowerCase().includes(normalized) ||
        track.artist.toLowerCase().includes(normalized) ||
        track.album.toLowerCase().includes(normalized)
    );
}

function SearchTab({
  activeTrackId,
  favorites,
  onSelectTrack,
  onSelectOnlineTrack,
  onBack,
}: {
  activeTrackId: string;
  favorites: Set<string>;
  onSelectTrack: (index: number) => void;
  onSelectOnlineTrack: (track: SonaraTrack) => void;
  onBack: () => void;
}) {
  const [query, setQuery] = useState("");
  const [source, setSource] = useState<"online" | "trending" | "local">(
    "online"
  );
  const [remoteResults, setRemoteResults] = useState<SonaraTrack[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [offlineFallback, setOfflineFallback] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const filters = [
    { id: "online" as const, label: "Jelajah Online", icon: SonaraMusicNoteIcon },
    { id: "trending" as const, label: "Sedang Tren", icon: SonaraTrendingIcon },
    { id: "local" as const, label: "File Perangkat", icon: SonaraStorageIcon },
  ];

  const trimmed = query.trim();
  const normalized = trimmed.toLowerCase();

  const localResults = useMemo(() => {
    if (!normalized) return [];
    return filterLocalTracks(normalized);
  }, [normalized]);

  useEffect(() => {
    abortRef.current?.abort();

    if (!normalized || source === "local") {
      setIsSearching(false);
      setOfflineFallback(false);
      setRemoteResults([]);
      return;
    }

    const cached = youtubeSearchCache.get(normalized);
    if (cached) {
      setRemoteResults(cached);
      setIsSearching(false);
      setOfflineFallback(false);
      return;
    }

    setIsSearching(true);
    setOfflineFallback(false);

    const controller = new AbortController();
    abortRef.current = controller;

    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/sonara/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const payload = (await response.json()) as {
          results?: YouTubeSearchApiItem[];
        };
        if (controller.signal.aborted) return;

        const apiResults = (payload.results ?? [])
          .filter(
            (item): item is Required<
              Pick<YouTubeSearchApiItem, "videoId" | "title" | "artist">
            > &
              YouTubeSearchApiItem =>
              Boolean(item.videoId && item.title && item.artist)
          )
          .map((item) => ({
            id: `yt_${item.videoId}`,
            youtubeVideoId: item.videoId,
            title: item.title,
            artist: item.artist,
            album: item.album || "YouTube Music",
            duration:
              item.durationSec && item.durationSec > 0 ? item.durationSec : 210,
            cover:
              item.thumbnail ||
              `https://i.ytimg.com/vi/${item.videoId}/hqdefault.jpg`,
            lyrics: [],
            isFavorite: false,
            isLocal: false,
            playCount: 0,
            sourceType: "YOUTUBE" as const,
          }));

        if (apiResults.length > 0) {
          if (youtubeSearchCache.size >= 30) {
            const oldestKey = youtubeSearchCache.keys().next().value;
            if (oldestKey) youtubeSearchCache.delete(oldestKey);
          }
          youtubeSearchCache.set(normalized, apiResults);
          setRemoteResults(apiResults);
          setOfflineFallback(false);
        } else {
          setRemoteResults(
            filterLocalTracks(normalized).map((entry) => entry.track)
          );
          setOfflineFallback(false);
        }
        setIsSearching(false);
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setRemoteResults(
          filterLocalTracks(normalized).map((entry) => entry.track)
        );
        setOfflineFallback(true);
        setIsSearching(false);
      }
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [normalized, source, trimmed]);

  const displayedSearchTracks =
    source === "local"
      ? localResults.map((entry) => entry.track)
      : remoteResults;

  const showResults =
    trimmed.length > 0 || source === "local" || source === "trending";

  return (
    <div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali ke Beranda"
          className="flex h-11 w-10 shrink-0 items-center justify-center rounded-full text-white transition-colors active:bg-white/10"
        >
          <SonaraArrowBackIcon className="h-4 w-4" />
        </button>

        <label
          className={`flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full ${LIQUID_GLASS_PILL} px-3`}
        >
          <SonaraSearchIcon className="h-4 w-4 shrink-0 text-white/65" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari lagu, album, artis..."
            aria-label="Cari di Sonara"
            className="min-w-0 flex-1 bg-transparent text-[10.5px] text-white outline-none placeholder:text-[#71717A]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Hapus pencarian"
              className="flex h-11 w-9 shrink-0 items-center justify-center text-[#71717A] hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </label>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-1.5">
        {filters.map((item) => {
          const Icon = item.icon;
          const selected = source === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSource(item.id)}
              aria-pressed={selected}
              className={`flex min-h-[44px] items-center justify-center gap-1 rounded-[19px] border px-1.5 text-[8px] leading-tight transition-colors ${
                selected
                  ? "border-white/35 bg-white/[0.24] font-bold text-white"
                  : "border-white/10 border-t-white/20 bg-white/[0.07] font-medium text-white/70"
              }`}
            >
              <Icon className="h-3 w-3 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {showResults ? (
        trimmed ? (
          <div className="mt-3">
            {isSearching ? (
              <div>
                <div className="mb-2 flex items-center gap-1.5 text-[8.5px] font-medium text-[#A1A1AA]">
                  <Loader2 className="h-3 w-3 animate-spin text-[#1ED760] motion-reduce:animate-none" />
                  <span>Mencari lagu secara online...</span>
                </div>
                <div className="space-y-1.5">
                  {[0, 1, 2, 3, 4].map((slot) => (
                    <div
                      key={slot}
                      className="flex h-12 animate-pulse items-center gap-2.5 rounded-[10px] bg-white/[0.04] px-1.5 motion-reduce:animate-none"
                    >
                      <span className="h-10 w-10 shrink-0 rounded-[8px] bg-white/10" />
                      <span className="flex-1 space-y-1.5">
                        <span className="block h-2.5 w-3/5 rounded bg-white/10" />
                        <span className="block h-2 w-2/5 rounded bg-white/[0.07]" />
                      </span>
                      <span className="h-2 w-7 rounded bg-white/[0.07]" />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <p className="mb-1 text-[8px] font-medium text-[#71717A]">
                  {displayedSearchTracks.length} hasil ditemukan
                  {offlineFallback ? " • Mode offline (katalog lokal)" : ""}
                </p>
                {displayedSearchTracks.length > 0 ? (
                  <div className="space-y-0.5">
                    {displayedSearchTracks.map((track) => (
                      <TrackRow
                        key={track.id}
                        track={track}
                        active={track.id === activeTrackId}
                        favorite={favorites.has(track.id)}
                        onSelect={() => onSelectOnlineTrack(track)}
                      />
                    ))}
                  </div>
                ) : (
                  <div
                    className={`mt-4 rounded-[18px] ${LIQUID_GLASS_CARD} p-5 text-center`}
                  >
                    <p className="text-[11px] font-semibold text-white">
                      Tidak ada hasil ditemukan
                    </p>
                    <p className="mt-1 text-[8.5px] leading-relaxed text-[#71717A]">
                      Coba gunakan kata kunci artis atau judul yang berbeda.
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        ) : source === "local" ? (
          <div
            className={`mt-4 rounded-[18px] ${LIQUID_GLASS_CARD} p-5 text-center`}
          >
            <SonaraDeviceMusicIcon className="mx-auto h-5 w-5 text-white/40" />
            <p className="mt-2 text-[10.5px] font-semibold text-white">
              Tidak ada file audio di memori perangkat
            </p>
            <p className="mt-1 text-[8.5px] leading-relaxed text-[#71717A]">
              Impor lagu FLAC atau MP3 dari penyimpanan untuk melihatnya di sini.
            </p>
          </div>
        ) : (
          <div className="mt-3">
            <p className="mb-1 text-[8.5px] font-semibold text-[#71717A]">
              Sedang tren
            </p>
            <div className="space-y-0.5">
              {topTracks.map((track, rankIdx) => {
                const index = sonaraTracks.findIndex(
                  (entry) => entry.id === track.id
                );
                return (
                  <TrackRow
                    key={track.id}
                    track={track}
                    rankNumber={rankIdx + 1}
                    active={track.id === activeTrackId}
                    favorite={favorites.has(track.id)}
                    onSelect={() => onSelectTrack(index)}
                  />
                );
              })}
            </div>
          </div>
        )
      ) : (
        <div className="mt-4">
          <h3 className="font-display text-[16px] font-bold tracking-tight text-white">
            Terakhir diputar
          </h3>
          <div className="-mr-4 mt-2.5 flex snap-x gap-2.5 overflow-x-auto pb-2 pr-4 no-scrollbar">
            {sonaraTracks.slice(0, 5).map((track, index) => (
              <button
                key={track.id}
                type="button"
                onClick={() => onSelectTrack(index)}
                className={`w-[104px] shrink-0 snap-start rounded-[16px] ${LIQUID_GLASS_CARD} p-1.5 text-left transition-colors active:bg-white/[0.12]`}
              >
                <span className="relative block aspect-square w-full overflow-hidden rounded-[12px] bg-[#26262E]">
                  <Cover src={track.cover} alt={track.title} sizes="96px" />
                </span>
                <span className="mt-1.5 block truncate text-[9.5px] font-semibold text-white">
                  {track.title}
                </span>
                <span className="mt-0.5 block truncate text-[7.5px] text-[#71717A]">
                  {track.artist}
                </span>
              </button>
            ))}
          </div>

          <h3 className="mt-3 font-display text-[16px] font-bold tracking-tight text-white">
            Paling sering diputar
          </h3>
          <div className="mt-1.5 space-y-0.5">
            {topTracks.slice(0, 6).map((track, rankIdx) => {
              const index = sonaraTracks.findIndex(
                (entry) => entry.id === track.id
              );
              return (
                <TrackRow
                  key={track.id}
                  track={track}
                  rankNumber={rankIdx + 1}
                  active={track.id === activeTrackId}
                  favorite={favorites.has(track.id)}
                  onSelect={() => onSelectTrack(index)}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function LibraryTab({
  trackIndex,
  favorites,
  onSelectTrack,
  onNotify,
}: {
  trackIndex: number;
  favorites: Set<string>;
  onSelectTrack: (index: number) => void;
  onNotify: (message: string) => void;
}) {
  const [filter, setFilter] = useState<LibraryFilter>("Semua");
  const [sortAsc, setSortAsc] = useState(false);
  const [searchActive, setSearchActive] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const displayedTracks = useMemo(() => {
    const base = sonaraTracks.map((track, index) => ({ track, index }));
    const filteredByCat =
      filter === "Disukai"
        ? base.filter(({ track }) => favorites.has(track.id))
        : base;
    const normalized = searchQuery.trim().toLowerCase();
    const filteredByQuery = normalized
      ? filteredByCat.filter(
          ({ track }) =>
            track.title.toLowerCase().includes(normalized) ||
            track.artist.toLowerCase().includes(normalized)
        )
      : filteredByCat;

    if (!sortAsc) return filteredByQuery;
    return [...filteredByQuery].sort((a, b) =>
      a.track.title.localeCompare(b.track.title)
    );
  }, [favorites, filter, searchQuery, sortAsc]);

  const showCollections = filter === "Semua" || filter === "Playlist";
  const showTracks =
    filter === "Semua" || filter === "Playlist" || filter === "Disukai";

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-[20px] font-bold tracking-tight text-white">
          Pustaka
        </h2>
        <button
          type="button"
          onClick={() => onNotify("Playlist baru dibuat")}
          className={`flex h-11 items-center gap-1.5 rounded-[16px] ${LIQUID_GLASS_CARD} px-3 text-[9.5px] font-semibold text-white active:bg-white/[0.12]`}
        >
          <Plus className="h-3.5 w-3.5" />
          Playlist
        </button>
      </div>

      <div className="-mr-4 mt-3 flex gap-1.5 overflow-x-auto pb-1 pr-4 no-scrollbar">
        {LIBRARY_FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFilter(item)}
            className={`min-h-[44px] shrink-0 rounded-[20px] border px-3.5 text-[9.5px] transition-colors ${
              filter === item
                ? "border-white/35 bg-white/20 font-bold text-white"
                : "border-white/[0.08] bg-white/[0.06] font-medium text-white/65"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {searchActive && (
        <label
          className={`mt-2.5 flex h-11 items-center gap-2 rounded-[16px] ${LIQUID_GLASS_CARD} px-3`}
        >
          <SonaraSearchIcon className="h-3.5 w-3.5 shrink-0 text-white/50" />
          <input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Cari di Pustaka kamu..."
            aria-label="Cari di Pustaka"
            className="min-w-0 flex-1 bg-transparent text-[10px] text-white outline-none placeholder:text-white/40"
          />
          <button
            type="button"
            onClick={() => {
              if (searchQuery) setSearchQuery("");
              else setSearchActive(false);
            }}
            aria-label="Tutup pencarian pustaka"
            className="flex h-11 w-9 items-center justify-center text-white/60"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </label>
      )}

      <div className="mt-2.5 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setSortAsc((prev) => !prev)}
          className="inline-flex min-h-[44px] items-center gap-1 rounded-[16px] border border-white/10 bg-white/[0.07] px-3 text-[9px] font-medium text-white"
        >
          <span>{sortAsc ? "Urutkan: A-Z" : "Urutkan: Terbaru"}</span>
          {sortAsc ? <SonaraArrowUpIcon /> : <SonaraArrowDownIcon />}
        </button>

        <span className="ml-auto text-[8.5px] text-[#71717A]">
          {displayedTracks.length} lagu
        </span>

        <button
          type="button"
          onClick={() => setSearchActive((prev) => !prev)}
          aria-label="Cari di Pustaka"
          className={`flex h-11 w-11 items-center justify-center rounded-full border ${
            searchActive
              ? "border-white/30 bg-white/20"
              : "border-white/10 bg-white/[0.08]"
          } text-white`}
        >
          <SonaraSearchIcon className="h-3.5 w-3.5" />
        </button>
      </div>

      {showCollections && (
        <div className="mt-2 space-y-1">
          <button
            type="button"
            onClick={() => setFilter("Disukai")}
            className="flex min-h-[52px] w-full items-center gap-2.5 rounded-[12px] px-1 text-left active:bg-white/[0.05]"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#4C1D95] to-[#6366F1]">
              <SonaraHeartIcon filled className="h-5 w-5 text-white" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] font-semibold text-white">
                Lagu Disukai
              </span>
              <span className="mt-0.5 block text-[8.5px] text-[#71717A]">
                Koleksi otomatis • {favorites.size} lagu
              </span>
            </span>
            <SonaraChevronRightIcon className="h-4 w-4 text-white/35" />
          </button>

          <button
            type="button"
            onClick={() => onNotify("Teratas saya 50 dibuka")}
            className="flex min-h-[52px] w-full items-center gap-2.5 rounded-[12px] px-1 text-left active:bg-white/[0.05]"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#065F46] to-[#0D9488]">
              <SonaraEqualizerGlyph className="h-5 w-5 text-white" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] font-semibold text-white">
                Teratas saya 50
              </span>
              <span className="mt-0.5 block text-[8.5px] text-[#71717A]">
                Lagu paling sering diputar • {topTracks.length} lagu
              </span>
            </span>
            <SonaraChevronRightIcon className="h-4 w-4 text-white/35" />
          </button>

          <button
            type="button"
            onClick={() => setFilter("Perangkat")}
            className="flex min-h-[52px] w-full items-center gap-2.5 rounded-[12px] px-1 text-left active:bg-white/[0.05]"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#38BDF8] to-[#0C4A6E]">
              <SonaraDeviceMusicIcon className="h-5 w-5 text-white" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] font-semibold text-white">
                File Perangkat
              </span>
              <span className="mt-0.5 block text-[8.5px] text-[#71717A]">
                Musik offline dari memori HP • 0 lagu
              </span>
            </span>
            <SonaraChevronRightIcon className="h-4 w-4 text-white/35" />
          </button>
        </div>
      )}

      {filter === "Perangkat" && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onNotify("Pemindaian perangkat selesai")}
            className={`flex min-h-[44px] items-center justify-center gap-1 rounded-[14px] ${LIQUID_GLASS_CARD} px-2 text-[9px] font-bold text-white active:bg-white/[0.12]`}
          >
            <Plus className="h-3.5 w-3.5 text-[#38BDF8]" />
            Impor dari HP
          </button>
          <button
            type="button"
            onClick={() => onNotify("Memindai memori perangkat...")}
            className={`flex min-h-[44px] items-center justify-center rounded-[14px] ${LIQUID_GLASS_CARD} px-2 text-[9px] font-medium text-white/85 active:bg-white/[0.12]`}
          >
            Pindai Ulang
          </button>
        </div>
      )}

      {showTracks && (
        <>
          <p className="mb-1 mt-3.5 text-[8.5px] font-semibold text-[#71717A]">
            {filter === "Disukai" ? "Lagu yang disukai" : "Daftar lagu"}
          </p>
          <div className="space-y-0.5">
            {displayedTracks.map(({ track, index }) => (
              <TrackRow
                key={track.id}
                track={track}
                active={trackIndex === index}
                favorite={favorites.has(track.id)}
                onSelect={() => onSelectTrack(index)}
              />
            ))}
          </div>
          {displayedTracks.length === 0 && (
            <p className="mt-6 text-center text-[9px] text-[#71717A]">
              Tidak ada lagu yang cocok.
            </p>
          )}
        </>
      )}
    </div>
  );
}

function ProfileTab({
  favorites,
  onOpenAbout,
  onNotify,
}: {
  favorites: Set<string>;
  onOpenAbout: () => void;
  onNotify: (message: string) => void;
}) {
  const [qualityIdx, setQualityIdx] = useState(0);
  const [highRefresh, setHighRefresh] = useState(true);
  const quality = GLASS_QUALITIES[qualityIdx];

  return (
    <div>
      <h2 className="font-display text-[20px] font-bold tracking-tight text-white">
        Kamu
      </h2>

      <div
        className={`mt-3 flex items-center gap-3 rounded-[18px] ${LIQUID_GLASS_CARD} p-3`}
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/35 bg-gradient-to-br from-[#1DB954] to-[#059669] font-display text-[18px] font-bold text-black">
          R
        </span>
        <div className="min-w-0">
          <p className="truncate text-[12px] font-bold text-white">
            Rifqi Aditya Febrian
          </p>
          <p className="mt-0.5 truncate text-[8.5px] text-[#71717A]">
            Paket Premium Bebas Iklan
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onNotify("Statistik mendengarkan dibuka")}
        className={`mt-2.5 w-full rounded-[18px] ${LIQUID_GLASS_CARD} p-2.5 text-left transition-colors active:bg-white/[0.09]`}
      >
        <div className="grid grid-cols-3 divide-x divide-white/[0.08]">
          {[
            { value: `${sonaraTracks.length}`, label: "Total Lagu" },
            { value: `${favorites.size}`, label: "Disukai" },
            { value: "1", label: "Playlist" },
          ].map((stat) => (
            <div key={stat.label} className="px-1.5 py-1 text-center">
              <p className="font-display text-[14px] font-extrabold text-white">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[7.5px] font-medium text-[#71717A]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-2 flex items-center justify-center gap-1 border-t border-white/[0.08] pt-2 text-[8.5px] font-semibold text-[#1DB954]">
          <span>Buka Dashboard Statistik Lengkap</span>
          <SonaraChevronRightIcon className="h-3 w-3" />
        </div>
      </button>

      <button
        type="button"
        onClick={() => onNotify("Recap Kamu 2026 siap diputar")}
        className={`mt-2 flex min-h-[52px] w-full items-center gap-2.5 rounded-[18px] ${LIQUID_GLASS_CARD} p-2.5 text-left transition-colors active:bg-white/[0.09]`}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] border border-white/10 bg-[#181B29] text-[#1DB954]">
          <SonaraEqualizerGlyph className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <span className="text-[11px] font-bold text-white">
              Recap Kamu 2026
            </span>
            <span className="rounded-[5px] bg-[#EC4899]/25 px-1.5 py-0.5 font-mono text-[7px] font-bold text-[#F472B6]">
              2026
            </span>
          </span>
          <span className="mt-0.5 block text-[8px] text-[#71717A]">
            Buka ringkasan lagu &amp; artis teratas
          </span>
        </span>
        <SonaraChevronRightIcon className="h-3.5 w-3.5 text-white/40" />
      </button>

      <h3 className="mt-4 text-[12px] font-bold text-white">Pengaturan</h3>

      <div className="mt-1.5 space-y-0.5">
        <button
          type="button"
          onClick={() => {
            const next = (qualityIdx + 1) % GLASS_QUALITIES.length;
            setQualityIdx(next);
            onNotify(`Kualitas Liquid Glass: ${GLASS_QUALITIES[next]}`);
          }}
          className="flex min-h-[44px] w-full items-center gap-2.5 rounded-[12px] px-1 py-1.5 text-left active:bg-white/[0.05]"
        >
          <SonaraBlurIcon className="h-4 w-4 shrink-0 text-white" />
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] font-semibold text-white">
              Kualitas Efek Liquid Glass
            </span>
            <span className="block truncate text-[8px] text-[#71717A]">
              {quality}
            </span>
          </span>
          <SonaraChevronRightIcon className="h-3.5 w-3.5 text-[#71717A]" />
        </button>

        <button
          type="button"
          onClick={() => {
            const next = !highRefresh;
            setHighRefresh(next);
            onNotify(
              next ? "Refresh Rate 120Hz aktif" : "Refresh Rate standar 60Hz"
            );
          }}
          aria-pressed={highRefresh}
          className="flex min-h-[44px] w-full items-center gap-2.5 rounded-[12px] px-1 py-1.5 text-left active:bg-white/[0.05]"
        >
          <SonaraSpeedIcon className="h-4 w-4 shrink-0 text-white" />
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] font-semibold text-white">
              Refresh Rate Layar Tinggi
            </span>
            <span className="block truncate text-[8px] text-[#71717A]">
              {highRefresh ? "Aktif • Hingga 120Hz" : "Nonaktif (Standar 60Hz)"}
            </span>
          </span>
          <span
            className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
              highRefresh ? "bg-[#1DB954]" : "bg-white/20"
            }`}
          >
            <span
              className={`inline-block h-3 w-3 rounded-full bg-white transition-transform ${
                highRefresh ? "translate-x-3.5" : "translate-x-0.5"
              }`}
            />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNotify("Cache lirik berhasil dibersihkan")}
          className="flex min-h-[44px] w-full items-center gap-2.5 rounded-[12px] px-1 py-1.5 text-left active:bg-white/[0.05]"
        >
          <SonaraBroomIcon className="h-4 w-4 shrink-0 text-white" />
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] font-semibold text-white">
              Bersihkan Cache Lirik
            </span>
            <span className="block truncate text-[8px] text-[#71717A]">
              Hapus database lirik tersimpan
            </span>
          </span>
          <SonaraChevronRightIcon className="h-3.5 w-3.5 text-[#71717A]" />
        </button>

        <button
          type="button"
          onClick={() => onNotify("Cache media & gambar dibersihkan")}
          className="flex min-h-[44px] w-full items-center gap-2.5 rounded-[12px] px-1 py-1.5 text-left active:bg-white/[0.05]"
        >
          <SonaraStorageIcon className="h-4 w-4 shrink-0 text-white" />
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] font-semibold text-white">
              Kelola Cache Media &amp; Gambar
            </span>
            <span className="block truncate text-[8px] text-[#71717A]">
              Ukuran cache saat ini: 12 MB
            </span>
          </span>
          <SonaraChevronRightIcon className="h-3.5 w-3.5 text-[#71717A]" />
        </button>

        <button
          type="button"
          onClick={onOpenAbout}
          className="flex min-h-[44px] w-full items-center gap-2.5 rounded-[12px] px-1 py-1.5 text-left transition-colors hover:bg-white/[0.04] active:bg-white/[0.07]"
        >
          <SonaraInfoIcon className="h-4 w-4 shrink-0 text-white" />
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] font-semibold text-white">
              Tentang Aplikasi
            </span>
            <span className="block truncate text-[8px] text-[#71717A]">
              Versi 2.5.5 • Pengembang &amp; info
            </span>
          </span>
          <SonaraChevronRightIcon className="h-3.5 w-3.5 text-[#71717A]" />
        </button>
      </div>
    </div>
  );
}

function AboutView({
  onBack,
  onNotify,
}: {
  onBack: () => void;
  onNotify: (message: string) => void;
}) {
  const techStack = ["Kotlin", "Jetpack Compose", "Material 3", "Media3"];
  const features = [
    "Pemutar audio lokal FLAC, MP3 & streaming",
    "Tema OLED gelap dengan efek Liquid Glass",
    "Lirik tersinkron otomatis dari LRCLIB",
    "Statistik mendengarkan & Recap 2026",
  ];

  return (
    <div className="relative h-full overflow-y-auto bg-[#08090F] px-4 pb-12 pt-[66px] no-scrollbar">
      <div
        aria-hidden
        className="pointer-events-none -left-16 -top-10 absolute h-60 w-60 rounded-full opacity-35"
        style={{
          background: "radial-gradient(circle, #6366F1 0%, transparent 70%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-14 top-1/3 h-52 w-52 rounded-full opacity-20"
        style={{
          background: "radial-gradient(circle, #94A3B8 0%, transparent 70%)",
        }}
      />

      <div className="relative">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Kembali ke Kamu"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.08] text-white active:scale-95"
          >
            <SonaraArrowBackIcon className="h-4 w-4" />
          </button>
          <h2 className="font-display text-[17px] font-bold tracking-tight text-white">
            Tentang Aplikasi
          </h2>
        </div>

        <div
          className={`mt-4 flex items-center gap-3 rounded-[18px] ${LIQUID_GLASS_CARD} p-3.5`}
        >
          <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-[14px] border border-white/20 bg-[#F6EFE6]">
            <Image
              src="/apps/sonara-logo.png"
              alt="Logo Sonara"
              fill
              sizes="48px"
              className="object-cover"
            />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-[15px] font-extrabold text-white">
                Sonara
              </span>
              <span className="rounded-full border border-[#CD8E88]/40 bg-[#CD8E88]/15 px-1.5 py-0.5 text-[7px] font-bold text-[#F6EFE6]">
                v2.5.5
              </span>
            </div>
            <p className="mt-1 text-[8.5px] leading-snug text-white/70">
              Pemutar musik Android native dengan desain Liquid Glass dan tema OLED.
            </p>
          </div>
        </div>

        <div
          className={`mt-2.5 flex items-center justify-between gap-3 rounded-[18px] ${LIQUID_GLASS_CARD} p-3.5`}
        >
          <div className="min-w-0">
            <p className="text-[7.5px] font-semibold uppercase tracking-[0.16em] text-[#CD8E88]">
              Pengembang • RIFQI.DEV
            </p>
            <p className="mt-0.5 truncate font-display text-[14px] font-bold text-white">
              Rifqi Aditya Febrian
            </p>
            <p className="mt-0.5 truncate text-[8.5px] text-[#A1A1AA]">
              RPL • SMKN 17 Jakarta
            </p>
          </div>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/30 bg-gradient-to-br from-[#1DB954] to-[#059669] font-display text-[16px] font-bold text-black">
            R
          </span>
        </div>

        <div className={`mt-2.5 rounded-[18px] ${LIQUID_GLASS_CARD} p-3.5`}>
          <p className="text-[9px] font-bold text-white">Teknologi Utama</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {techStack.map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-white/15 bg-white/[0.08] px-2.5 py-1 text-[8px] font-semibold text-white/90"
              >
                {tech}
              </span>
            ))}
          </div>

          <p className="mt-3 border-t border-white/10 pt-2.5 text-[9px] font-bold text-white">
            Fitur Unggulan
          </p>
          <ul className="mt-1.5 space-y-1">
            {features.map((item) => (
              <li
                key={item}
                className="flex items-start gap-1.5 text-[8.5px] leading-snug text-white/75"
              >
                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-[#1DB954]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={() => onNotify("Terima kasih atas dukunganmu untuk Sonara")}
          className="mt-3 flex min-h-[46px] w-full items-center gap-2.5 rounded-full bg-white px-4 py-2 text-left text-black transition-transform active:scale-95"
        >
          <SonaraHeartIcon filled className="h-4 w-4 shrink-0 text-black" />
          <span className="min-w-0 flex-1">
            <span className="block text-[10.5px] font-bold leading-tight">
              Traktir kopi
            </span>
            <span className="block text-[8px] text-black/65">
              Dukung pengembang Sonara • RIFQI.DEV
            </span>
          </span>
        </button>

        <p className="mt-4 text-center text-[8px] text-white/40">
          Sonara • Versi 2.5.5 • universal
        </p>
      </div>
    </div>
  );
}

function MiniPlayer({
  track,
  isPlaying,
  favorite,
  onTogglePlay,
  onFavorite,
  onNext,
  onOpen,
}: {
  track: SonaraTrack;
  isPlaying: boolean;
  favorite: boolean;
  onTogglePlay: () => void;
  onFavorite: () => void;
  onNext: () => void;
  onOpen: () => void;
}) {

  return (
    <div
      className={`mb-1.5 flex h-[52px] items-center rounded-[24px] ${LIQUID_GLASS_PILL} px-1.5`}
    >
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Buka pemutar ${track.title}`}
        className="flex min-w-0 flex-1 self-stretch items-center gap-2 text-left"
      >
        <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-[9px] bg-[#26262E]">
          <Cover src={track.cover} alt={track.title} sizes="36px" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[10px] font-semibold leading-tight text-white">
            {track.title}
          </span>
          <span className="mt-0.5 block truncate text-[8px] text-[#A1A1AA]">
            {track.artist}
          </span>
        </span>
      </button>

      <button
        type="button"
        onClick={onFavorite}
        aria-label={favorite ? "Hapus dari favorit" : "Tambahkan ke favorit"}
        className="flex h-11 w-11 shrink-0 items-center justify-center text-white"
      >
        <SonaraHeartIcon
          filled={favorite}
          className={`h-4 w-4 ${
            favorite ? "text-[#1DB954]" : "text-white/85"
          }`}
        />
      </button>

      <button
        type="button"
        onClick={onTogglePlay}
        aria-label={isPlaying ? "Jeda" : "Putar"}
        className="flex h-11 w-11 shrink-0 items-center justify-center"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black">
          {isPlaying ? (
            <SonaraPauseIcon className="h-4 w-4" />
          ) : (
            <SonaraPlayIcon className="ml-0.5 h-4 w-4" />
          )}
        </span>
      </button>

      <button
        type="button"
        onClick={onNext}
        aria-label="Lagu berikutnya"
        className="flex h-11 w-11 shrink-0 items-center justify-center text-white"
      >
        <SonaraNextIcon className="h-4 w-4" />
      </button>
    </div>
  );
}

function BottomNav({
  tab,
  onChange,
}: {
  tab: SonaraTab;
  onChange: (tab: SonaraTab) => void;
}) {
  const shouldReduce = useReducedMotion();

  return (
    <nav
      className={`flex h-12 items-center justify-around rounded-[24px] ${LIQUID_GLASS_PILL} px-1`}
    >
      {TAB_ITEMS.map((item) => {
        const Icon = item.icon;
        const selected = tab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            aria-label={item.label}
            aria-current={selected ? "page" : undefined}
            className={`flex h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-full transition-colors ${
              selected ? "text-white" : "text-white/55"
            }`}
          >
            <span className="relative flex h-6 min-w-8 items-center justify-center rounded-full px-2">
              {selected && (
                <motion.span
                  layoutId="sonaraActiveTabGlass"
                  transition={shouldReduce ? { duration: 0 } : SPRING_SNAPPY}
                  className="absolute inset-0 rounded-full border border-white/25 bg-white/[0.18] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
                />
              )}
              <Icon className="relative h-3.5 w-3.5" />
            </span>
            <span
              className={`text-[7px] leading-none ${
                selected ? "font-bold" : "font-medium"
              }`}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

function ProgressSlider({
  value,
  onChange,
  color = "#FFFFFF",
  ariaLabel,
}: {
  value: number;
  onChange: (value: number) => void;
  color?: string;
  ariaLabel: string;
}) {
  return (
    <div className="relative flex h-11 w-full items-center">
      <div className="pointer-events-none relative h-1 w-full overflow-hidden rounded-full bg-white/[0.22]">
        <div
          className="h-full rounded-full"
          style={{ width: `${value}%`, backgroundColor: color }}
        />
      </div>
      <input
        type="range"
        min={0}
        max={100}
        step={0.1}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label={ariaLabel}
        className="absolute inset-0 h-11 w-full cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:h-2.5 [&::-moz-range-thumb]:w-2.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
      />
    </div>
  );
}

function NowPlayingView({
  tracks,
  trackIndex,
  isPlaying,
  progress,
  volume,
  eqMode = "Flat",
  favorite,
  onTogglePlay,
  onFavorite,
  onNext,
  onPrev,
  onBack,
  onOpenLyrics,
  onSeek,
  onVolumeChange,
  onNotify,
  onSelectTrack,
}: {
  tracks: SonaraTrack[];
  trackIndex: number;
  isPlaying: boolean;
  progress: number;
  volume: number;
  eqMode?: SonaraEqMode;
  favorite: boolean;
  onTogglePlay: () => void;
  onFavorite: () => void;
  onNext: () => void;
  onPrev: () => void;
  onBack: () => void;
  onOpenLyrics: () => void;
  onSeek: (progress: number) => void;
  onVolumeChange: (volume: number) => void;
  onNotify: (message: string) => void;
  onSelectTrack: (index: number) => void;
}) {
  const shouldReduce = useReducedMotion();
  const track = tracks[trackIndex] ?? sonaraTracks[0];
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [sleepTimerActive, setSleepTimerActive] = useState(false);
  const [queueOpen, setQueueOpen] = useState(false);
  const elapsed = (progress / 100) * track.duration;
  const remaining = Math.max(0, track.duration - elapsed);

  return (
    <div className="relative h-full overflow-hidden bg-[#0A0A0C]">
      <div className="absolute inset-0">
        <AnimatePresence initial={false}>
          <motion.div
            key={track.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="absolute inset-0"
          >
            <Image
              src={track.cover}
              alt=""
              fill
              sizes="300px"
              className="scale-125 object-cover opacity-55 blur-2xl"
            />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-[#0A0A0C]/75 to-[#0A0A0C]" />
      </div>

      <div className="relative flex h-full flex-col overflow-y-auto px-4 pb-12 pt-[66px] no-scrollbar">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onBack}
            aria-label="Kembali ke Beranda Sonara"
            className="flex h-11 w-11 items-center justify-center text-white"
          >
            <SonaraChevronDownIcon className="h-6 w-6" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-[8px] font-medium text-white/65">
              Sedang diputar
            </p>
            <p className="mt-0.5 truncate text-[11px] font-bold text-white">
              {track.title}
            </p>
          </div>
          {eqMode !== "Flat" && (
            <span className="shrink-0 rounded-full border border-[#CD8E88]/35 bg-[#CD8E88]/15 px-2 py-0.5 text-[7.5px] font-semibold text-[#F6EFE6]">
              EQ: {eqMode}
            </span>
          )}
        </div>

        <div className="relative mt-1 aspect-square w-full overflow-hidden rounded-[20px] border border-white/[0.18] bg-[#16161A]">
          <AnimatePresence initial={false}>
            <motion.div
              key={track.id}
              initial={{ opacity: 0, scale: shouldReduce ? 1 : 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
              className="absolute inset-0"
            >
              <Image
                src={track.cover}
                alt={`Cover ${track.title}`}
                fill
                sizes="260px"
                className="object-cover"
              />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-3 flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-[16px] font-bold leading-tight tracking-tight text-white">
              {track.title}
            </p>
            <p className="mt-0.5 truncate text-[9.5px] text-[#A1A1AA]">
              {track.artist} · {track.album}
            </p>
          </div>
          <button
            type="button"
            onClick={onFavorite}
            aria-label={favorite ? "Hapus dari favorit" : "Tambahkan ke favorit"}
            className={`flex h-11 w-11 items-center justify-center rounded-full ${LIQUID_GLASS_CARD}`}
          >
            <SonaraHeartIcon
              filled={favorite}
              className={`h-4 w-4 ${
                favorite ? "text-[#1ED760]" : "text-white"
              }`}
            />
          </button>
          <button
            type="button"
            onClick={() => onNotify("Ditambahkan ke playlist")}
            aria-label="Tambahkan ke playlist"
            className={`flex h-11 w-11 items-center justify-center rounded-full ${LIQUID_GLASS_CARD}`}
          >
            <SonaraPlaylistAddIcon className="h-4 w-4 text-white" />
          </button>
        </div>

        <div className="mt-1">
          <ProgressSlider
            value={progress}
            onChange={onSeek}
            ariaLabel="Posisi lagu"
          />
          <div className="-mt-2 flex justify-between font-mono text-[7px] tabular-nums text-[#71717A]">
            <span>{formatSonaraTime(elapsed)}</span>
            <span>-{formatSonaraTime(remaining)}</span>
          </div>
        </div>

        <div className="mt-1 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setShuffle((value) => !value);
              onNotify(shuffle ? "Acak dimatikan" : "Acak diaktifkan");
            }}
            aria-label="Acak"
            className={`flex h-11 w-11 items-center justify-center ${
              shuffle ? "text-[#1ED760]" : "text-white"
            }`}
          >
            <SonaraShuffleIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onPrev}
            aria-label="Lagu sebelumnya"
            className="flex h-11 w-11 items-center justify-center text-white"
          >
            <SonaraPrevIcon className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? "Jeda" : "Putar"}
            className="flex h-[46px] w-[46px] items-center justify-center rounded-full bg-white text-black active:scale-95"
          >
            {isPlaying ? (
              <SonaraPauseIcon className="h-5 w-5" />
            ) : (
              <SonaraPlayIcon className="ml-0.5 h-5 w-5" />
            )}
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label="Lagu berikutnya"
            className="flex h-11 w-11 items-center justify-center text-white"
          >
            <SonaraNextIcon className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setRepeat((value) => !value);
              onNotify(repeat ? "Ulangi dimatikan" : "Ulangi diaktifkan");
            }}
            aria-label="Ulangi"
            className={`flex h-11 w-11 items-center justify-center ${
              repeat ? "text-[#1ED760]" : "text-white"
            }`}
          >
            <SonaraRepeatIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-0.5 flex items-center gap-2 px-1">
          <SonaraVolumeIcon className="h-3.5 w-3.5 shrink-0 text-white/50" />
          <ProgressSlider
            value={volume}
            onChange={onVolumeChange}
            ariaLabel="Volume"
          />
          <span className="w-6 text-right font-mono text-[7px] tabular-nums text-white/40">
            {volume}%
          </span>
        </div>

        <div
          className={`mt-1 flex items-center justify-around rounded-[24px] ${LIQUID_GLASS_PILL} py-0.5`}
        >
          <button
            type="button"
            onClick={onOpenLyrics}
            aria-label="Lirik"
            className="flex h-11 w-11 items-center justify-center rounded-[16px] text-white/75 transition-colors hover:text-white"
          >
            <SonaraLyricsIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setQueueOpen(true)}
            aria-label="Antrean"
            className="flex h-11 w-11 items-center justify-center rounded-[16px] text-white/80 transition-colors hover:text-white"
          >
            <SonaraQueueIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onNotify("Tautan lagu disalin")}
            aria-label="Bagikan"
            className="flex h-11 w-11 items-center justify-center rounded-[16px] text-white/80 transition-colors hover:text-white"
          >
            <Share2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              const next = !sleepTimerActive;
              setSleepTimerActive(next);
              onNotify(
                next ? "Timer tidur diatur 15 menit" : "Timer tidur dimatikan"
              );
            }}
            aria-label="Timer tidur"
            aria-pressed={sleepTimerActive}
            className={`flex h-11 w-11 items-center justify-center rounded-[16px] transition-colors ${
              sleepTimerActive
                ? "border border-white/30 bg-white/[0.24] text-white"
                : "text-white/75 hover:text-white"
            }`}
          >
            <SonaraSleepIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {queueOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 flex flex-col justify-end"
          >
            <button
              type="button"
              aria-label="Tutup antrean"
              onClick={() => setQueueOpen(false)}
              className="absolute inset-0 bg-black/60"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              className="relative rounded-t-[24px] border-t border-white/[0.15] bg-[#16161A] p-3 pb-11"
            >
              <div className="flex items-center justify-between px-1">
                <p className="text-[11px] font-bold text-white">
                  Antrean · {tracks.length} lagu
                </p>
                <button
                  type="button"
                  onClick={() => setQueueOpen(false)}
                  aria-label="Tutup"
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.08] text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-1 max-h-[290px] space-y-0.5 overflow-y-auto no-scrollbar">
                {tracks.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectTrack(index);
                      setQueueOpen(false);
                    }}
                    className="flex min-h-[44px] w-full items-center gap-2 rounded-[9px] px-1 text-left active:bg-white/[0.06]"
                  >
                    <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-[6px] bg-[#26262E]">
                      <Cover src={item.cover} alt={item.title} sizes="32px" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block truncate text-[10px] font-semibold ${
                          index === trackIndex ? "text-[#1ED760]" : "text-white"
                        }`}
                      >
                        {item.title}
                      </span>
                      <span className="block truncate text-[8px] text-[#71717A]">
                        {item.artist}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function LyricsView({
  track,
  isPlaying,
  progress,
  onTogglePlay,
  onNext,
  onPrev,
  onBack,
  onOpenNowPlaying,
  onSeek,
  onNotify,
}: {
  track: SonaraTrack;
  isPlaying: boolean;
  progress: number;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onBack: () => void;
  onOpenNowPlaying: () => void;
  onSeek: (progress: number) => void;
  onNotify: (message: string) => void;
}) {
  const shouldReduce = useReducedMotion();
  const elapsed = (progress / 100) * track.duration;
  const activeIndex = currentLyricIndex(track.lyrics, elapsed);

  return (
    <div className="relative h-full overflow-hidden bg-[#0A0A0C]">
      <Image
        src={track.cover}
        alt=""
        fill
        sizes="300px"
        className="scale-110 object-cover opacity-35 blur-2xl"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-[#0A0A0C]/80 to-[#0A0A0C]" />

      <div className="relative flex h-full flex-col px-4 pb-12 pt-[66px]">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onBack}
            aria-label="Kembali ke pemutar"
            className="flex h-11 w-11 items-center justify-center text-white"
          >
            <SonaraChevronDownIcon className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={() => onNotify("Sumber lirik: LRCLIB")}
            className="min-w-0 flex-1 text-left"
          >
            <span className="flex items-center gap-1">
              <span className="truncate text-[11px] font-bold text-white">
                Lirik dari LRCLIB
              </span>
              <SonaraChevronDownIcon className="h-3.5 w-3.5 shrink-0 text-white/60" />
            </span>
            <span className="mt-0.5 block truncate text-[8px] text-white/50">
              {track.artist} · {track.title}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onNotify("Sumber lirik: LRCLIB")}
            aria-label="Sumber lirik"
            className={`flex h-11 w-11 items-center justify-center rounded-full ${LIQUID_GLASS_CARD} text-white`}
          >
            <SonaraTuneIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-1 flex-col justify-center gap-2.5 py-3">
          {track.lyrics.length > 0 ? (
            track.lyrics.map((line, index) => {
              const active = index === activeIndex;
              return (
                <button
                  key={`${track.id}-${line.at}`}
                  type="button"
                  onClick={() =>
                    onSeek(Math.min(100, (line.at / track.duration) * 100))
                  }
                  className={`flex min-h-[44px] w-full items-center text-left font-display leading-[1.3] transition-all ${
                    active
                      ? "text-[17px] font-extrabold text-white"
                      : "text-[13.5px] font-bold text-white/30"
                  }`}
                  style={
                    active && !shouldReduce
                      ? { textShadow: "0 0 18px rgba(255,255,255,0.22)" }
                      : undefined
                  }
                >
                  {line.text}
                </button>
              );
            })
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <SonaraLyricsIcon className="h-6 w-6 text-white/30" />
              <p className="mt-3 text-[12px] font-bold text-white">
                Lirik belum tersedia
              </p>
              <p className="mt-1 max-w-[190px] text-[9px] leading-relaxed text-[#71717A]">
                LRCLIB tidak menemukan lirik tersinkron untuk lagu ini.
              </p>
            </div>
          )}
        </div>

        <div className="border-t border-white/[0.09] pt-2">
          <button
            type="button"
            onClick={onOpenNowPlaying}
            className="flex min-h-[44px] w-full items-center gap-2 text-left"
          >
            <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-[7px] bg-[#26262E]">
              <Cover src={track.cover} alt={track.title} sizes="32px" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[9.5px] font-bold text-white">
                {track.title}
              </span>
              <span className="mt-0.5 block truncate text-[7.5px] text-[#71717A]">
                {track.artist}
              </span>
            </span>
            <SonaraFullscreenIcon className="h-3.5 w-3.5 text-white/55" />
          </button>

          <div className="mt-1">
            <ProgressSlider
              value={progress}
              onChange={onSeek}
              ariaLabel="Posisi lirik"
            />
            <div className="-mt-2 flex justify-between font-mono text-[7px] tabular-nums text-[#71717A]">
              <span>{formatSonaraTime(elapsed)}</span>
              <span>
                -{formatSonaraTime(Math.max(0, track.duration - elapsed))}
              </span>
            </div>
          </div>

          <div className="mt-1 flex items-center justify-center gap-5">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Lagu sebelumnya"
              className="flex h-11 w-11 items-center justify-center text-white"
            >
              <SonaraPrevIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? "Jeda" : "Putar"}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-black active:scale-95"
            >
              {isPlaying ? (
                <SonaraPauseIcon className="h-4 w-4" />
              ) : (
                <SonaraPlayIcon className="ml-0.5 h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Lagu berikutnya"
              className="flex h-11 w-11 items-center justify-center text-white"
            >
              <SonaraNextIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SonaraApp({
  tracks,
  trackIndex,
  isPlaying,
  progress,
  hasStarted,
  tab,
  view,
  eqMode = "Flat",
  onTabChange,
  onTogglePlay,
  onSelectTrack,
  onSelectOnlineTrack,
  onNext,
  onPrev,
  onOpenNowPlaying,
  onBackToTabs,
  onToggleLyrics,
  onSeek,
  volume: controlledVolume,
  onVolumeChange,
}: SonaraAppProps) {
  const shouldReduce = useReducedMotion();
  const [internalVolume, setInternalVolume] = useState(72);
  const volume = controlledVolume ?? internalVolume;
  const handleVolumeChange = onVolumeChange ?? setInternalVolume;
  const [favorites, setFavorites] = useState<Set<string>>(
    () => new Set(favoriteTrackIds)
  );
  const [aboutOpen, setAboutOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const catalog = tracks ?? sonaraTracks;
  const track = catalog[trackIndex] ?? sonaraTracks[0];
  const isFavorite = favorites.has(track.id);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 1900);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const toggleFavorite = () => {
    setFavorites((previous) => {
      const next = new Set(previous);
      if (next.has(track.id)) {
        next.delete(track.id);
        setToast("Dihapus dari Lagu Disukai");
      } else {
        next.add(track.id);
        setToast("Ditambahkan ke Lagu Disukai");
      }
      return next;
    });
  };

  const notify = (message: string) => setToast(message);

  function renderTab() {
    switch (tab) {
      case "cari":
        return (
          <SearchTab
            activeTrackId={track.id}
            favorites={favorites}
            onSelectTrack={onSelectTrack}
            onSelectOnlineTrack={(onlineTrack) => {
              if (onSelectOnlineTrack) {
                onSelectOnlineTrack(onlineTrack);
              } else {
                const idx = catalog.findIndex((t) => t.id === onlineTrack.id);
                if (idx >= 0) onSelectTrack(idx);
              }
            }}
            onBack={() => onTabChange("beranda")}
          />
        );
      case "pustaka":
        return (
          <LibraryTab
            trackIndex={trackIndex}
            favorites={favorites}
            onSelectTrack={onSelectTrack}
            onNotify={notify}
          />
        );
      case "kamu":
        return (
          <ProfileTab
            favorites={favorites}
            onOpenAbout={() => setAboutOpen(true)}
            onNotify={notify}
          />
        );
      case "beranda":
      default:
        return <HomeTab onSelectTrack={onSelectTrack} onNotify={notify} />;
    }
  }

  const sheetTransition = {
    initial: { y: shouldReduce ? 0 : "100%", opacity: shouldReduce ? 0 : 0.85 },
    animate: { y: 0, opacity: 1 },
    exit: { y: shouldReduce ? 0 : "100%", opacity: shouldReduce ? 0 : 0.85 },
    transition: shouldReduce ? { duration: 0 } : SPRING_SHEET,
  };

  return (
    <div className="relative h-full overflow-hidden bg-[#06060A] text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-16 -top-12 h-64 w-64 rounded-full opacity-35 transition-[background] duration-700"
        style={{
          background: `radial-gradient(circle, ${
            track.accentColor ?? "#CD8E88"
          } 0%, transparent 70%)`,
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-14 top-28 h-56 w-56 rounded-full opacity-20"
        style={{
          background:
            "radial-gradient(circle, #6366F1 0%, rgba(148,163,184,0.45) 45%, transparent 72%)",
        }}
      />
      {hasStarted && (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <Image
            src={track.cover}
            alt=""
            fill
            sizes="340px"
            className="scale-125 object-cover opacity-20 blur-3xl transition-opacity duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#06060A]/40 via-[#06060A]/72 to-[#06060A]" />
        </div>
      )}

      <div className="relative flex h-full flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-2 pt-[66px] no-scrollbar">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: shouldReduce ? 0 : 7 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: shouldReduce ? 0 : -7 }}
              transition={{ duration: 0.18 }}
            >
              {renderTab()}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="shrink-0 px-2 pb-12">
          <AnimatePresence>
            {hasStarted && (
              <motion.div
                initial={{ opacity: 0, y: shouldReduce ? 0 : 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: shouldReduce ? 0 : 14 }}
                transition={
                  shouldReduce
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 380, damping: 32 }
                }
              >
                <MiniPlayer
                  track={track}
                  isPlaying={isPlaying}
                  favorite={isFavorite}
                  onTogglePlay={onTogglePlay}
                  onFavorite={toggleFavorite}
                  onNext={onNext}
                  onOpen={onOpenNowPlaying}
                />
              </motion.div>
            )}
          </AnimatePresence>
          <BottomNav tab={tab} onChange={onTabChange} />
        </div>
      </div>

      <AnimatePresence>
        {aboutOpen && (
          <motion.div
            key="about-screen"
            initial={{ x: shouldReduce ? 0 : "100%", opacity: shouldReduce ? 0 : 0.8 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: shouldReduce ? 0 : "100%", opacity: shouldReduce ? 0 : 0.8 }}
            transition={shouldReduce ? { duration: 0 } : SPRING_SNAPPY}
            className="absolute inset-0 z-[15] overflow-hidden bg-[#08090F]"
          >
            <AboutView onBack={() => setAboutOpen(false)} onNotify={notify} />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {view !== "tabs" && (
          <motion.div
            key="player-sheet"
            {...sheetTransition}
            className="absolute inset-0 z-20 overflow-hidden bg-[#0A0A0C]"
          >
            <AnimatePresence mode="wait" initial={false}>
              {view === "now-playing" ? (
                <motion.div
                  key="now-playing"
                  initial={{ opacity: 0, y: shouldReduce ? 0 : 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: shouldReduce ? 0 : -14 }}
                  transition={{ duration: 0.2 }}
                  className="h-full"
                >
                  <NowPlayingView
                    tracks={catalog}
                    trackIndex={trackIndex}
                    isPlaying={isPlaying}
                    progress={progress}
                    volume={volume}
                    eqMode={eqMode}
                    favorite={isFavorite}
                    onTogglePlay={onTogglePlay}
                    onFavorite={toggleFavorite}
                    onNext={onNext}
                    onPrev={onPrev}
                    onBack={onBackToTabs}
                    onOpenLyrics={onToggleLyrics}
                    onSeek={onSeek}
                    onVolumeChange={handleVolumeChange}
                    onNotify={notify}
                    onSelectTrack={onSelectTrack}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="lyrics"
                  initial={{ opacity: 0, y: shouldReduce ? 0 : 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: shouldReduce ? 0 : -14 }}
                  transition={{ duration: 0.2 }}
                  className="h-full"
                >
                  <LyricsView
                    track={track}
                    isPlaying={isPlaying}
                    progress={progress}
                    onTogglePlay={onTogglePlay}
                    onNext={onNext}
                    onPrev={onPrev}
                    onBack={onOpenNowPlaying}
                    onOpenNowPlaying={onOpenNowPlaying}
                    onSeek={onSeek}
                    onNotify={notify}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-none absolute inset-x-4 bottom-[86px] z-50 flex justify-center"
          >
            <span className="rounded-full bg-white px-3 py-1.5 text-[9px] font-semibold text-black">
              {toast}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
