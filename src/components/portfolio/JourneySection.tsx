"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  type Variants,
} from "framer-motion";
import { journeyRows } from "@/data/skills";
import {
  EDITORIAL_EASE,
  VIEWPORT_ONCE,
  createStaggerContainer,
} from "@/lib/motion";
import Scroll3DStage, { ScrollHairlineRule } from "./Scroll3DStage";
import TactileShardSurface, { TactileShardChip } from "./TactileShardSurface";

const tagContainer = createStaggerContainer(0.03, 0.08);

const tagItem: Variants = {
  hidden: { opacity: 0, y: 6 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: EDITORIAL_EASE },
  },
};

const ROW_OFFSETS: NonNullable<Parameters<typeof useScroll>[0]>["offset"][] = [
  ["start 98%", "end 10%"],
  ["start 94%", "end 12%"],
  ["start 90%", "end 14%"],
  ["start 88%", "end 16%"],
];

export default function JourneySection() {
  const shouldReduce = useReducedMotion();
  const timelineRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 82%", "end 62%"],
  });
  const lineScale = useSpring(scrollYProgress, {
    stiffness: 320,
    damping: 42,
    restDelta: 0.001,
  });

  return (
    <section
      id="perjalanan"
      className="scroll-mt-24 overflow-clip bg-terracotta py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollHairlineRule className="bg-white/35" />
        <Scroll3DStage
          perspective={780}
          clipX={false}
          rotateX={[26, 0, -10]}
          scale={[0.94, 1, 0.98]}
          y={[32, 0, -12]}
          opacity={[0.6, 1, 0.9]}
        >
          <div className="grid gap-6 pt-5 sm:grid-cols-[1fr_auto] sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white/80">
                Latar Belakang
              </p>
              <h2 className="mt-2 font-display text-[clamp(2.1rem,4.8vw,4rem)] font-extrabold leading-[0.92] tracking-tight text-white">
                Perjalanan
                <br />
                <span className="text-white/55">&amp; Keahlian</span>
              </h2>
            </div>

            <div className="max-w-xs sm:text-right">
              <p className="text-[14px] leading-relaxed text-white/85 sm:text-[15px]">
                Rekam jejak belajar, membangun produk web, dan mengeksplorasi
                Android native.
              </p>
              <p className="mt-3 text-xs font-medium text-white/75">
                SMKN 17 Jakarta · 2024 - Sekarang
              </p>
            </div>
          </div>
        </Scroll3DStage>

        <div
          ref={timelineRef}
          className="relative mt-8 border border-ink bg-white"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-ink px-4 py-3 text-xs font-medium text-slate sm:px-5 sm:text-sm">
            <span>Riwayat Pendidikan &amp; Fokus</span>
            <span>Rekayasa Perangkat Lunak</span>
          </div>

          <div className="relative bg-[#121212]">
            <motion.span
              aria-hidden
              style={{ scaleY: shouldReduce ? 1 : lineScale }}
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[2px] origin-top bg-terracotta"
            />

            <div className="divide-y divide-[#E5E4E0]">
              {journeyRows.map((item, rowIndex) => (
                <Scroll3DStage
                  key={`${item.period}-${item.title}`}
                  perspective={760}
                  transformOrigin="50% 0%"
                  clipX={false}
                  offset={ROW_OFFSETS[rowIndex % ROW_OFFSETS.length]}
                  rotateX={[-46, 0, -6]}
                  scale={[0.9, 1, 0.98]}
                  y={[36, 0, -6]}
                  opacity={[0.35, 1, 0.94]}
                >
                  <TactileShardSurface
                    desktopOnlyDrag
                    className="group grid grid-cols-1 gap-2.5 bg-white px-4 py-5 transition-colors hover:bg-surface md:grid-cols-12 md:gap-4 md:px-5"
                  >
                    <div className="md:col-span-3">
                      <p className="text-xs font-medium text-slate">
                        {item.period}
                      </p>
                    </div>

                    <div className="md:col-span-4">
                      <p className="font-display text-base font-bold leading-snug tracking-tight text-ink">
                        {item.title}
                      </p>
                      {item.subtitle && (
                        <p className="mt-0.5 text-xs text-slate">
                          {item.subtitle}
                        </p>
                      )}
                    </div>

                    <div className="md:col-span-5">
                      {item.techList ? (
                        <motion.div
                          variants={tagContainer}
                          initial={shouldReduce ? false : "hidden"}
                          whileInView="visible"
                          viewport={VIEWPORT_ONCE}
                          className="flex flex-wrap gap-1.5"
                        >
                          {item.techList.map((tech) => (
                            <motion.span
                              key={tech}
                              variants={tagItem}
                              className="inline-block"
                            >
                              <TactileShardChip
                                label={tech}
                                className="border border-hairline bg-white px-2 py-0.5 font-mono text-[11px] text-slate transition-colors group-hover:border-ink/30 hover:border-ink hover:text-ink"
                              />
                            </motion.span>
                          ))}
                        </motion.div>
                      ) : (
                        <p className="text-[14px] leading-relaxed text-slate sm:text-[15px]">
                          {item.summary}
                        </p>
                      )}
                    </div>
                  </TactileShardSurface>
                </Scroll3DStage>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
