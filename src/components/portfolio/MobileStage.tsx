"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowUpRight,
  AudioLines,
  Battery,
  Layers,
  Moon,
  Play,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sun,
  Volume2,
  Wifi,
  X,
} from "lucide-react";
import { getMobileApp } from "@/data/mobileApps";
import {
  formatSonaraTime,
  sonaraTracks,
  type SonaraTrack,
} from "@/data/sonara";
import {
  SPRING_SCROLL_3D,
  SPRING_SNAPPY,
  SPRING_TAP,
  useFinePointer,
} from "@/lib/motion";
import SonaraApp, {
  Equalizer,
  type SonaraEqMode,
  type SonaraTab,
  type SonaraView,
} from "./SonaraApp";
import {
  SonaraNextIcon,
  SonaraPauseIcon,
  SonaraPlayIcon,
  SonaraPrevIcon,
} from "./SonaraIcons";

interface MobileStageProps {
  selectedAppId: string | null;
  onSelectApp: (appId: string | null) => void;
  highlighted?: boolean;
}

const ISLAND_SPRING = {
  type: "spring" as const,
  stiffness: 400,
  damping: 30,
  mass: 0.8,
};

const IOS_APP_EASE = [0.32, 0.72, 0, 1] as const;

const GLASS_CHROME =
  "border border-white/10 border-t-white/30 bg-white/[0.08] backdrop-blur-2xl";

const GLASS_TILE =
  "border border-white/10 border-t-white/25 bg-[linear-gradient(180deg,rgba(255,255,255,0.11)_0%,rgba(255,255,255,0.05)_100%)]";

const WALLPAPERS = [
  {
    id: "titanium-dusk",
    name: "Titanium Dusk",
    base: "#180905",
    gradient:
      "radial-gradient(95% 65% at 18% 18%, rgba(217,72,30,0.74), transparent 62%), radial-gradient(85% 60% at 88% 70%, rgba(245,158,11,0.46), transparent 65%), radial-gradient(75% 45% at 50% 45%, rgba(180,62,28,0.28), transparent 70%), linear-gradient(180deg, #240D07 0%, #120705 56%, #090606 100%)",
  },
  {
    id: "emerald-aurora",
    name: "Emerald Aurora",
    base: "#041913",
    gradient:
      "radial-gradient(92% 64% at 15% 18%, rgba(16,185,129,0.68), transparent 60%), radial-gradient(88% 58% at 86% 68%, rgba(20,184,166,0.50), transparent 64%), radial-gradient(75% 45% at 48% 42%, rgba(52,211,153,0.24), transparent 68%), linear-gradient(180deg, #06251C 0%, #051310 56%, #040908 100%)",
  },
  {
    id: "cobalt-horizon",
    name: "Cobalt Horizon",
    base: "#061029",
    gradient:
      "radial-gradient(95% 65% at 20% 16%, rgba(37,99,235,0.76), transparent 62%), radial-gradient(85% 58% at 84% 70%, rgba(56,189,248,0.50), transparent 64%), radial-gradient(70% 45% at 52% 46%, rgba(96,165,250,0.25), transparent 68%), linear-gradient(180deg, #08183D 0%, #060E22 58%, #040711 100%)",
  },
  {
    id: "royal-amethyst",
    name: "Royal Amethyst",
    base: "#160926",
    gradient:
      "radial-gradient(92% 62% at 18% 16%, rgba(139,92,246,0.70), transparent 60%), radial-gradient(85% 58% at 85% 72%, rgba(232,121,249,0.44), transparent 64%), radial-gradient(72% 44% at 48% 44%, rgba(167,139,250,0.24), transparent 68%), linear-gradient(180deg, #210C3A 0%, #11071F 56%, #07040E 100%)",
  },
  {
    id: "solar-amber",
    name: "Solar Amber",
    base: "#1E1005",
    gradient:
      "radial-gradient(92% 62% at 22% 18%, rgba(234,88,12,0.70), transparent 62%), radial-gradient(85% 58% at 84% 72%, rgba(251,191,36,0.48), transparent 65%), radial-gradient(70% 45% at 50% 44%, rgba(245,158,11,0.26), transparent 68%), linear-gradient(180deg, #2A1606 0%, #150B04 58%, #0A0604 100%)",
  },
  {
    id: "graphite-silver",
    name: "Graphite Silver",
    base: "#12141A",
    gradient:
      "radial-gradient(92% 60% at 20% 16%, rgba(226,232,240,0.44), transparent 60%), radial-gradient(84% 56% at 84% 72%, rgba(148,163,184,0.36), transparent 64%), radial-gradient(75% 45% at 50% 44%, rgba(203,213,225,0.20), transparent 68%), linear-gradient(180deg, #222630 0%, #13151B 58%, #08090C 100%)",
  },
] as const;

const EQ_MODES: readonly SonaraEqMode[] = ["Flat", "Bass Boost", "Vocal"];

interface YTPlayerInstance {
  loadVideoById: (options: { videoId: string; startSeconds?: number }) => void;
  cueVideoById: (options: { videoId: string; startSeconds?: number }) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  setVolume: (volume: number) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  destroy: () => void;
}

interface YTWindow extends Window {
  YT?: {
    Player: new (
      element: HTMLElement | string,
      options: {
        width?: number;
        height?: number;
        videoId?: string;
        playerVars?: Record<string, string | number>;
        events?: {
          onReady?: (event: { target: YTPlayerInstance }) => void;
          onStateChange?: (event: {
            data: number;
            target: YTPlayerInstance;
          }) => void;
          onError?: () => void;
        };
      }
    ) => YTPlayerInstance;
  };
  onYouTubeIframeAPIReady?: () => void;
}

let ytApiPromise: Promise<void> | null = null;

function ensureYouTubeIframeApi(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  const win = window as YTWindow;
  if (win.YT?.Player) return Promise.resolve();
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<void>((resolve) => {
    const previousReady = win.onYouTubeIframeAPIReady;
    win.onYouTubeIframeAPIReady = () => {
      previousReady?.();
      resolve();
    };

    if (!document.querySelector('script[data-sonara-yt="1"]')) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.dataset.sonaraYt = "1";
      script.onerror = () => {
        ytApiPromise = null;
        resolve();
      };
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}

function hexToRgb(hex?: string): string {
  if (!hex || !hex.startsWith("#")) return "205, 142, 136";
  const clean = hex.slice(1);
  if (clean.length !== 6) return "205, 142, 136";
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  if ([r, g, b].some((n) => Number.isNaN(n))) return "205, 142, 136";
  return `${r}, ${g}, ${b}`;
}

function useClock() {
  const [clock, setClock] = useState({
    time: "08:30",
    shortDate: "Kam, 10 Des",
  });

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const time = now
        .toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        })
        .replace(".", ":");
      const shortDate = now.toLocaleDateString("id-ID", {
        weekday: "short",
        day: "numeric",
        month: "short",
      });
      setClock({ time, shortDate });
    };

    update();
    const timer = window.setInterval(update, 30000);
    return () => window.clearInterval(timer);
  }, []);

  return clock;
}

