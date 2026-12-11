"use client";

import { useEffect, useState } from "react";
import type { Variants } from "framer-motion";

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as [
  number,
  number,
  number,
  number,
];

export const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 420,
  damping: 34,
};

export const SPRING_SHEET = {
  type: "spring" as const,
  stiffness: 360,
  damping: 36,
};

export const SPRING_TAP = {
  type: "spring" as const,
  stiffness: 420,
  damping: 28,
};

export const SPRING_TILT = {
  stiffness: 180,
  damping: 22,
};

export const SPRING_MAGNETIC = {
  stiffness: 260,
  damping: 20,
  mass: 0.4,
};

export const SPRING_SCROLL_3D = {
  stiffness: 95,
  damping: 22,
  mass: 0.9,
};

export function useMediaMinWidth(minWidthPx = 768) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(`(min-width: ${minWidthPx}px)`);
    const update = () => setMatches(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [minWidthPx]);

  return matches;
}

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.12,
} as const;

export function createStaggerContainer(
  staggerChildren = 0.08,
  delayChildren = 0
): Variants {
  return {
    hidden: {},
    visible: {
      transition: { staggerChildren, delayChildren },
    },
  };
}

export const editorialRise: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: EDITORIAL_EASE },
  },
};

export const maskedLineReveal: Variants = {
  hidden: { y: "110%", clipPath: "inset(0 0 100% 0)" },
  visible: (index: number) => ({
    y: "0%",
    clipPath: "inset(0 0 0% 0)",
    transition: {
      duration: 0.72,
      delay: 0.08 + index * 0.08,
      ease: EDITORIAL_EASE,
    },
  }),
};

/**
 * Returns true only on desktop viewports (>= 1024px) with a fine hover pointer.
 * Keeps cursor tilt and magnetic micro-interactions disabled on touch devices.
 */
export function useFinePointer(minWidthPx = 1024) {
  const [isFine, setIsFine] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(
      `(min-width: ${minWidthPx}px) and (hover: hover) and (pointer: fine)`
    );
    const update = () => setIsFine(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [minWidthPx]);

  return isFine;
}
