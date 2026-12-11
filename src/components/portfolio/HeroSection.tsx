"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  heroCoreStack,
  portfolioIdentity,
  telemetryStats,
} from "@/data/skills";
import {
  EDITORIAL_EASE,
  SPRING_SCROLL_3D,
  SPRING_TAP,
  SPRING_TILT,
  createStaggerContainer,
  editorialRise,
  maskedLineReveal,
  useFinePointer,
} from "@/lib/motion";
import Magnetic from "./Magnetic";
import MobileStage from "./MobileStage";

interface HeroSectionProps {
  selectedAppId: string | null;
  onSelectApp: (appId: string | null) => void;
  phoneHighlighted?: boolean;
}

const container = createStaggerContainer(0.08, 0.05);

function parseStatValue(raw: string) {
  const match = raw.match(/^(\d+)(.*)$/);
  if (!match) return { target: 0, suffix: raw, isNumeric: false };
  return {
    target: Number(match[1]),
    suffix: match[2],
    isNumeric: true,
  };
}

function AnimatedStatValue({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shouldReduce = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const { target, suffix, isNumeric } = parseStatValue(value);
  const [display, setDisplay] = useState(shouldReduce ? target : 0);
  const motionCount = useMotionValue(0);

  useEffect(() => {
    if (!isNumeric) return;
    if (shouldReduce) {
      setDisplay(target);
      return;
    }
    if (!inView) return;

    const controls = animate(motionCount, target, {
      duration: 1.05,
      ease: EDITORIAL_EASE,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [inView, isNumeric, motionCount, shouldReduce, target]);

  if (!isNumeric) {
    return <span>{value}</span>;
  }

  return (
    <span ref={ref} className="relative inline-block tabular-nums">
      <span aria-hidden className="invisible">
        {value}
      </span>
      <span className="absolute inset-0">
        {shouldReduce ? target : display}
        {suffix}
      </span>
    </span>
  );
}

function Telemetry({ className = "" }: { className?: string }) {
  return (
    <dl
      className={`grid grid-cols-3 divide-x divide-hairline border-y border-hairline ${className}`}
    >
      {telemetryStats.map((stat, index) => (
        <div key={stat.label} className={index === 0 ? "py-2.5 pr-3" : "px-3 py-2.5"}>
          <dt className="sr-only">{stat.label}</dt>
          <dd>
            <span className="block whitespace-nowrap font-display text-lg font-extrabold tracking-tight text-ink sm:text-xl">
              <AnimatedStatValue value={stat.value} />
            </span>
            <span className="mt-0.5 block text-xs font-medium leading-tight text-slate">
              {stat.label}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function CoreStackStrip({ className = "" }: { className?: string }) {
  return (
    <div className={`border-b border-hairline py-2.5 ${className}`}>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate">
        Core Stack
      </p>
      <p className="mt-1 text-xs font-medium leading-relaxed text-ink">
        {heroCoreStack.join(" • ")}
      </p>
    </div>
  );
}

const AVAILABILITY_PHRASES = [
  "Tersedia untuk proyek Web & Android",
  "Full-Stack Next.js, TypeScript & Laravel",
  "Native Android Kotlin & Jetpack Compose",
] as const;

const PROFILE_HIGHLIGHTS = [
  "SMKN 17 Jakarta (XII RPL)",
  "Fokus: Next.js, Laravel & Kotlin",
  "Lokasi: Jakarta Barat, ID",
  "Status: Terbuka untuk Proyek & Magang",
] as const;

function CylinderTextRoll() {
  const shouldReduce = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (shouldReduce) return;

    let timerId: number | null = null;

    const startCycle = () => {
      if (timerId !== null || document.hidden) return;
      timerId = window.setInterval(() => {
        if (!document.hidden) {
          setIndex((prev) => (prev + 1) % AVAILABILITY_PHRASES.length);
        }
      }, 3200);
    };

    const stopCycle = () => {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        stopCycle();
      } else {
        startCycle();
      }
    };

    startCycle();
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      stopCycle();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [shouldReduce]);

  return (
    <div
      style={shouldReduce ? undefined : { perspective: "600px" }}
      className="relative h-6 w-[250px] overflow-hidden sm:w-[275px]"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={AVAILABILITY_PHRASES[index]}
          initial={
            shouldReduce
              ? { opacity: 0 }
              : { rotateX: -85, y: 8, opacity: 0 }
          }
          animate={
            shouldReduce
              ? { opacity: 1 }
              : { rotateX: 0, y: 0, opacity: 1 }
          }
          exit={
            shouldReduce
              ? { opacity: 0 }
              : { rotateX: 85, y: -8, opacity: 0 }
          }
          transition={
            shouldReduce
              ? { duration: 0.15 }
              : { duration: 0.42, ease: EDITORIAL_EASE }
          }
          style={
            shouldReduce
              ? undefined
              : {
                  transformOrigin: "50% 50% -10px",
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                }
          }
          className="block truncate whitespace-nowrap text-xs font-medium leading-6 text-ink will-change-transform"
        >
          {AVAILABILITY_PHRASES[index]}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

function ProfilePortrait({
  heroProgress,
  allowScrollParallax,
}: {
  heroProgress: MotionValue<number>;
  allowScrollParallax: boolean;
}) {
  const [photoUnavailable, setPhotoUnavailable] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const shouldReduce = useReducedMotion();
  const allowMicroTilt = useFinePointer();
  const portraitRef = useRef<HTMLElement>(null);

  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);
  const spotOpacityRaw = useMotionValue(0);

  const rotateX = useSpring(tiltX, SPRING_TILT);
  const rotateY = useSpring(tiltY, SPRING_TILT);
  const spotOpacity = useSpring(spotOpacityRaw, { stiffness: 240, damping: 28 });
  const borderSpotlight = useMotionTemplate`radial-gradient(170px circle at ${spotX}% ${spotY}%, rgba(217,72,30,0.9), transparent 65%)`;
  const glassSheen = useMotionTemplate`linear-gradient(125deg, transparent 22%, rgba(255,255,255,0.09) 48%, transparent 72%), radial-gradient(180px circle at ${spotX}% ${spotY}%, rgba(255,255,255,0.09), transparent 70%)`;

  const scrollY = useTransform(heroProgress, [0, 1], [0, -18]);
  const scrollRx = useTransform(heroProgress, [0, 1], [0, 5]);
  const scrollRy = useTransform(heroProgress, [0, 1], [0, -3]);

  const { scrollYProgress: mobilePortraitProgress } = useScroll({
    target: portraitRef,
    offset: ["start 96%", "end 15%"],
  });
  const smoothMobilePortrait = useSpring(
    mobilePortraitProgress,
    SPRING_SCROLL_3D
  );
  const mobilePortraitRx = useTransform(
    smoothMobilePortrait,
    [0, 0.42, 0.72, 1],
    [16, 0, 0, -8]
  );
  const mobilePortraitRy = useTransform(
    smoothMobilePortrait,
    [0, 0.42, 0.72, 1],
    [-6, 0, 0, 4]
  );
  const mobilePortraitScale = useTransform(
    smoothMobilePortrait,
    [0, 0.42, 0.72, 1],
    [0.92, 1, 1, 0.96]
  );

  const combinedRx = useTransform(
    [rotateX, scrollRx, mobilePortraitRx],
    ([ptr, scr, mob]) =>
      allowScrollParallax
        ? (allowMicroTilt && !shouldReduce ? (ptr as number) : 0) +
          (shouldReduce ? 0 : (scr as number))
        : shouldReduce
          ? 0
          : (mob as number)
  );
  const combinedRy = useTransform(
    [rotateY, scrollRy, mobilePortraitRy],
    ([ptr, scr, mob]) =>
      allowScrollParallax
        ? (allowMicroTilt && !shouldReduce ? (ptr as number) : 0) +
          (shouldReduce ? 0 : (scr as number))
        : shouldReduce
          ? 0
          : (mob as number)
  );

  const handleMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    if (!allowMicroTilt || shouldReduce) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    tiltY.set(nx * 12);
    tiltX.set(-ny * 12);
    spotX.set(((event.clientX - rect.left) / rect.width) * 100);
    spotY.set(((event.clientY - rect.top) / rect.height) * 100);
    spotOpacityRaw.set(1);
  };

  const handleMouseLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
    spotOpacityRaw.set(0);
  };

  return (
    <figure
      ref={portraitRef}
      className="mx-auto w-full max-w-[260px] lg:max-w-[244px] xl:max-w-[258px]"
    >
      <motion.div
        onMouseMove={
          allowMicroTilt && !shouldReduce ? handleMouseMove : undefined
        }
        onMouseLeave={
          allowMicroTilt && !shouldReduce ? handleMouseLeave : undefined
        }
        style={
          shouldReduce
            ? undefined
            : {
                y: allowScrollParallax ? scrollY : 0,
                scale: allowScrollParallax ? 1 : mobilePortraitScale,
                rotateX: combinedRx,
                rotateY: combinedRy,
                transformPerspective: allowScrollParallax ? 1000 : 850,
                transformStyle: "preserve-3d",
              }
        }
        className="relative aspect-[4/5] w-full will-change-transform"
      >
        <div
          role="button"
          tabIndex={0}
          aria-pressed={isFlipped}
          aria-label={
            isFlipped
              ? "Tampilkan sisi depan kartu identitas"
              : "Balik kartu untuk melihat profil singkat"
          }
          onClick={() => setIsFlipped((prev) => !prev)}
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget) return;
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              setIsFlipped((prev) => !prev);
            }
          }}
          style={shouldReduce ? undefined : { perspective: "1000px" }}
          className="relative h-full w-full cursor-pointer select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta"
        >
          <motion.div
            animate={
              shouldReduce
                ? { opacity: 1 }
                : { rotateY: isFlipped ? 180 : 0 }
            }
            transition={
              shouldReduce
                ? { duration: 0.15 }
                : { type: "spring", stiffness: 260, damping: 24, mass: 0.8 }
            }
            style={shouldReduce ? undefined : { transformStyle: "preserve-3d" }}
            className="relative h-full w-full will-change-transform"
          >
            <div
              aria-hidden={isFlipped}
              style={
                shouldReduce
                  ? {
                      opacity: isFlipped ? 0 : 1,
                      transition: "opacity 150ms ease",
                    }
                  : {
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      transform: "translateZ(1px)",
                    }
              }
              className={`absolute inset-0 overflow-hidden border border-ink bg-[#141414] ${
                isFlipped ? "pointer-events-none" : ""
              }`}
            >
              {allowMicroTilt && !shouldReduce && (
                <>
                  <motion.span
                    aria-hidden
                    style={{
                      background: borderSpotlight,
                      opacity: spotOpacity,
                      padding: "1px",
                      WebkitMask:
                        "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                      WebkitMaskComposite: "xor",
                      maskComposite: "exclude",
                    }}
                    className="pointer-events-none absolute inset-0 z-20"
                  />
                  <motion.span
                    aria-hidden
                    style={{
                      background: glassSheen,
                      opacity: spotOpacity,
                    }}
                    className="pointer-events-none absolute inset-0 z-10"
                  />
                </>
              )}

              <span className="pointer-events-none absolute right-2.5 top-2.5 z-20 border border-white/15 bg-black/55 px-2 py-1 font-mono text-[10px] font-medium text-white/85">
                Ketuk untuk balik ↻
              </span>

              <div aria-hidden className="absolute inset-0">
                <div
                  className="absolute inset-0 opacity-[0.08]"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, #F4F3EF 1px, transparent 1px), linear-gradient(to bottom, #F4F3EF 1px, transparent 1px)",
                    backgroundSize: "28px 28px",
                  }}
                />
                <div className="absolute inset-0 flex items-center justify-center pb-10">
                  <span
                    className="font-display text-[8.5rem] font-extrabold leading-none tracking-tighter text-transparent"
                    style={{ WebkitTextStroke: "1.4px rgba(244,243,239,0.82)" }}
                  >
                    R
                  </span>
                  <span className="absolute h-[2px] w-14 translate-x-10 translate-y-10 bg-terracotta" />
                </div>
              </div>

              {!photoUnavailable && (
                <Image
                  src={portfolioIdentity.profileImage}
                  alt={`Foto profil ${portfolioIdentity.fullName}`}
                  fill
                  sizes="(min-width: 1024px) 258px, 260px"
                  onError={() => setPhotoUnavailable(true)}
                  className="object-cover"
                />
              )}

              <figcaption className="absolute inset-x-0 bottom-0 z-10 border-t border-white/15 bg-ink px-3.5 py-2.5 text-canvas">
                <p className="truncate text-xs font-bold leading-tight">
                  {portfolioIdentity.fullName}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-white/65">
                  {portfolioIdentity.location}
                </p>
              </figcaption>
            </div>

            <div
              aria-hidden={!isFlipped}
              style={
                shouldReduce
                  ? {
                      opacity: isFlipped ? 1 : 0,
                      transition: "opacity 150ms ease",
                    }
                  : {
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      transform: "rotateY(180deg) translateZ(1px)",
                    }
              }
              className={`absolute inset-0 flex h-full w-full flex-col justify-between overflow-hidden border border-white/15 bg-[#121212] p-5 text-white ${
                !isFlipped ? "pointer-events-none" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-2.5">
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-terracotta">
                  PROFIL SINGKAT
                </span>
                <span aria-hidden className="font-mono text-xs text-white/75">
                  ↺
                </span>
              </div>

              <ul className="space-y-2 text-[11px] leading-snug text-white/85">
                {PROFILE_HIGHLIGHTS.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 border-b border-white/[0.08] pb-1.5 last:border-b-0 last:pb-0"
                  >
                    <span
                      aria-hidden
                      className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-terracotta"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="#proyek"
                tabIndex={isFlipped ? 0 : -1}
                onClick={(event) => event.stopPropagation()}
                className="inline-flex min-h-[40px] items-center justify-between border border-white/20 bg-white/[0.05] px-3 text-xs font-semibold text-white transition-colors hover:border-terracotta hover:text-terracotta"
              >
                <span>Lihat Proyek</span>
                <span aria-hidden>↓</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </figure>
  );
}

export default function HeroSection({
  selectedAppId,
  onSelectApp,
  phoneHighlighted = false,
}: HeroSectionProps) {
  const shouldReduce = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const [allowParallax, setAllowParallax] = useState(false);
  const [phoneEngaged, setPhoneEngaged] = useState(false);
  const allowTilt = useFinePointer();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const smoothHeroScroll = useSpring(scrollYProgress, SPRING_SCROLL_3D);
  const middleLineY = useTransform(smoothHeroScroll, [0, 1], [0, -14]);
  const middleLineRx = useTransform(smoothHeroScroll, [0, 1], [0, 8]);
  const middleLineScale = useTransform(smoothHeroScroll, [0, 1], [1, 0.98]);
  const phoneScrollY = useTransform(scrollYProgress, [0, 1], [0, -26]);
  const phoneScrollPitch = useTransform(scrollYProgress, [0, 1], [0, 4.5]);
  const mobilePhoneScrollY = useTransform(smoothHeroScroll, [0, 1], [0, -14]);
  const mobilePhoneScrollRx = useTransform(smoothHeroScroll, [0, 1], [0, -10]);
  const mobilePhoneScrollScale = useTransform(
    smoothHeroScroll,
    [0, 1],
    [1, 0.95]
  );
  const phoneRestAngleY = useSpring(
    allowParallax && !phoneEngaged && !selectedAppId && !shouldReduce ? -6 : 0,
    SPRING_TILT
  );
  const phoneScrollAngleY = useTransform(
    [scrollYProgress, phoneRestAngleY],
    ([prog, base]) => (base as number) * (1 - Math.min(1, (prog as number) / 0.28))
  );

  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, SPRING_TILT);
  const rotateY = useSpring(tiltY, SPRING_TILT);
  const combinedRotateX = useTransform(
    [rotateX, phoneScrollPitch],
    ([pointerRx, scrollPitch]) =>
      (pointerRx as number) +
      (allowParallax && !shouldReduce ? (scrollPitch as number) : 0)
  );
  const combinedRotateY = useTransform(
    [rotateY, phoneScrollAngleY],
    ([pointerRy, scrollRy]) =>
      (allowTilt && !shouldReduce ? (pointerRy as number) : 0) +
      (allowParallax && !shouldReduce ? (scrollRy as number) : 0)
  );

  const handleTiltMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!allowTilt || shouldReduce) return;
    if (!phoneEngaged) setPhoneEngaged(true);
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    tiltY.set(x * 12);
    tiltX.set(-y * 10);
  };

  const resetTilt = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const update = () => setAllowParallax(desktopQuery.matches);
    update();
    desktopQuery.addEventListener("change", update);
    return () => desktopQuery.removeEventListener("change", update);
  }, []);

  return (
    <section
      ref={heroRef}
      id="home"
      className="relative scroll-mt-24 overflow-x-clip border-b border-hairline"
    >
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-3.5 sm:px-6 sm:pb-10 sm:pt-4 lg:px-8 lg:pb-7 lg:pt-4">
        <motion.div
          variants={container}
          initial={shouldReduce ? false : "hidden"}
          animate="visible"
        >
          <motion.div
            variants={editorialRise}
            className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 border-b border-ink pb-2.5 text-xs font-medium text-slate"
          >
            <p className="text-ink">
              {portfolioIdentity.fullName}
              <span className="mx-2 text-hairline">·</span>
              <span className="text-slate">{portfolioIdentity.location}</span>
            </p>
            <div className="flex items-center gap-2 text-ink">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-terracotta opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-terracotta" />
              </span>
              <CylinderTextRoll />
            </div>
          </motion.div>

          <div className="mt-4 grid grid-cols-1 gap-7 md:grid-cols-2 md:items-start lg:mt-5 lg:grid-cols-[minmax(0,0.96fr)_minmax(0,0.72fr)_minmax(0,0.92fr)] lg:gap-x-7 xl:gap-x-10">
            <h1
              className="order-1 font-display text-[clamp(2.65rem,5.2vw,4.75rem)] font-extrabold uppercase leading-[0.94] tracking-[-0.055em] text-ink md:col-span-2 lg:col-span-2 lg:col-start-1 lg:row-start-1 lg:border-b lg:border-hairline lg:pb-4"
              aria-label="Full-Stack Web and Mobile Developer"
            >
              <span className="block overflow-hidden pb-[0.03em]">
                <motion.span
                  custom={0}
                  variants={maskedLineReveal}
                  initial={shouldReduce ? false : "hidden"}
                  animate="visible"
                  className="block"
                >
                  Full-Stack
                </motion.span>
              </span>
              <motion.span
                style={
                  shouldReduce
                    ? undefined
                    : {
                        y: middleLineY,
                        rotateX: middleLineRx,
                        scale: middleLineScale,
                        transformPerspective: 850,
                      }
                }
                className="block overflow-hidden pb-[0.03em] will-change-transform"
              >
                <motion.span
                  custom={1}
                  variants={maskedLineReveal}
                  initial={shouldReduce ? false : "hidden"}
                  animate="visible"
                  className="flex flex-wrap items-baseline gap-x-[0.18em]"
                >
                  <span>Web</span>
                  <span className="text-stroke-ink">&amp;</span>
                  <span>Mobile</span>
                </motion.span>
              </motion.span>
              <span className="block overflow-hidden pb-[0.03em]">
                <motion.span
                  custom={2}
                  variants={maskedLineReveal}
                  initial={shouldReduce ? false : "hidden"}
                  animate="visible"
                  className="block"
                >
                  Developer
                </motion.span>
              </span>
            </h1>

            <motion.div
              variants={editorialRise}
              className="order-3 md:col-start-1 md:row-start-2 lg:col-start-1 lg:row-start-2 lg:pt-1"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-terracotta">
                Tentang Saya
              </p>

              <p className="mt-2 max-w-md text-[14.5px] leading-relaxed text-slate sm:text-[15px]">
                {portfolioIdentity.shortBio}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Magnetic maxOffset={4}>
                  <motion.div
                    whileHover={
                      shouldReduce ? undefined : { y: -1.5, rotateX: 4 }
                    }
                    whileTap={
                      shouldReduce
                        ? undefined
                        : { y: 2, rotateX: -6, scale: 0.985 }
                    }
                    style={
                      shouldReduce ? undefined : { transformPerspective: 500 }
                    }
                    transition={{ type: "spring", stiffness: 500, damping: 28 }}
                    className="will-change-transform"
                  >
                    <Link
                      href="#proyek"
                      className="group/cta inline-flex min-h-[44px] items-center justify-center gap-2 border border-ink border-b-[3px] border-b-[#000000] bg-ink px-5 text-xs font-semibold uppercase tracking-wide text-canvas transition-colors hover:bg-[#2A2A2A]"
                    >
                      Lihat Proyek
                      <span
                        aria-hidden
                        className="inline-block transition-transform duration-200 group-hover/cta:translate-x-0.5 group-hover/cta:translate-y-0.5"
                      >
                        ↘
                      </span>
                    </Link>
                  </motion.div>
                </Magnetic>
                <motion.div
                  whileHover={
                    shouldReduce ? undefined : { y: -1.5, rotateX: 4 }
                  }
                  whileTap={
                    shouldReduce
                      ? undefined
                      : { y: 2, rotateX: -6, scale: 0.985 }
                  }
                  style={
                    shouldReduce ? undefined : { transformPerspective: 500 }
                  }
                  transition={{ type: "spring", stiffness: 500, damping: 28 }}
                  className="will-change-transform"
                >
                  <Link
                    href="#kontak"
                    className="inline-flex min-h-[44px] items-center justify-center border border-ink border-b-[3px] border-b-ink/40 bg-transparent px-5 text-xs font-semibold uppercase tracking-wide text-ink transition-colors hover:bg-ink hover:text-canvas"
                  >
                    Kontak
                  </Link>
                </motion.div>
              </div>

              <Telemetry className="mt-5" />
              <CoreStackStrip />

              <p className="mt-3 flex items-center gap-2 text-xs text-slate">
                <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
                Tersedia untuk kolaborasi dan magang
              </p>
            </motion.div>

            <motion.div
              variants={editorialRise}
              className="order-4 md:col-start-1 md:row-start-3 lg:col-start-2 lg:row-start-2 lg:pt-1"
            >
              <ProfilePortrait
                heroProgress={scrollYProgress}
                allowScrollParallax={allowParallax}
              />
            </motion.div>

            <motion.div
              variants={editorialRise}
              style={{
                y: shouldReduce
                  ? 0
                  : allowParallax
                    ? phoneScrollY
                    : mobilePhoneScrollY,
              }}
              className="order-2 flex flex-col items-center md:col-start-2 md:row-start-2 md:row-span-2 lg:col-start-3 lg:row-start-1 lg:row-span-2 lg:items-end"
            >
              <motion.div
                onMouseMove={
                  allowTilt && !shouldReduce ? handleTiltMove : undefined
                }
                onMouseLeave={
                  allowTilt && !shouldReduce ? resetTilt : undefined
                }
                onPointerDown={() => {
                  if (!phoneEngaged) setPhoneEngaged(true);
                }}
                style={{
                  rotateX: shouldReduce
                    ? 0
                    : allowParallax
                      ? allowTilt
                        ? combinedRotateX
                        : phoneScrollPitch
                      : mobilePhoneScrollRx,
                  rotateY:
                    (allowTilt || allowParallax) && !shouldReduce
                      ? combinedRotateY
                      : 0,
                  scale: shouldReduce || allowParallax ? 1 : mobilePhoneScrollScale,
                  transformPerspective: allowParallax ? 1200 : 850,
                }}
                className="relative will-change-transform"
              >
                <span
                  aria-hidden
                  className="absolute -left-5 top-20 hidden h-24 w-12 border border-hairline lg:block"
                />
                <span
                  aria-hidden
                  className="absolute -right-3 bottom-24 hidden h-px w-10 bg-hairline lg:block"
                />
                <span
                  aria-hidden
                  className="absolute -right-3 bottom-[92px] hidden h-1.5 w-1.5 rotate-45 bg-terracotta lg:block"
                />
                <MobileStage
                  selectedAppId={selectedAppId}
                  onSelectApp={onSelectApp}
                  highlighted={phoneHighlighted}
                />
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