function SignalBars() {
  return (
    <span aria-hidden className="flex items-end gap-[1.5px]">
      {[3, 5, 7, 9].map((height) => (
        <span
          key={height}
          style={{ height }}
          className="w-[1.5px] rounded-sm bg-white/90"
        />
      ))}
    </span>
  );
}

function StatusBar({
  time,
  hidden,
  onOpenControlCenter,
}: {
  time: string;
  hidden?: boolean;
  onOpenControlCenter: () => void;
}) {
  return (
    <div
      className={`pointer-events-none absolute inset-x-0 top-0 z-30 grid h-[46px] grid-cols-[44px_1fr_52px] items-center px-3 pt-1 text-[9px] font-semibold text-white transition-opacity duration-200 sm:px-4 ${
        hidden ? "opacity-0" : "opacity-100"
      }`}
    >
      <span className="flex items-center tabular-nums tracking-tight">
        {time}
      </span>
      <span aria-hidden />
      <button
        type="button"
        onClick={onOpenControlCenter}
        aria-label="Buka Control Center iOS"
        className="pointer-events-auto flex min-h-[44px] items-center justify-end gap-1 text-white/95 transition-opacity hover:opacity-80 active:scale-95"
      >
        <SignalBars />
        <Wifi className="h-2.5 w-2.5" strokeWidth={1.5} />
        <Battery className="h-3 w-3" strokeWidth={1.5} />
      </button>
    </div>
  );
}

function SonaraSquircle({ size = 62 }: { size?: number }) {
  return (
    <span
      className="relative block shrink-0 overflow-hidden rounded-[16px] border border-white/25 bg-[#F6EFE6]"
      style={{ width: size, height: size }}
    >
      <Image
        src="/apps/sonara-icon.png"
        alt="Ikon Sonara"
        fill
        sizes={`${size}px`}
        className="object-cover"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-black/10"
      />
    </span>
  );
}

function GlassSlider({
  value,
  min = 0,
  max = 100,
  onChange,
  ariaLabel,
}: {
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  ariaLabel: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div className="relative flex h-11 w-full items-center">
      <div className="pointer-events-none relative h-2 w-full overflow-hidden rounded-full bg-white/15">
        <div
          className="h-full rounded-full bg-white"
          style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
        />
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label={ariaLabel}
        className="absolute inset-0 h-11 w-full cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
      />
    </div>
  );
}

