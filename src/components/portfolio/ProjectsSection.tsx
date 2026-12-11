"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type Variants,
} from "framer-motion";
import {
  projectsData,
  projectCategories,
  type ProjectCategoryFilter,
  type ProjectEntry,
} from "@/data/projects";
import {
  EDITORIAL_EASE,
  SPRING_TAP,
  SPRING_TILT,
  useFinePointer,
  useMediaMinWidth,
} from "@/lib/motion";
import Scroll3DStage, {
  Scroll3DContentLayer,
  ScrollHairlineRule,
} from "./Scroll3DStage";
import TactileShardSurface from "./TactileShardSurface";

interface ProjectsSectionProps {
  onOpenMobileApp: (appId: string) => void;
}

const cardFilterVariants: Variants = {
  hidden: { opacity: 0, rotateX: 18, scale: 0.94, y: 20 },
  visible: (index: number) => ({
    opacity: 1,
    rotateX: 0,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.48,
      delay: index * 0.06,
      ease: EDITORIAL_EASE,
    },
  }),
  exit: {
    opacity: 0,
    rotateX: -10,
    scale: 0.96,
    y: -10,
    transition: { duration: 0.18, ease: EDITORIAL_EASE },
  },
};

function ProjectCard({
  project,
  index,
  onOpenMobileApp,
}: {
  project: ProjectEntry;
  index: number;
  onOpenMobileApp: (appId: string) => void;
}) {
  const shouldReduce = useReducedMotion();
  const allowMicroTilt = useFinePointer();
  const isTabletOrDesktop = useMediaMinWidth(768);

  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);
  const spotOpacityRaw = useMotionValue(0);

  const rotateX = useSpring(tiltX, SPRING_TILT);
  const rotateY = useSpring(tiltY, SPRING_TILT);
  const spotOpacity = useSpring(spotOpacityRaw, { stiffness: 240, damping: 28 });
  const borderSpotlight = useMotionTemplate`radial-gradient(210px circle at ${spotX}% ${spotY}%, rgba(217,72,30,0.9), transparent 65%)`;

  const handleMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    if (!allowMicroTilt || shouldReduce) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    tiltY.set(nx * 5);
    tiltX.set(-ny * 5);
    spotX.set(((event.clientX - rect.left) / rect.width) * 100);
    spotY.set(((event.clientY - rect.top) / rect.height) * 100);
    spotOpacityRaw.set(1);
  };

  const handleMouseLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
    spotOpacityRaw.set(0);
  };

  const isLeft = index % 2 === 0;
  const scrollRotateY: [number, number, number] = isTabletOrDesktop
    ? isLeft
      ? [-16, 0, 4]
      : [16, 0, -4]
    : isLeft
      ? [-10, 0, 3]
      : [10, 0, -3];

  const scrollRotateZ: [number, number, number] = isTabletOrDesktop
    ? isLeft
      ? [-2.4, 0, 0.6]
      : [2.4, 0, -0.6]
    : isLeft
      ? [-2, 0, 0.5]
      : [2, 0, -0.5];

  return (
    <motion.article
      layout
      custom={index}
      variants={cardFilterVariants}
      initial={shouldReduce ? false : "hidden"}
      animate="visible"
      exit="exit"
      style={shouldReduce ? undefined : { transformPerspective: 900 }}
      className="h-full will-change-transform"
    >
      <Scroll3DStage
        perspective={780}
        clipX={false}
        preserve3d={!shouldReduce}
        offset={["start 98%", "end 8%"]}
        keyframes={[0, 0.48, 0.66, 1]}
        rotateX={isTabletOrDesktop ? [34, 0, -16] : [36, 0, -16]}
        rotateY={scrollRotateY}
        rotateZ={scrollRotateZ}
        scale={[0.85, 1, 0.93]}
        y={isTabletOrDesktop ? [68, 0, -14] : [56, 0, -12]}
        opacity={[0.5, 1, 0.9]}
        sheen
        className="h-full"
      >
        <TactileShardSurface
          hoverLift
          onMouseMove={
            allowMicroTilt && !shouldReduce ? handleMouseMove : undefined
          }
          onMouseLeave={
            allowMicroTilt && !shouldReduce ? handleMouseLeave : undefined
          }
          style={
            shouldReduce
              ? undefined
              : allowMicroTilt
                ? {
                    rotateX,
                    rotateY,
                    transformPerspective: 1000,
                    transformStyle: "preserve-3d",
                  }
                : { transformStyle: "preserve-3d" }
          }
          className="group relative flex h-full flex-col border border-hairline bg-surface p-5 transition-colors hover:border-ink sm:p-6"
        >
        {allowMicroTilt && !shouldReduce && (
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
            className="pointer-events-none absolute inset-0 z-10"
          />
        )}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <span className="absolute inset-0 bg-[linear-gradient(125deg,transparent_0%,rgba(217,72,30,0.045)_50%,transparent_100%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          <span className="absolute left-0 top-0 h-full w-[2px] origin-top scale-y-0 bg-terracotta transition-transform duration-300 group-hover:scale-y-100" />
          <span className="absolute right-0 top-0 h-2 w-2 border-r-2 border-t-2 border-terracotta opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
        </div>

        <Scroll3DContentLayer
          preserve3d={!shouldReduce}
          className="flex flex-1 flex-col"
        >
          <div
            style={shouldReduce ? undefined : { transform: "translateZ(6px)" }}
            className="flex items-center justify-between gap-4"
          >
            <span className="inline-flex border border-hairline px-2.5 py-1 text-[11px] font-medium text-slate transition-colors group-hover:border-ink group-hover:text-ink">
              {project.tag}
            </span>
          </div>

          <h3
            style={
              shouldReduce ? undefined : { transform: "translateZ(12px)" }
            }
            className="mt-4 font-display text-xl font-bold leading-snug tracking-tight text-ink"
          >
            {project.title}
          </h3>

          <p
            style={shouldReduce ? undefined : { transform: "translateZ(4px)" }}
            className="mt-2.5 max-w-[52ch] text-[14px] leading-relaxed text-slate sm:text-[15px]"
          >
            {project.description}
          </p>

          <div
            style={shouldReduce ? undefined : { transform: "translateZ(8px)" }}
            className="mt-5 flex flex-wrap gap-1.5"
          >
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="border border-hairline px-2 py-0.5 font-mono text-[11px] text-slate transition-colors group-hover:border-ink/25"
              >
                {tech}
              </span>
            ))}
          </div>

          <div
            style={
              shouldReduce ? undefined : { transform: "translateZ(10px)" }
            }
            className="relative mt-auto flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-hairline pt-4"
          >
            {project.mobileAppId && (
              <motion.button
                type="button"
                whileTap={shouldReduce ? undefined : { scale: 0.97 }}
                transition={SPRING_TAP}
                onClick={() => onOpenMobileApp(project.mobileAppId as string)}
                className="group/link inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-ink transition-colors hover:text-terracotta"
              >
                Buka di Layar HP
                <span className="transition-transform duration-200 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5">
                  ↑
                </span>
              </motion.button>
            )}

            {project.downloadUrl && (
              <motion.a
                href={project.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileTap={shouldReduce ? undefined : { scale: 0.97 }}
                transition={SPRING_TAP}
                className="group/link inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-slate transition-colors hover:text-terracotta"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={2.2} />
                <span>Download APK</span>
                <span className="transition-transform duration-200 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5">
                  ↗
                </span>
              </motion.a>
            )}

            {project.repoUrl && (
              <motion.a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileTap={shouldReduce ? undefined : { scale: 0.97 }}
                transition={SPRING_TAP}
                className="group/link inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-slate transition-colors hover:text-ink"
              >
                Source Code
                <span className="transition-transform duration-200 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5">
                  ↗
                </span>
              </motion.a>
            )}

            {project.liveUrl && (
              <motion.a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileTap={shouldReduce ? undefined : { scale: 0.97 }}
                transition={SPRING_TAP}
                className="group/link inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-slate transition-colors hover:text-ink"
              >
                Demo
                <span className="transition-transform duration-200 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5">
                  ↗
                </span>
              </motion.a>
            )}
          </div>
        </Scroll3DContentLayer>
        </TactileShardSurface>
      </Scroll3DStage>
    </motion.article>
  );
}

