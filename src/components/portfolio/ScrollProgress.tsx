"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

export default function ScrollProgress() {
  const shouldReduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 420,
    damping: 56,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden
      style={{ scaleX: shouldReduce ? scrollYProgress : smoothProgress }}
      className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-terracotta"
    />
  );
}
