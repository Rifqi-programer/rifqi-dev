"use client";

import { createContext, useContext, useRef, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { EDITORIAL_EASE, SPRING_SCROLL_3D, VIEWPORT_ONCE } from "@/lib/motion";

type ScrollOffset = NonNullable<Parameters<typeof useScroll>[0]>["offset"];

const Scroll3DProgressContext = createContext<MotionValue<number> | null>(null);

interface Scroll3DStageProps {
  children: ReactNode;
  className?: string;
  perspective?: number;
  transformOrigin?: string;
  rotateX?: [number, number, number];
  rotateY?: [number, number, number];
  rotateZ?: [number, number, number];
  scale?: [number, number, number];
  y?: [number, number, number];
  opacity?: [number, number, number];
  offset?: ScrollOffset;
  keyframes?: [number, number, number, number];
  sheen?: boolean;
  settleAtBottom?: boolean;
  clipX?: boolean;
  preserve3d?: boolean;
}

export default function Scroll3DStage({
  children,
  className = "",
  perspective = 780,
  transformOrigin = "50% 50%",
  rotateX = [24, 0, -10],
  rotateY = [0, 0, 0],
  rotateZ = [0, 0, 0],
  scale = [0.9, 1, 0.96],
  y = [36, 0, -12],
  opacity = [0.55, 1, 0.9],
  offset,
  keyframes: customKeyframes,
  sheen = false,
  settleAtBottom = false,
  clipX = true,
  preserve3d = false,
}: Scroll3DStageProps) {
  const shouldReduce = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset:
      offset ??
      (settleAtBottom ? ["start 98%", "end end"] : ["start 96%", "end 12%"]),
  });

  const smoothProgress = useSpring(scrollYProgress, SPRING_SCROLL_3D);

  const keyframes: [number, number, number, number] =
    customKeyframes ??
    (settleAtBottom ? [0, 0.56, 0.78, 1] : [0, 0.56, 0.76, 1]);

  const mappedRotateX = useTransform(smoothProgress, keyframes, [
    rotateX[0],
    rotateX[1],
    rotateX[1],
    rotateX[2],
  ]);
  const mappedRotateY = useTransform(smoothProgress, keyframes, [
    rotateY[0],
    rotateY[1],
    rotateY[1],
    rotateY[2],
  ]);
  const mappedRotateZ = useTransform(smoothProgress, keyframes, [
    rotateZ[0],
    rotateZ[1],
    rotateZ[1],
    rotateZ[2],
  ]);
  const mappedScale = useTransform(smoothProgress, keyframes, [
    scale[0],
    scale[1],
    scale[1],
    scale[2],
  ]);
  const mappedY = useTransform(smoothProgress, keyframes, [
    y[0],
    y[1],
    y[1],
    y[2],
  ]);
  const mappedOpacity = useTransform(smoothProgress, keyframes, [
    opacity[0],
    opacity[1],
    opacity[1],
    opacity[2],
  ]);

  const sheenX = useTransform(smoothProgress, [0.06, 0.88], ["-120%", "120%"]);
  const sheenOpacity = useTransform(
    smoothProgress,
    [0.05, 0.42, 0.68, 0.92],
    [0, 0.9, 0.55, 0]
  );

  return (
    <Scroll3DProgressContext.Provider value={smoothProgress}>
      <div
        ref={stageRef}
        className={`relative ${clipX ? "overflow-x-clip" : ""} ${className}`}
      >
        <motion.div
          style={
            shouldReduce
              ? undefined
              : {
                  transformPerspective: perspective,
                  transformOrigin,
                  rotateX: mappedRotateX,
                  rotateY: mappedRotateY,
                  rotateZ: mappedRotateZ,
                  scale: mappedScale,
                  y: mappedY,
                  opacity: mappedOpacity,
                  ...(preserve3d ? { transformStyle: "preserve-3d" as const } : {}),
                }
          }
          className="relative h-full w-full will-change-transform"
        >
          {children}

          {sheen && !shouldReduce && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
            >
              <motion.span
                style={{ x: sheenX, opacity: sheenOpacity }}
                className="absolute inset-0 block bg-[linear-gradient(115deg,transparent_22%,rgba(255,255,255,0.28)_46%,rgba(217,72,30,0.10)_54%,transparent_76%)] will-change-transform"
              />
            </div>
          )}
        </motion.div>
      </div>
    </Scroll3DProgressContext.Provider>
  );
}

interface Scroll3DContentLayerProps {
  children: ReactNode;
  className?: string;
  yRange?: [number, number];
  scaleRange?: [number, number];
  preserve3d?: boolean;
}

export function Scroll3DContentLayer({
  children,
  className = "",
  yRange = [18, -10],
  scaleRange = [0.97, 0.99],
  preserve3d = false,
}: Scroll3DContentLayerProps) {
  const shouldReduce = useReducedMotion();
  const contextProgress = useContext(Scroll3DProgressContext);
  const fallbackProgress = useMotionValue(0.5);
  const progress = contextProgress ?? fallbackProgress;

  const counterY = useTransform(
    progress,
    [0, 0.56, 0.76, 1],
    [yRange[0], 0, 0, yRange[1]]
  );
  const counterScale = useTransform(
    progress,
    [0, 0.56, 0.76, 1],
    [scaleRange[0], 1, 1, scaleRange[1]]
  );

  return (
    <motion.div
      style={
        shouldReduce || !contextProgress
          ? undefined
          : {
              y: counterY,
              scale: counterScale,
              ...(preserve3d ? { transformStyle: "preserve-3d" as const } : {}),
            }
      }
      className={`relative will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function ScrollHairlineRule({
  className = "bg-ink",
}: {
  className?: string;
}) {
  const shouldReduce = useReducedMotion();

  return (
    <motion.span
      aria-hidden
      initial={
        shouldReduce ? false : { scaleX: 0, rotateX: 24, opacity: 0.35 }
      }
      whileInView={{ scaleX: 1, rotateX: 0, opacity: 1 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: 0.72, ease: EDITORIAL_EASE }}
      style={{ transformOrigin: "0% 50%", transformPerspective: 600 }}
      className={`block h-px w-full will-change-transform ${className}`}
    />
  );
}