export default function ProjectsSection({
  onOpenMobileApp,
}: ProjectsSectionProps) {
  const [activeFilter, setActiveFilter] =
    useState<ProjectCategoryFilter>("Semua");
  const shouldReduce = useReducedMotion();

  const filteredProjects =
    activeFilter === "Semua"
      ? projectsData
      : projectsData.filter((project) => project.category === activeFilter);

  return (
    <section
      id="proyek"
      className="scroll-mt-24 overflow-clip py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollHairlineRule className="bg-ink" />
        <Scroll3DStage
          perspective={780}
          clipX={false}
          rotateX={[28, 0, -10]}
          scale={[0.94, 1, 0.98]}
          y={[36, 0, -12]}
          opacity={[0.6, 1, 0.9]}
        >
          <div className="grid gap-6 pt-5 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-terracotta">
              Karya Pilihan
            </p>
            <h2 className="mt-2 font-display text-[clamp(2rem,4.4vw,3.5rem)] font-extrabold leading-[0.95] tracking-tight text-ink">
              Proyek <span className="text-stroke-ink">Unggulan</span>
            </h2>
          </div>

          <div className="flex flex-col items-start gap-3 lg:items-end">
            <div
              role="tablist"
              aria-label="Filter kategori proyek"
              className="flex flex-wrap items-center gap-2"
            >
              {projectCategories.map((category) => {
                const isSelected = activeFilter === category;
                return (
                  <motion.button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveFilter(category)}
                    whileTap={shouldReduce ? undefined : { scale: 0.97 }}
                    transition={SPRING_TAP}
                    className={`relative inline-flex min-h-[44px] items-center justify-center overflow-hidden border px-4 text-xs font-semibold transition-colors ${
                      isSelected
                        ? "border-ink"
                        : "border-hairline bg-transparent hover:border-ink"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="projectFilterPill"
                        transition={
                          shouldReduce
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 380, damping: 32 }
                        }
                        className="absolute inset-0 bg-ink"
                      />
                    )}
                    <span
                      className={`relative z-10 ${
                        isSelected ? "text-canvas" : "text-slate"
                      }`}
                    >
                      {category}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>
          </div>
        </Scroll3DStage>

        <motion.div layout className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, index) => (
              <ProjectCard
                key={`${activeFilter}-${project.id}`}
                project={project}
                index={index}
                onOpenMobileApp={onOpenMobileApp}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