function SpotlightOverlay({
  open,
  wallpaperName,
  onClose,
  onOpenSonara,
  onOpenControlCenter,
  onCycleWallpaper,
}: {
  open: boolean;
  wallpaperName: string;
  onClose: () => void;
  onOpenSonara: () => void;
  onOpenControlCenter: () => void;
  onCycleWallpaper: () => void;
}) {
  const shouldReduce = useReducedMotion();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const actions = [
    {
      id: "sonara",
      title: "Buka Sonara",
      subtitle: "Pemutar Musik Android • Kotlin & Compose",
      action: onOpenSonara,
    },
    {
      id: "control-center",
      title: "Control Center",
      subtitle: "Atur kecerahan, volume, Focus, EQ & wallpaper",
      action: () => {
        onClose();
        onOpenControlCenter();
      },
    },
    {
      id: "wallpaper",
      title: "Ganti Wallpaper",
      subtitle: `Tema aktif: ${wallpaperName}`,
      action: () => {
        onCycleWallpaper();
        onClose();
      },
    },
  ];

  const normalized = query.trim().toLowerCase();
  const filtered = normalized
    ? actions.filter(
        (item) =>
          item.title.toLowerCase().includes(normalized) ||
          item.subtitle.toLowerCase().includes(normalized)
      )
    : actions;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduce ? 0 : 0.18 }}
          className="absolute inset-0 z-40 flex flex-col bg-black/60 px-3.5 pb-12 pt-14 backdrop-blur-xl"
        >
          <button
            type="button"
            aria-label="Tutup Spotlight"
            onClick={onClose}
            className="absolute inset-0"
          />

          <motion.div
            initial={{ y: shouldReduce ? 0 : 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: shouldReduce ? 0 : 12, opacity: 0 }}
            transition={shouldReduce ? { duration: 0 } : SPRING_SNAPPY}
            className="relative z-10 space-y-2.5"
          >
            <label
              className={`flex h-11 items-center gap-2 rounded-full ${GLASS_CHROME} px-3.5`}
            >
              <Search className="h-3.5 w-3.5 shrink-0 text-white/65" strokeWidth={1.5} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari aplikasi atau pintasan..."
                aria-label="Spotlight iOS"
                autoFocus
                className="min-w-0 flex-1 bg-transparent text-[10.5px] text-white outline-none placeholder:text-white/45"
              />
              <button
                type="button"
                onClick={query ? () => setQuery("") : onClose}
                aria-label={query ? "Hapus teks" : "Tutup Spotlight"}
                className="flex h-11 w-9 items-center justify-center text-white/65"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </label>

            <div className={`rounded-[20px] ${GLASS_CHROME} p-1.5`}>
              {filtered.length > 0 ? (
                filtered.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.action}
                    className="flex min-h-[48px] w-full items-center gap-2.5 rounded-[14px] px-2.5 py-2 text-left transition-colors hover:bg-white/[0.08] active:bg-white/[0.12]"
                  >
                    {item.id === "sonara" ? (
                      <SonaraSquircle size={32} />
                    ) : item.id === "control-center" ? (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-white/15 text-white">
                        <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </span>
                    ) : (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-white/15 text-[#F6EFE6]">
                        <Layers className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[10.5px] font-bold text-white">
                        {item.title}
                      </span>
                      <span className="block truncate text-[8px] text-white/60">
                        {item.subtitle}
                      </span>
                    </span>
                  </button>
                ))
              ) : (
                <p className="py-5 text-center text-[9.5px] text-white/60">
                  Tidak ada pintasan yang cocok
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ControlCenterOverlay({
  open,
  brightness,
  volume,
  eqMode,
  focusOn,
  track,
  isPlaying,
  wallpaperName,
  onClose,
  onBrightnessChange,
  onVolumeChange,
  onCycleEqMode,
  onToggleFocus,
  onPrevTrack,
  onTogglePlay,
  onNextTrack,
  onCycleWallpaper,
  onOpenSonara,
  onResetDemo,
}: {
  open: boolean;
  brightness: number;
  volume: number;
  eqMode: SonaraEqMode;
  focusOn: boolean;
  track: SonaraTrack;
  isPlaying: boolean;
  wallpaperName: string;
  onClose: () => void;
  onBrightnessChange: (v: number) => void;
  onVolumeChange: (v: number) => void;
  onCycleEqMode: () => void;
  onToggleFocus: () => void;
  onPrevTrack: () => void;
  onTogglePlay: () => void;
  onNextTrack: () => void;
  onCycleWallpaper: () => void;
  onOpenSonara: () => void;
  onResetDemo: () => void;
}) {
  const shouldReduce = useReducedMotion();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduce ? 0 : 0.2 }}
          className="absolute inset-0 z-40 flex flex-col justify-start bg-black/62 px-3.5 pb-10 pt-10 backdrop-blur-xl"
        >
          <button
            type="button"
            aria-label="Tutup Control Center"
            onClick={onClose}
            className="absolute inset-0"
          />

          <motion.div
            initial={{ y: shouldReduce ? 0 : "-16%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: shouldReduce ? 0 : "-16%", opacity: 0 }}
            transition={
              shouldReduce
                ? { duration: 0 }
                : { type: "spring", stiffness: 360, damping: 32 }
            }
            drag={shouldReduce ? false : "y"}
            dragConstraints={{ top: -80, bottom: 0 }}
            dragElastic={0.2}
            onDragEnd={(_, info) => {
              if (info.offset.y < -35) onClose();
            }}
            className="relative z-10 space-y-2.5"
          >
            <div className="flex items-center justify-between px-1">
              <span className="text-[10px] font-bold tracking-tight text-white">
                Control Center
              </span>
              <button
                type="button"
                onClick={onClose}
                className="flex min-h-[44px] items-center gap-1 px-2 text-[9.5px] font-semibold text-white/80 hover:text-white"
              >
                <span>Selesai</span>
                <X className="h-3 w-3" strokeWidth={1.5} />
              </button>
            </div>

            <div className={`rounded-[22px] ${GLASS_CHROME} p-2.5`}>
              <div className="flex items-center gap-2.5">
                <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-[11px] border border-white/15 bg-[#16161A]">
                  <Image
                    src={track.cover}
                    alt={track.title}
                    fill
                    sizes="40px"
                    className="object-cover"
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[10px] font-bold leading-tight text-white">
                    {track.title}
                  </p>
                  <p className="mt-0.5 truncate text-[8px] text-white/60">
                    {track.artist} · {formatSonaraTime(track.duration)}
                  </p>
                </div>
              </div>

              <div className="mt-1.5 flex items-center justify-between px-2">
                <button
                  type="button"
                  onClick={onPrevTrack}
                  aria-label="Lagu sebelumnya"
                  className="flex h-11 w-11 items-center justify-center rounded-full text-white/85 active:scale-90"
                >
                  <SonaraPrevIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onTogglePlay}
                  aria-label={isPlaying ? "Jeda musik" : "Putar musik"}
                  className="flex h-11 w-11 items-center justify-center active:scale-90"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black">
                    {isPlaying ? (
                      <SonaraPauseIcon className="h-4 w-4" />
                    ) : (
                      <SonaraPlayIcon className="ml-0.5 h-4 w-4" />
                    )}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onNextTrack}
                  aria-label="Lagu berikutnya"
                  className="flex h-11 w-11 items-center justify-center rounded-full text-white/85 active:scale-90"
                >
                  <SonaraNextIcon className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className={`rounded-[22px] ${GLASS_CHROME} px-3 py-1.5`}>
              <div className="flex items-center gap-2.5">
                <Sun className="h-4 w-4 shrink-0 text-white/85" strokeWidth={1.5} />
                <GlassSlider
                  value={brightness}
                  min={35}
                  max={100}
                  onChange={onBrightnessChange}
                  ariaLabel="Kecerahan layar"
                />
                <span className="w-7 text-right font-mono text-[8px] tabular-nums text-white/70">
                  {brightness}%
                </span>
              </div>
              <div className="flex items-center gap-2.5 border-t border-white/10 pt-0.5">
                <Volume2 className="h-4 w-4 shrink-0 text-white/85" strokeWidth={1.5} />
                <GlassSlider
                  value={volume}
                  min={0}
                  max={100}
                  onChange={onVolumeChange}
                  ariaLabel="Volume audio"
                />
                <span className="w-7 text-right font-mono text-[8px] tabular-nums text-white/70">
                  {volume}%
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onCycleEqMode}
                aria-label={`Mode EQ Audio: ${eqMode}`}
                className={`flex min-h-[58px] items-center gap-2 rounded-[20px] ${GLASS_CHROME} px-2.5 py-2 text-left transition-colors hover:bg-white/[0.12] active:scale-95`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    eqMode !== "Flat"
                      ? "bg-[#D9481E] text-white"
                      : "bg-white/10 text-white/85"
                  }`}
                >
                  <AudioLines className="h-3.5 w-3.5" strokeWidth={1.5} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[9px] font-bold leading-tight text-white">
                    EQ Audio
                  </span>
                  <span className="block truncate text-[7.5px] text-white/65">
                    {eqMode}
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleFocus}
                aria-pressed={focusOn}
                className={`flex min-h-[58px] items-center gap-2 rounded-[20px] ${GLASS_CHROME} px-2.5 py-2 text-left transition-colors hover:bg-white/[0.12] active:scale-95`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    focusOn
                      ? "bg-[#6366F1] text-white"
                      : "bg-white/10 text-white/85"
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" strokeWidth={1.5} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[9px] font-bold leading-tight text-white">
                    Jangan Ganggu
                  </span>
                  <span className="block truncate text-[7.5px] text-white/65">
                    {focusOn ? "Aktif" : "Mati"}
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={onCycleWallpaper}
                aria-label={`Ganti tema layar (${wallpaperName})`}
                className={`flex min-h-[58px] items-center gap-2 rounded-[20px] ${GLASS_CHROME} px-2.5 py-2 text-left transition-colors hover:bg-white/[0.12] active:scale-95`}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/85">
                  <Layers className="h-3.5 w-3.5" strokeWidth={1.5} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[9px] font-bold leading-tight text-white">
                    Tema Layar
                  </span>
                  <span className="block truncate text-[7.5px] text-white/65">
                    {wallpaperName}
                  </span>
                </span>
              </button>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={onOpenSonara}
                  aria-label="Buka Sonara"
                  className={`flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-[20px] ${GLASS_CHROME} px-1 py-2 text-white transition-colors hover:bg-white/[0.12] active:scale-95`}
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/12">
                    <Play className="ml-0.5 h-3.5 w-3.5" strokeWidth={1.5} />
                  </span>
                  <span className="text-[7.5px] font-semibold leading-none text-white/85">
                    Sonara
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onResetDemo}
                  aria-label="Reset Demo"
                  className={`flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-[20px] ${GLASS_CHROME} px-1 py-2 text-white transition-colors hover:bg-white/[0.12] active:scale-95`}
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10">
                    <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </span>
                  <span className="text-[7.5px] font-semibold leading-none text-white/85">
                    Reset
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function HomeScreen({
  onOpenSonara,
  onOpenControlCenter,
  onOpenSpotlight,
  onCycleWallpaper,
  wallpaper,
  focusOn,
  islandExpanded,
  time,
  shortDate,
}: {
  onOpenSonara: () => void;
  onOpenControlCenter: () => void;
  onOpenSpotlight: () => void;
  onCycleWallpaper: () => void;
  wallpaper: (typeof WALLPAPERS)[number];
  focusOn: boolean;
  islandExpanded: boolean;
  time: string;
  shortDate: string;
}) {
  const shouldReduce = useReducedMotion();

  return (
    <div
      className="relative h-full overflow-hidden text-white"
      style={{ backgroundColor: wallpaper.base }}
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={wallpaper.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduce ? 0 : 0.45 }}
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: wallpaper.gradient }}
        />
      </AnimatePresence>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.22)_0%,rgba(0,0,0,0.06)_45%,rgba(0,0,0,0.28)_100%)]"
      />

      {focusOn && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_60%_at_50%_18%,rgba(99,102,241,0.24),transparent_70%)] transition-opacity duration-300"
        />
      )}

      <div className="relative flex h-full flex-col justify-between px-3.5 pb-9 pt-[48px]">
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full ${GLASS_CHROME} px-2.5 py-1 text-[7px] font-semibold uppercase tracking-[0.12em] text-white/85`}
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#1ED760] opacity-65 motion-reduce:animate-none" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#1ED760]" />
            </span>
            DEMO INTERAKTIF • UI PREVIEW
          </span>

          {focusOn && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#6366F1]/40 bg-[#6366F1]/25 px-2 py-1 text-[7px] font-semibold text-white backdrop-blur-xl">
              <Moon className="h-2.5 w-2.5" strokeWidth={1.5} />
              Jangan Ganggu
            </span>
          )}
        </div>

        <div
          className={`rounded-[22px] ${GLASS_TILE} px-4 py-3.5 transition-opacity duration-200 ${
            islandExpanded ? "opacity-[0.18]" : "opacity-100"
          }`}
        >
          <div className="flex items-center justify-between gap-2 text-[9px] font-medium text-white/75">
            <span className="capitalize">{shortDate}</span>
            <span>Jakarta 29°C</span>
          </div>
          <p className="mt-1 font-display text-[42px] font-extrabold leading-[0.95] tracking-[-0.07em] text-white sm:text-[46px]">
            {time}
          </p>
        </div>

        <div className="flex items-center gap-3 px-0.5">
          <motion.button
            type="button"
            onClick={onOpenSonara}
            whileHover={shouldReduce ? undefined : { scale: 1.04 }}
            whileTap={shouldReduce ? undefined : { scale: 0.94 }}
            transition={SPRING_TAP}
            aria-label="Buka aplikasi Sonara"
            className="group relative flex min-h-[44px] shrink-0 flex-col items-center gap-1.5"
          >
            <span className="relative">
              <SonaraSquircle size={62} />
              <span className="absolute -right-1 -top-1 rounded-full border border-white/25 bg-[#D9481E] px-1.5 py-0.5 text-[6.5px] font-bold leading-none text-white">
                v2.5
              </span>
            </span>
            <span className="text-[9.5px] font-semibold tracking-tight text-white">
              Sonara
            </span>
          </motion.button>

          <motion.button
            type="button"
            onClick={onOpenSonara}
            whileTap={shouldReduce ? undefined : { scale: 0.97 }}
            transition={SPRING_TAP}
            className={`min-h-[62px] flex-1 rounded-[20px] ${GLASS_TILE} px-3.5 py-3 text-left transition-colors hover:bg-white/[0.12]`}
          >
            <p className="font-display text-[13px] font-bold leading-tight text-white">
              Sonara
            </p>
            <p className="mt-1 text-[8.5px] leading-snug text-white/70">
              Ketuk untuk membuka aplikasi
            </p>
          </motion.button>
        </div>

        <div className="space-y-2.5">
          <div className="flex justify-center">
            <motion.button
              type="button"
              onClick={onOpenSpotlight}
              whileTap={shouldReduce ? undefined : { scale: 0.96 }}
              transition={SPRING_TAP}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full ${GLASS_CHROME} px-4 text-[9px] font-semibold text-white/85 transition-colors hover:bg-white/[0.12]`}
            >
              <Search className="h-3 w-3 text-white/75" strokeWidth={1.5} />
              <span>Cari</span>
            </motion.button>
          </div>

          <div className={`rounded-[28px] ${GLASS_CHROME} px-3 py-1.5`}>
            <div className="flex items-center justify-around">
              <motion.button
                type="button"
                onClick={onOpenSonara}
                whileTap={shouldReduce ? undefined : { scale: 0.94 }}
                transition={SPRING_TAP}
                aria-label="Buka aplikasi Sonara"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center"
              >
                <SonaraSquircle size={40} />
              </motion.button>

              <motion.button
                type="button"
                onClick={onOpenControlCenter}
                whileTap={shouldReduce ? undefined : { scale: 0.94 }}
                transition={SPRING_TAP}
                aria-label="Buka Control Center"
                className="flex h-[44px] w-[44px] items-center justify-center rounded-[13px] border border-white/20 bg-white/[0.10] text-white transition-colors hover:bg-white/[0.18]"
              >
                <SlidersHorizontal className="h-4 w-4" strokeWidth={1.5} />
              </motion.button>

              <motion.button
                type="button"
                onClick={onCycleWallpaper}
                whileTap={shouldReduce ? undefined : { scale: 0.94 }}
                transition={SPRING_TAP}
                aria-label={`Ganti wallpaper (${wallpaper.name})`}
                className="flex h-[44px] w-[44px] items-center justify-center rounded-[13px] border border-white/20 bg-white/[0.10] text-white transition-colors hover:bg-white/[0.18]"
              >
                <Layers className="h-4 w-4 text-[#F6EFE6]" strokeWidth={1.5} />
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DynamicIsland({
  track,
  isPlaying,
  progress,
  expandedCard,
  onToggleExpand,
  onCollapse,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onSeek,
  onOpenNowPlaying,
  onOpenSonara,
}: {
  track: SonaraTrack;
  isPlaying: boolean;
  progress: number;
  expandedCard: boolean;
  onToggleExpand: () => void;
  onCollapse: () => void;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onSeek: (progress: number) => void;
  onOpenNowPlaying: () => void;
  onOpenSonara: () => void;
}) {
  const shouldReduce = useReducedMotion();
  const showActive = isPlaying || expandedCard;
  const elapsed = (progress / 100) * track.duration;
  const glowRgb = hexToRgb(track.accentColor);
  const ambientGlowStyle = expandedCard
    ? {
        transformOrigin: "50% 0%",
        boxShadow: `0 12px 32px -8px rgba(0,0,0,0.65), 0 0 24px -4px rgba(${glowRgb}, 0.28)`,
      }
    : isPlaying
      ? {
          transformOrigin: "50% 0%",
          borderColor: `rgba(${glowRgb}, 0.42)`,
          boxShadow: `0 0 16px -2px rgba(${glowRgb}, 0.36), inset 0 1px 0 rgba(255,255,255,0.16)`,
        }
      : { transformOrigin: "50% 0%" };

  return (
    <>
      <AnimatePresence>
        {expandedCard && (
          <motion.button
            type="button"
            aria-label="Tutup kartu Dynamic Island"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduce ? 0 : 0.2 }}
            onClick={onCollapse}
            className="absolute inset-0 z-30 bg-black/45 backdrop-blur-[2px]"
          />
        )}
      </AnimatePresence>

      <div
        className={`pointer-events-none absolute inset-x-0 top-[9px] z-40 ${
          expandedCard
            ? "flex justify-center"
            : "grid grid-cols-[44px_1fr_52px] items-center px-3 sm:px-4"
        }`}
      >
        <motion.div
          layout
          transition={shouldReduce ? { duration: 0 } : ISLAND_SPRING}
          style={ambientGlowStyle}
          className={`pointer-events-auto relative overflow-hidden border text-white ${
            expandedCard
              ? "w-[254px] rounded-[34px] border-white/[0.12] border-t-white/35 bg-[#090A0F]/94 px-4 py-3.5 backdrop-blur-2xl sm:w-[278px]"
              : showActive
                ? "col-start-2 mx-auto flex h-[28px] w-full max-w-[144px] items-center justify-between gap-1.5 rounded-full border-white/15 bg-black px-1.5 sm:max-w-[168px]"
                : "col-start-2 mx-auto flex h-[26px] w-[92px] items-center justify-end rounded-full border-white/[0.10] bg-black px-2.5"
          }`}
        >
          {expandedCard ? (
            <div className="relative space-y-2.5">
              <span
                aria-hidden
                className="pointer-events-none -inset-4 absolute rounded-[34px]"
                style={{
                  background: `radial-gradient(120% 70% at 15% 0%, rgba(${glowRgb}, 0.22), transparent 64%)`,
                }}
              />
              <div className="relative flex items-start gap-2.5">
                <button
                  type="button"
                  onClick={onCollapse}
                  aria-label="Ciutkan Dynamic Island"
                  className="relative h-[46px] w-[46px] shrink-0"
                >
                  <Image
                    src={track.cover}
                    alt=""
                    fill
                    sizes="46px"
                    aria-hidden
                    className="scale-110 rounded-2xl object-cover opacity-45 blur-md"
                  />
                  <span className="relative block h-full w-full overflow-hidden rounded-2xl border border-white/20 bg-[#16161A]">
                    <Image
                      src={track.cover}
                      alt={track.title}
                      fill
                      sizes="46px"
                      className="object-cover"
                    />
                  </span>
                </button>
                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="line-clamp-2 text-[10.5px] font-bold leading-tight text-white">
                    {track.title}
                  </p>
                  <p className="mt-0.5 truncate text-[8.5px] text-white/60">
                    {track.artist}
                  </p>
                </div>
                <Equalizer
                  active={isPlaying}
                  className="shrink-0 pt-1 text-[#CD8E88]"
                />
              </div>

              <div className="relative flex items-center gap-2">
                <span className="w-7 font-mono text-[7.5px] tabular-nums text-white/60">
                  {formatSonaraTime(elapsed)}
                </span>
                <div className="relative flex h-6 flex-1 items-center">
                  <div className="pointer-events-none h-[4px] w-full overflow-hidden rounded-full bg-white/15">
                    <div
                      className="h-full rounded-full bg-white"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={0.5}
                    value={progress}
                    onChange={(event) => onSeek(Number(event.target.value))}
                    aria-label="Progres lagu di Dynamic Island"
                    className="absolute inset-0 h-6 w-full cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:h-2 [&::-moz-range-thumb]:w-2 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white [&::-webkit-slider-thumb]:h-2 [&::-webkit-slider-thumb]:w-2 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
                  />
                </div>
                <span className="w-7 text-right font-mono text-[7.5px] tabular-nums text-white/60">
                  {formatSonaraTime(track.duration)}
                </span>
              </div>

              <div className="relative flex items-center justify-between">
                <button
                  type="button"
                  onClick={onPrevTrack}
                  aria-label="Lagu sebelumnya"
                  className="flex h-11 w-11 items-center justify-center rounded-full text-white/85 transition-colors hover:text-white active:scale-90"
                >
                  <SonaraPrevIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onTogglePlay}
                  aria-label={isPlaying ? "Jeda lagu" : "Putar lagu"}
                  className="flex h-11 w-11 items-center justify-center active:scale-90"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black">
                    {isPlaying ? (
                      <SonaraPauseIcon className="h-4 w-4" />
                    ) : (
                      <SonaraPlayIcon className="ml-0.5 h-4 w-4" />
                    )}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onNextTrack}
                  aria-label="Lagu berikutnya"
                  className="flex h-11 w-11 items-center justify-center rounded-full text-white/85 transition-colors hover:text-white active:scale-90"
                >
                  <SonaraNextIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenNowPlaying}
                  aria-label="Buka Sonara Now Playing"
                  className="flex h-11 w-11 items-center justify-center active:scale-90"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/12 text-white transition-colors hover:bg-white/20">
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </span>
                </button>
              </div>
            </div>
          ) : showActive ? (
            <button
              type="button"
              onClick={onToggleExpand}
              aria-label={`Live Activity ${track.title}. Ketuk untuk memperluas`}
              className="flex h-full w-full items-center justify-between gap-1.5"
            >
              <span className="relative h-[18px] w-[18px] shrink-0 overflow-hidden rounded-[5px] bg-[#16161A]">
                <Image
                  src={track.cover}
                  alt=""
                  fill
                  sizes="18px"
                  className="object-cover"
                />
              </span>
              <span className="min-w-0 flex-1 truncate text-left text-[8.5px] font-semibold text-white/95">
                {track.title}
              </span>
              <Equalizer active={isPlaying} className="shrink-0 text-[#CD8E88]" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenSonara}
              aria-label="Buka pemutar Sonara"
              className="flex h-full w-full items-center justify-end"
            >
              <span
                aria-hidden
                className="relative flex h-3 w-3 items-center justify-center rounded-full bg-[#0B0D1E] ring-1 ring-white/[0.12]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[radial-gradient(circle_at_35%_35%,#60A5FA_0%,#312E81_65%,#090910_100%)] opacity-85" />
              </span>
            </button>
          )}
        </motion.div>
      </div>
    </>
  );
}

export default function MobileStage({
  selectedAppId,
  onSelectApp,
  highlighted = false,
}: MobileStageProps) {
  const shouldReduce = useReducedMotion();
  const allowGlare = useFinePointer();
  const { time, shortDate } = useClock();
  const activeApp =
    selectedAppId === "sonara" ? getMobileApp("sonara") : null;

  const [tracks, setTracks] = useState<SonaraTrack[]>(() => sonaraTracks);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [liveDuration, setLiveDuration] = useState<number | null>(null);
  const [volume, setVolume] = useState(72);
  const [brightness, setBrightness] = useState(92);
  const [eqMode, setEqMode] = useState<SonaraEqMode>("Flat");
  const [focusOn, setFocusOn] = useState(false);
  const [controlCenterOpen, setControlCenterOpen] = useState(false);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [islandExpanded, setIslandExpanded] = useState(false);
  const [wallpaperIdx, setWallpaperIdx] = useState(0);
  const [hudNotice, setHudNotice] = useState<string | null>(null);
  const [sonaraTab, setSonaraTab] = useState<SonaraTab>("beranda");
  const [sonaraView, setSonaraView] = useState<SonaraView>("tabs");

  const phoneStageRef = useRef<HTMLDivElement | null>(null);
  const ytMountRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const ytReadyRef = useRef(false);
  const loadedVideoIdRef = useRef<string | null>(null);
  const isPlayingRef = useRef(isPlaying);
  const volumeRef = useRef(volume);
  const nextTrackRef = useRef<() => void>(() => {});

  const { scrollYProgress: phoneScrollProgress } = useScroll({
    target: phoneStageRef,
    offset: ["start end", "end start"],
  });
  const smoothPhoneScroll = useSpring(phoneScrollProgress, SPRING_SCROLL_3D);
  const mobileBezelRotateY = useTransform(
    smoothPhoneScroll,
    [0, 0.5, 1],
    [-4, 0, 3]
  );
  const mobileGlareX = useTransform(smoothPhoneScroll, [0, 1], [-120, 120]);
  const mobileGlareOpacity = useTransform(
    smoothPhoneScroll,
    [0.08, 0.45, 0.85],
    [0, 0.72, 0]
  );

  const glareX = useMotionValue(50);
  const glareY = useMotionValue(25);
  const glareOpacityRaw = useMotionValue(0);
  const smoothGlareX = useSpring(glareX, { stiffness: 180, damping: 24 });
  const smoothGlareY = useSpring(glareY, { stiffness: 180, damping: 24 });
  const smoothGlareOpacity = useSpring(glareOpacityRaw, {
    stiffness: 200,
    damping: 26,
  });
  const glareBackground = useMotionTemplate`linear-gradient(125deg, transparent 22%, rgba(255,255,255,0.06) 44%, rgba(255,255,255,0.14) 50%, transparent 66%), radial-gradient(240px circle at ${smoothGlareX}% ${smoothGlareY}%, rgba(255,255,255,0.15), transparent 72%)`;

  const currentTrack = tracks[trackIndex] ?? sonaraTracks[0];
  const duration =
    liveDuration && liveDuration > 0 ? liveDuration : currentTrack.duration;
  const effectiveTrack: SonaraTrack =
    duration === currentTrack.duration
      ? currentTrack
      : { ...currentTrack, duration };
  const activeVideoId = currentTrack.youtubeVideoId ?? null;
  const activeVideoIdRef = useRef<string | null>(activeVideoId);
  const wallpaper = WALLPAPERS[wallpaperIdx];

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    volumeRef.current = volume;
    if (ytReadyRef.current && ytPlayerRef.current) {
      try {
        ytPlayerRef.current.setVolume(volume);
      } catch {
        // Ignore player transient errors
      }
    }
  }, [volume]);

  useEffect(() => {
    activeVideoIdRef.current = activeVideoId;
    setLiveDuration(null);
  }, [activeVideoId]);

  useEffect(() => {
    nextTrackRef.current = () => {
      setTrackIndex((value) => (value + 1) % tracks.length);
      setProgress(0);
      setLiveDuration(null);
      setHasStarted(true);
    };
  }, [tracks.length]);

  useEffect(() => {
    if (!hasStarted || ytPlayerRef.current || !ytMountRef.current) return;
    const initialVideoId = activeVideoIdRef.current;
    if (!initialVideoId) return;

    let cancelled = false;
    ensureYouTubeIframeApi().then(() => {
      if (cancelled || ytPlayerRef.current || !ytMountRef.current) return;
      const YT = (window as YTWindow).YT;
      if (!YT?.Player) return;

      loadedVideoIdRef.current = initialVideoId;
      ytPlayerRef.current = new YT.Player(ytMountRef.current, {
        width: 200,
        height: 200,
        videoId: initialVideoId,
        playerVars: {
          autoplay: isPlayingRef.current ? 1 : 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            if (cancelled) return;
            ytReadyRef.current = true;
            event.target.setVolume(volumeRef.current);
            const targetId = activeVideoIdRef.current;
            if (targetId && targetId !== loadedVideoIdRef.current) {
              loadedVideoIdRef.current = targetId;
              if (isPlayingRef.current) {
                event.target.loadVideoById({ videoId: targetId, startSeconds: 0 });
              } else {
                event.target.cueVideoById({ videoId: targetId, startSeconds: 0 });
              }
            } else if (isPlayingRef.current) {
              event.target.playVideo();
            }
          },
          onStateChange: (event) => {
            if (cancelled) return;
            if (event.data === 0) {
              nextTrackRef.current();
            } else if (event.data === 1) {
              const dur = event.target.getDuration?.() ?? 0;
              if (dur > 0 && Number.isFinite(dur)) {
                setLiveDuration(Math.round(dur));
              }
            }
          },
          onError: () => {
            // Keep visual player responsive if a video cannot be embedded
          },
        },
      });
    });

    return () => {
      cancelled = true;
    };
  }, [hasStarted]);

  useEffect(() => {
    return () => {
      ytReadyRef.current = false;
      try {
        ytPlayerRef.current?.destroy();
      } catch {
        // Ignore cleanup errors
      }
      ytPlayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!ytReadyRef.current || !ytPlayerRef.current || !activeVideoId) return;
    if (loadedVideoIdRef.current === activeVideoId) return;
    loadedVideoIdRef.current = activeVideoId;
    try {
      if (isPlayingRef.current) {
        ytPlayerRef.current.loadVideoById({
          videoId: activeVideoId,
          startSeconds: 0,
        });
      } else {
        ytPlayerRef.current.cueVideoById({
          videoId: activeVideoId,
          startSeconds: 0,
        });
      }
    } catch {
      // Ignore transient player state error
    }
  }, [activeVideoId]);

  useEffect(() => {
    if (!ytReadyRef.current || !ytPlayerRef.current) return;
    try {
      if (isPlaying) {
        ytPlayerRef.current.playVideo();
      } else {
        ytPlayerRef.current.pauseVideo();
      }
    } catch {
      // Ignore transient player state error
    }
  }, [isPlaying]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      const player = ytPlayerRef.current;
      if (ytReadyRef.current && player && player.getPlayerState?.() === 1) {
        const cur = player.getCurrentTime?.() ?? 0;
        const dur = player.getDuration?.() ?? 0;
        if (dur > 0 && Number.isFinite(dur)) {
          setLiveDuration(Math.round(dur));
          setProgress(Math.min(100, (cur / dur) * 100));
          return;
        }
      }
      setProgress((value) => Math.min(100, value + (100 / duration) * 0.4));
    }, 400);
    return () => window.clearInterval(timer);
  }, [duration, isPlaying]);

  useEffect(() => {
    if (progress < 100) return;
    setTrackIndex((value) => (value + 1) % tracks.length);
    setProgress(0);
    setLiveDuration(null);
  }, [progress, tracks.length]);

  useEffect(() => {
    if (!hudNotice) return;
    const timer = window.setTimeout(() => setHudNotice(null), 1600);
    return () => window.clearTimeout(timer);
  }, [hudNotice]);

  const togglePlay = () => {
    setHasStarted(true);
    setIsPlaying((value) => !value);
  };

  const selectTrack = (index: number) => {
    setTrackIndex(index);
    setProgress(0);
    setLiveDuration(null);
    setHasStarted(true);
    setIsPlaying(true);
  };

  const selectOnlineTrack = (track: SonaraTrack) => {
    const existingIdx = tracks.findIndex((entry) => entry.id === track.id);
    if (existingIdx >= 0) {
      setTrackIndex(existingIdx);
    } else {
      const nextIdx = tracks.length;
      setTracks((prev) => [...prev, track]);
      setTrackIndex(nextIdx);
    }
    setProgress(0);
    setLiveDuration(null);
    setHasStarted(true);
    setIsPlaying(true);
  };

  const nextTrack = () => {
    setTrackIndex((value) => (value + 1) % tracks.length);
    setProgress(0);
    setLiveDuration(null);
    setHasStarted(true);
  };

  const previousTrack = () => {
    setTrackIndex((value) => (value - 1 + tracks.length) % tracks.length);
    setProgress(0);
    setLiveDuration(null);
    setHasStarted(true);
  };

  const handleSeek = (nextProgress: number) => {
    setProgress(nextProgress);
    const player = ytPlayerRef.current;
    if (ytReadyRef.current && player) {
      try {
        const dur = player.getDuration?.() || duration;
        player.seekTo((nextProgress / 100) * dur, true);
      } catch {
        // Ignore seek errors while loading
      }
    }
  };

  const cycleEqMode = () => {
    const idx = EQ_MODES.indexOf(eqMode);
    const next = EQ_MODES[(idx + 1) % EQ_MODES.length];
    setEqMode(next);
    setHudNotice(`EQ Audio: ${next}`);
  };

  const resetDemo = () => {
    setIsPlaying(false);
    setHasStarted(false);
    setTracks(sonaraTracks);
    setTrackIndex(0);
    setProgress(0);
    setLiveDuration(null);
    setBrightness(92);
    setVolume(72);
    setEqMode("Flat");
    setFocusOn(false);
    setWallpaperIdx(0);
    setIslandExpanded(false);
    setControlCenterOpen(false);
    setSpotlightOpen(false);
    setSonaraTab("beranda");
    setSonaraView("tabs");
    onSelectApp(null);
    if (ytReadyRef.current && ytPlayerRef.current) {
      try {
        ytPlayerRef.current.pauseVideo();
        const firstVid = sonaraTracks[0]?.youtubeVideoId;
        if (firstVid) {
          ytPlayerRef.current.cueVideoById({ videoId: firstVid, startSeconds: 0 });
          loadedVideoIdRef.current = firstVid;
        }
      } catch {
        // Ignore reset error
      }
    }
    setHudNotice("Demo direset ke setelan awal");
  };

  const openSonara = () => {
    setControlCenterOpen(false);
    setSpotlightOpen(false);
    setIslandExpanded(false);
    onSelectApp("sonara");
  };

  const openNowPlaying = () => {
    setControlCenterOpen(false);
    setSpotlightOpen(false);
    setIslandExpanded(false);
    onSelectApp("sonara");
    setSonaraView("now-playing");
  };

  const cycleWallpaper = () => {
    const nextIdx = (wallpaperIdx + 1) % WALLPAPERS.length;
    setWallpaperIdx(nextIdx);
    setHudNotice(`Wallpaper: ${WALLPAPERS[nextIdx].name}`);
  };

  const stepVolume = (delta: number) => {
    const next = Math.max(0, Math.min(100, volume + delta));
    setVolume(next);
    setHudNotice(`Volume ${next}%`);
  };

  const handleScreenMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!allowGlare || shouldReduce) return;
    const rect = event.currentTarget.getBoundingClientRect();
    glareX.set(((event.clientX - rect.left) / rect.width) * 100);
    glareY.set(((event.clientY - rect.top) / rect.height) * 100);
    glareOpacityRaw.set(1);
  };

  const handleScreenMouseLeave = () => {
    glareOpacityRaw.set(0);
  };

  return (
    <div
      ref={phoneStageRef}
      id="hero-phone"
      className="relative mx-auto w-full max-w-[340px] scroll-mt-28 select-none"
    >
      <motion.div
        onMouseMove={
          allowGlare && !shouldReduce ? handleScreenMouseMove : undefined
        }
        onMouseLeave={
          allowGlare && !shouldReduce ? handleScreenMouseLeave : undefined
        }
        style={
          !allowGlare && !shouldReduce
            ? { rotateY: mobileBezelRotateY, transformPerspective: 900 }
            : undefined
        }
        className="relative mx-auto w-[276px] min-[390px]:w-[296px] md:w-[276px] lg:w-[258px] xl:w-[274px] will-change-transform"
      >
        <AnimatePresence>
          {highlighted && !shouldReduce && (
            <motion.span
              aria-hidden
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{
                opacity: [0, 0.95, 0.4, 0],
                scale: [0.98, 1.025, 1.01, 1.03],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.25, ease: "easeOut" }}
              className="pointer-events-none absolute -inset-2 z-0 rounded-[58px] border-2 border-terracotta will-change-transform"
            />
          )}
        </AnimatePresence>
        <motion.button
          type="button"
          onClick={cycleWallpaper}
          whileTap={shouldReduce ? undefined : { x: 1.5 }}
          aria-label="Action Button: Ganti wallpaper"
          className="absolute -left-[4px] top-[90px] z-10 h-6 w-[4px] rounded-l-full bg-gradient-to-b from-[#6B6B72] to-[#343438]"
        />
        <motion.button
          type="button"
          onClick={() => stepVolume(10)}
          whileTap={shouldReduce ? undefined : { x: 1.5 }}
          aria-label="Naikkan volume"
          className="absolute -left-[4px] top-[128px] z-10 h-10 w-[4px] rounded-l-full bg-gradient-to-b from-[#6B6B72] to-[#343438]"
        />
        <motion.button
          type="button"
          onClick={() => stepVolume(-10)}
          whileTap={shouldReduce ? undefined : { x: 1.5 }}
          aria-label="Turunkan volume"
          className="absolute -left-[4px] top-[178px] z-10 h-10 w-[4px] rounded-l-full bg-gradient-to-b from-[#6B6B72] to-[#343438]"
        />
        <motion.button
          type="button"
          onClick={() => {
            if (activeApp) {
              onSelectApp(null);
            } else {
              setSpotlightOpen(false);
              setControlCenterOpen((v) => !v);
            }
          }}
          whileTap={shouldReduce ? undefined : { x: -1.5 }}
          aria-label="Tombol samping iPhone"
          className="absolute -right-[4px] top-[148px] z-10 h-14 w-[4px] rounded-r-full bg-gradient-to-b from-[#6B6B72] to-[#343438]"
        />

        <div className="relative rounded-[52px] border-[2px] border-[#3A3A3E] bg-[linear-gradient(145deg,#5A5A60_0%,#2A2A2E_28%,#18181B_62%,#424248_100%)] p-[2px]">
          <span
            aria-hidden
            className="pointer-events-none absolute -left-[2px] top-[62px] h-[3px] w-[3px] bg-[#161619]"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute -right-[2px] top-[62px] h-[3px] w-[3px] bg-[#161619]"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute -left-[2px] bottom-[62px] h-[3px] w-[3px] bg-[#161619]"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute -right-[2px] bottom-[62px] h-[3px] w-[3px] bg-[#161619]"
          />

          <div className="relative rounded-[48px] bg-[#09090B] p-[6px] ring-1 ring-white/15">
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-[48px] ring-1 ring-inset ring-white/10"
            />
            <div className="relative isolate aspect-[430/932] overflow-hidden rounded-[42px] bg-black">
              <StatusBar
                time={time}
                hidden={islandExpanded}
                onOpenControlCenter={() => {
                  setSpotlightOpen(false);
                  setControlCenterOpen(true);
                }}
              />
              <DynamicIsland
                track={effectiveTrack}
                isPlaying={isPlaying}
                progress={progress}
                expandedCard={islandExpanded}
                onToggleExpand={() => setIslandExpanded(true)}
                onCollapse={() => setIslandExpanded(false)}
                onTogglePlay={togglePlay}
                onPrevTrack={previousTrack}
                onNextTrack={nextTrack}
                onSeek={handleSeek}
                onOpenNowPlaying={openNowPlaying}
                onOpenSonara={openSonara}
              />

              <motion.div
                animate={{
                  scale: activeApp && !shouldReduce ? 0.96 : 1,
                  opacity: activeApp ? 0.55 : 1,
                }}
                transition={
                  shouldReduce
                    ? { duration: 0 }
                    : { duration: 0.4, ease: IOS_APP_EASE }
                }
                className="absolute inset-0"
              >
                <HomeScreen
                  onOpenSonara={openSonara}
                  onOpenControlCenter={() => {
                    setSpotlightOpen(false);
                    setControlCenterOpen(true);
                  }}
                  onOpenSpotlight={() => {
                    setControlCenterOpen(false);
                    setSpotlightOpen(true);
                  }}
                  onCycleWallpaper={cycleWallpaper}
                  wallpaper={wallpaper}
                  focusOn={focusOn}
                  islandExpanded={islandExpanded}
                  time={time}
                  shortDate={shortDate}
                />
              </motion.div>

              <AnimatePresence>
                {activeApp && (
                  <motion.div
                    key="sonara"
                    initial={{
                      opacity: 0,
                      scale: shouldReduce ? 1 : 0.24,
                      borderRadius: 16,
                    }}
                    animate={{ opacity: 1, scale: 1, borderRadius: 42 }}
                    exit={{
                      opacity: 0,
                      scale: shouldReduce ? 1 : 0.24,
                      borderRadius: 16,
                    }}
                    style={{ transformOrigin: "20% 54%" }}
                    transition={
                      shouldReduce
                        ? { duration: 0 }
                        : { duration: 0.4, ease: IOS_APP_EASE }
                    }
                    className="absolute inset-0 z-20 overflow-hidden bg-[#0A0A0C]"
                  >
                    <SonaraApp
                      tracks={tracks.map((entry, idx) =>
                        idx === trackIndex ? effectiveTrack : entry
                      )}
                      trackIndex={trackIndex}
                      isPlaying={isPlaying}
                      progress={progress}
                      hasStarted={hasStarted}
                      tab={sonaraTab}
                      view={sonaraView}
                      eqMode={eqMode}
                      volume={volume}
                      onVolumeChange={setVolume}
                      onTabChange={setSonaraTab}
                      onTogglePlay={togglePlay}
                      onSelectTrack={selectTrack}
                      onSelectOnlineTrack={selectOnlineTrack}
                      onNext={nextTrack}
                      onPrev={previousTrack}
                      onOpenNowPlaying={openNowPlaying}
                      onBackToTabs={() => setSonaraView("tabs")}
                      onToggleLyrics={() =>
                        setSonaraView((view) =>
                          view === "lyrics" ? "now-playing" : "lyrics"
                        )
                      }
                      onSeek={handleSeek}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <SpotlightOverlay
                open={spotlightOpen}
                wallpaperName={wallpaper.name}
                onClose={() => setSpotlightOpen(false)}
                onOpenSonara={openSonara}
                onOpenControlCenter={() => setControlCenterOpen(true)}
                onCycleWallpaper={cycleWallpaper}
              />

              <ControlCenterOverlay
                open={controlCenterOpen}
                brightness={brightness}
                volume={volume}
                eqMode={eqMode}
                focusOn={focusOn}
                track={effectiveTrack}
                isPlaying={isPlaying}
                wallpaperName={wallpaper.name}
                onClose={() => setControlCenterOpen(false)}
                onBrightnessChange={setBrightness}
                onVolumeChange={setVolume}
                onCycleEqMode={cycleEqMode}
                onToggleFocus={() => {
                  const next = !focusOn;
                  setFocusOn(next);
                  setHudNotice(
                    next ? "Jangan Ganggu: Aktif" : "Jangan Ganggu: Nonaktif"
                  );
                }}
                onPrevTrack={previousTrack}
                onTogglePlay={togglePlay}
                onNextTrack={nextTrack}
                onCycleWallpaper={cycleWallpaper}
                onOpenSonara={openSonara}
                onResetDemo={resetDemo}
              />

              <div
                aria-hidden
                className="pointer-events-none absolute left-0 top-0 -z-10 h-[200px] w-[200px] overflow-hidden opacity-0"
              >
                <div ref={ytMountRef} />
              </div>

              <AnimatePresence>
                {hudNotice && (
                  <motion.div
                    key={hudNotice}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18 }}
                    className="pointer-events-none absolute inset-x-0 top-12 z-50 flex justify-center"
                  >
                    <span
                      className={`rounded-full ${GLASS_CHROME} bg-black/75 px-3 py-1 text-[8.5px] font-semibold text-white`}
                    >
                      {hudNotice}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 z-40 bg-black transition-opacity duration-150"
                style={{ opacity: Math.max(0, (100 - brightness) / 130) }}
              />

              {allowGlare && !shouldReduce && (
                <motion.div
                  aria-hidden
                  style={{
                    background: glareBackground,
                    opacity: smoothGlareOpacity,
                  }}
                  className="pointer-events-none absolute inset-0 z-40"
                />
              )}

              {!allowGlare && !shouldReduce && (
                <motion.div
                  aria-hidden
                  style={{
                    x: mobileGlareX,
                    opacity: mobileGlareOpacity,
                  }}
                  className="pointer-events-none absolute inset-0 z-40 bg-[linear-gradient(122deg,transparent_28%,rgba(255,255,255,0.16)_48%,rgba(255,255,255,0.05)_56%,transparent_72%)] will-change-transform"
                />
              )}

              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-50 flex h-11 items-end justify-center pb-2">
                <button
                  type="button"
                  onClick={() => {
                    if (islandExpanded) {
                      setIslandExpanded(false);
                    } else if (spotlightOpen) {
                      setSpotlightOpen(false);
                    } else if (controlCenterOpen) {
                      setControlCenterOpen(false);
                    } else {
                      onSelectApp(null);
                    }
                  }}
                  aria-label="Kembali ke home screen"
                  className="pointer-events-auto flex h-11 w-36 items-center justify-center"
                >
                  <span className="h-1 w-32 rounded-full bg-white/85 transition-opacity hover:opacity-100" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="mt-3 flex min-h-[44px] flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-slate">
        <span>
          {activeApp
            ? "Ketuk garis bawah untuk kembali"
            : "Ketuk ikon Sonara atau status bar atas"}
        </span>
        {activeApp && (
          <button
            type="button"
            onClick={() => onSelectApp(null)}
            className="inline-flex min-h-[44px] items-center gap-1 px-1.5 font-medium text-ink transition-colors hover:text-terracotta"
          >
            Tutup
            <span aria-hidden>×</span>
          </button>
        )}
      </div>
    </div>
  );
}
