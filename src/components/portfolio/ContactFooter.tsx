"use client";

import { useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type Variants,
} from "framer-motion";
import { portfolioIdentity } from "@/data/skills";
import {
  EDITORIAL_EASE,
  SPRING_TAP,
  SPRING_TILT,
  VIEWPORT_ONCE,
  createStaggerContainer,
  useFinePointer,
  useMediaMinWidth,
} from "@/lib/motion";
import Magnetic from "./Magnetic";
import Scroll3DStage, { ScrollHairlineRule } from "./Scroll3DStage";

const titleContainer = createStaggerContainer(0.08);

const titleLine: Variants = {
  hidden: { y: "110%" },
  visible: {
    y: "0%",
    transition: { duration: 0.65, ease: EDITORIAL_EASE },
  },
};

export default function ContactFooter() {
  const [copied, setCopied] = useState(false);
  const shouldReduce = useReducedMotion();
  const allowMicroTilt = useFinePointer();
  const isTabletOrDesktop = useMediaMinWidth(768);

  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, SPRING_TILT);
  const rotateY = useSpring(tiltY, SPRING_TILT);

  const handleCardMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!allowMicroTilt || shouldReduce) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    tiltY.set(nx * 3);
    tiltX.set(-ny * 3);
  };

  const handleCardLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(portfolioIdentity.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const gmailWebComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${portfolioIdentity.email}`;

  const handleEmailLinkClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      typeof navigator !== "undefined" &&
      /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent)
    ) {
      event.preventDefault();
      window.location.href = `mailto:${portfolioIdentity.email}`;
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer
      id="kontak"
      className="relative z-10 scroll-mt-24 overflow-clip bg-[#0F0F0F] pb-12 pt-16 text-canvas sm:pb-14 sm:pt-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollHairlineRule className="bg-white/30" />
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 text-xs font-medium text-white/65">
          <p className="text-white">Kontak</p>
          <p>{portfolioIdentity.location}</p>
        </div>

        <div className="mt-9 grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-16">
          <Scroll3DStage
            settleAtBottom
            perspective={780}
            transformOrigin="50% 100%"
            clipX={false}
            keyframes={[0, 0.5, 0.72, 1]}
            rotateX={[24, 0, 0]}
            scale={[0.9, 1, 1]}
            y={[0, 0, 0]}
            opacity={[0.55, 1, 1]}
          >
            <div>
              <motion.h2
                variants={titleContainer}
                initial={shouldReduce ? false : "hidden"}
                whileInView="visible"
                viewport={VIEWPORT_ONCE}
                className="font-display text-[clamp(2.8rem,6.5vw,5.5rem)] font-extrabold leading-[0.86] tracking-[-0.055em] text-canvas"
              >
                <span className="block overflow-hidden pb-[0.04em]">
                  <motion.span variants={titleLine} className="block">
                    Mari
                  </motion.span>
                </span>
                <span className="block overflow-hidden pb-[0.04em]">
                  <motion.span
                    variants={titleLine}
                    className="block text-transparent"
                    style={{ WebkitTextStroke: "1.4px rgba(244,243,239,0.72)" }}
                  >
                    berkarya.
                  </motion.span>
                </span>
              </motion.h2>

              <p className="mt-6 max-w-md text-[15px] leading-relaxed text-white/75 sm:text-base">
                Punya ide website, aplikasi Android, atau sekadar ingin berdiskusi
                soal produk? Kirim pesan dan mari mulai dari hal kecil.
              </p>

              <a
                href={gmailWebComposeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleEmailLinkClick}
                className="group relative mt-7 inline-flex min-h-[44px] max-w-full items-center gap-3 border-b border-white/30 pb-2 font-display text-base font-bold tracking-tight text-canvas transition-colors hover:text-terracotta sm:text-lg"
              >
                <span className="truncate">{portfolioIdentity.email}</span>
                <span
                  aria-hidden
                  className="shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-1"
                >
                  ↗
                </span>
                <span
                  aria-hidden
                  className="absolute -bottom-px left-0 h-[1.5px] w-full origin-left scale-x-0 bg-terracotta transition-transform duration-300 group-hover:scale-x-100"
                />
              </a>

              <div className="mt-7 flex flex-wrap gap-2 text-[11px] sm:items-center sm:gap-x-5 sm:gap-y-2 sm:text-xs sm:text-white/60">
                <span className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[11px] text-white/80 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:text-xs sm:text-white/85">
                  <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
                  Tersedia untuk proyek Web &amp; Android
                </span>
                <span className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[11px] text-white/80 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:text-xs sm:text-white/60">
                  {portfolioIdentity.school}
                </span>
                <span className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[11px] text-white/80 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:text-xs sm:text-white/60">
                  {portfolioIdentity.major}
                </span>
              </div>
            </div>
          </Scroll3DStage>

          <Scroll3DStage
            settleAtBottom
            perspective={780}
            transformOrigin="50% 100%"
            clipX={false}
            keyframes={[0, 0.5, 0.72, 1]}
            rotateX={[24, 0, 0]}
            rotateY={isTabletOrDesktop ? [10, 0, 0] : [0, 0, 0]}
            rotateZ={isTabletOrDesktop ? [0, 0, 0] : [2, 0, 0]}
            scale={[0.9, 1, 1]}
            y={[0, 0, 0]}
            opacity={[0.55, 1, 1]}
            sheen
            className="w-full"
          >
            <motion.div
              onMouseMove={
                allowMicroTilt && !shouldReduce ? handleCardMove : undefined
              }
              onMouseLeave={
                allowMicroTilt && !shouldReduce ? handleCardLeave : undefined
              }
              style={
                allowMicroTilt && !shouldReduce
                  ? { rotateX, rotateY, transformPerspective: 1000 }
                  : undefined
              }
              className="w-full bg-white text-ink will-change-transform"
            >
            <div className="flex items-center justify-between border-b border-[#E5E4E0] px-5 py-3 text-xs font-medium text-slate">
              <span>Hubungi Langsung</span>
              <span>Siap Berdiskusi</span>
            </div>

            <div className="divide-y divide-[#E5E4E0] px-5">
              <div className="flex items-center justify-between gap-3 py-4">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-slate">
                    Email
                  </p>
                  <a
                    href={gmailWebComposeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleEmailLinkClick}
                    className="mt-0.5 flex min-h-[44px] items-center truncate text-sm font-bold text-ink transition-colors hover:text-terracotta"
                  >
                    {portfolioIdentity.email}
                  </a>
                </div>
                <Magnetic maxOffset={4}>
                  <motion.button
                    type="button"
                    onClick={handleCopyEmail}
                    animate={
                      copied && !shouldReduce
                        ? { scale: [1, 1.06, 1] }
                        : { scale: 1 }
                    }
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
                    className={`inline-flex min-h-[44px] shrink-0 items-center border border-b-[3px] px-3.5 text-xs font-semibold transition-colors will-change-transform ${
                      copied
                        ? "border-terracotta border-b-terracotta bg-terracotta/10 text-terracotta"
                        : "border-hairline border-b-ink/40 text-ink hover:border-ink"
                    }`}
                  >
                    {copied ? "Tersalin!" : "Salin"}
                  </motion.button>
                </Magnetic>
              </div>

              <a
                href={portfolioIdentity.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-[56px] items-center justify-between gap-3 py-4"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-slate">
                    GitHub
                  </p>
                  <p className="mt-1 truncate text-sm font-bold text-ink transition-colors group-hover:text-terracotta">
                    {portfolioIdentity.githubLabel}
                  </p>
                </div>
                <span className="font-mono text-xs text-slate transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-1">
                  ↗
                </span>
              </a>

              <a
                href={portfolioIdentity.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-[56px] items-center justify-between gap-3 py-4"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-slate">
                    Instagram
                  </p>
                  <p className="mt-1 truncate text-sm font-bold text-ink transition-colors group-hover:text-terracotta">
                    {portfolioIdentity.instagramLabel}
                  </p>
                </div>
                <span className="font-mono text-xs text-slate transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-1">
                  ↗
                </span>
              </a>

              <motion.a
                href={portfolioIdentity.gmailComposeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleEmailLinkClick}
                whileTap={shouldReduce ? undefined : { scale: 0.985 }}
                transition={SPRING_TAP}
                className="group flex min-h-[56px] items-center justify-between gap-3 py-4"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-slate">
                    Gmail
                  </p>
                  <p className="mt-1 text-sm font-bold text-ink transition-colors group-hover:text-terracotta">
                    {portfolioIdentity.gmailLabel}
                  </p>
                </div>
                <span className="font-mono text-xs text-slate transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-1">
                  ↗
                </span>
              </motion.a>
            </div>
            </motion.div>
          </Scroll3DStage>
        </div>

        <div className="mt-14 flex flex-col gap-5 border-t border-white/15 pt-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-mono text-sm font-medium tracking-tight text-canvas">
              {portfolioIdentity.monogram}
            </span>
            <span className="text-xs text-white/50">
              © 2026 {portfolioIdentity.fullName}
            </span>
          </div>
          <Magnetic maxOffset={4}>
            <motion.button
              type="button"
              onClick={scrollToTop}
              whileTap={shouldReduce ? undefined : { scale: 0.97 }}
              transition={SPRING_TAP}
              className="group inline-flex min-h-[44px] items-center justify-start gap-2 text-xs font-medium text-white/60 transition-colors hover:text-white sm:justify-end"
            >
              Kembali ke atas
              <span
                aria-hidden
                className="transition-transform duration-200 group-hover:-translate-y-0.5"
              >
                ↑
              </span>
            </motion.button>
          </Magnetic>
        </div>
      </div>
    </footer>
  );
}
