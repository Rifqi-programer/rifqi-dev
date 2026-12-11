/**
 * sonara.ts - Konten demo Sonara yang dipakai di iPhone interaktif.
 *
 * Metadata, urutan, durasi, album, dan cover mengikuti `getScreenshotMockTracks()`
 * pada aplikasi Android asli di `C:\laragon\www\Sonara`. Cover diunduh dari
 * artworkUri asli dan disimpan lokal agar demo tetap cepat.
 */

export interface SonaraLyricLine {
  /** Detik mulai baris lirik. */
  at: number;
  text: string;
}

export interface SonaraTrack {
  id: string;
  youtubeVideoId?: string;
  title: string;
  artist: string;
  album: string;
  /** Durasi dalam detik. */
  duration: number;
  cover: string;
  accentColor?: string;
  lyrics: SonaraLyricLine[];
  isFavorite: boolean;
  isLocal: boolean;
  playCount: number;
  sourceType: "YOUTUBE" | "LOCAL" | "ONLINE";
}

export const sonaraTracks: SonaraTrack[] = [
  {
    id: "dongker_selepas_hujan",
    youtubeVideoId: "-WzWqEVI5DE",
    title: "Lagu Selepas Hujan",
    artist: "Dongker",
    album: "Melankolia Radikal",
    duration: 245,
    cover: "/apps/tracks/selepas-hujan.jpg",
    accentColor: "#D9481E",
    isFavorite: true,
    isLocal: false,
    playCount: 42,
    sourceType: "YOUTUBE",
    lyrics: [
      { at: 0, text: "Hujan turun di atas kota" },
      { at: 22, text: "Sisa suara di ujung malam" },
      { at: 46, text: "Aku menunggu di balik jendela" },
      { at: 72, text: "Mendengar kota bernapas pelan" },
      { at: 102, text: "Selepas hujan, lampu berkilau" },
      { at: 134, text: "Semua cerita larut perlahan" },
      { at: 168, text: "Besok kita mulai lagi" },
      { at: 204, text: "Sampai hujan berhenti bernyanyi" },
    ],
  },
  {
    id: "the_jeblogs_sekian_terima_kasih",
    youtubeVideoId: "BCo8FntOOMk",
    title: "Sekian, Terima Kasih",
    artist: "The Jeblogs",
    album: "Sebab Masalah Hidup",
    duration: 298,
    cover: "/apps/tracks/sekian-terima-kasih.jpg",
    accentColor: "#E06D53",
    isFavorite: true,
    isLocal: false,
    playCount: 38,
    sourceType: "YOUTUBE",
    lyrics: [],
  },
  {
    id: "rumahsakit_panasea",
    youtubeVideoId: "b1ACXHuMmAc",
    title: "Panasea",
    artist: "rumahsakit",
    album: "1+2",
    duration: 245,
    cover: "/apps/tracks/panasea.jpg",
    accentColor: "#38BDF8",
    isFavorite: false,
    isLocal: false,
    playCount: 31,
    sourceType: "YOUTUBE",
    lyrics: [],
  },
  {
    id: "rumahsakit_kuning",
    youtubeVideoId: "DlOJHyPqdw4",
    title: "Kuning",
    artist: "rumahsakit",
    album: "1+2",
    duration: 210,
    cover: "/apps/tracks/kuning.jpg",
    accentColor: "#F59E0B",
    isFavorite: false,
    isLocal: false,
    playCount: 28,
    sourceType: "YOUTUBE",
    lyrics: [],
  },
  {
    id: "tulus_jatuh_suka",
    youtubeVideoId: "NRGDT2UUlsk",
    title: "Jatuh Suka",
    artist: "Tulus",
    album: "Manusia",
    duration: 238,
    cover: "/apps/tracks/jatuh-suka.jpg",
    accentColor: "#A78BFA",
    isFavorite: true,
    isLocal: false,
    playCount: 25,
    sourceType: "YOUTUBE",
    lyrics: [],
  },
  {
    id: "hivi_pelangi",
    youtubeVideoId: "HrLZwh-kxcA",
    title: "Pelangi",
    artist: "HIVI!",
    album: "Kereta Kencan",
    duration: 219,
    cover: "/apps/tracks/pelangi.jpg",
    accentColor: "#34D399",
    isFavorite: false,
    isLocal: false,
    playCount: 20,
    sourceType: "YOUTUBE",
    lyrics: [],
  },
  {
    id: "rumahsakit_sandiwara_semu",
    youtubeVideoId: "wlvzaThRs2g",
    title: "Sandiwara Semu",
    artist: "rumahsakit",
    album: "Timeless",
    duration: 220,
    cover: "/apps/tracks/sandiwara-semu.jpg",
    accentColor: "#F472B6",
    isFavorite: false,
    isLocal: false,
    playCount: 18,
    sourceType: "YOUTUBE",
    lyrics: [],
  },
  {
    id: "indecision_daniel",
    youtubeVideoId: "8woO8rpdayI",
    title: "Indecision (feat. Daniel...)",
    artist: "The Jeblogs",
    album: "Sebab Masalah Hidup",
    duration: 260,
    cover: "/apps/tracks/indecision.jpg",
    accentColor: "#FB923C",
    isFavorite: false,
    isLocal: false,
    playCount: 15,
    sourceType: "YOUTUBE",
    lyrics: [],
  },
  {
    id: "mahalini_sisa_rasa",
    youtubeVideoId: "Wh66ThpxvI4",
    title: "Sisa Rasa Acoustic",
    artist: "Mahalini",
    album: "Sisa Rasa",
    duration: 328,
    cover: "/apps/tracks/sisa-rasa.jpg",
    accentColor: "#CD8E88",
    isFavorite: true,
    isLocal: false,
    playCount: 12,
    sourceType: "YOUTUBE",
    lyrics: [],
  },
  {
    id: "mocil_tante_culik",
    youtubeVideoId: "hHW2byOarT0",
    title: "Tante Culik Aku Dong",
    artist: "Mocil Fvnky V...",
    album: "Remix Single",
    duration: 180,
    cover: "/apps/tracks/tante-culik.jpg",
    accentColor: "#EC4899",
    isFavorite: false,
    isLocal: false,
    playCount: 9,
    sourceType: "YOUTUBE",
    lyrics: [],
  },
];

export const favoriteTrackIds = sonaraTracks
  .filter((track) => track.isFavorite)
  .map((track) => track.id);

export const topTracks = [...sonaraTracks].sort(
  (a, b) => b.playCount - a.playCount
);

export function formatSonaraTime(seconds: number) {
  const safe = Number.isFinite(seconds) ? Math.max(0, Math.round(seconds)) : 0;
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
}
