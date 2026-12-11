"use client";

import type { ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { SPRING_MAGNETIC, useFinePointer } from "@/lib/motion";

interface MagneticProps {
  children: ReactNode;
  maxOffset?: number;
  className?: string;
}

export default function Magnetic({
  children,
  maxOffset = 4,
  className = "inline-block",
}: MagneticProps) {
  const shouldReduce = useReducedMotion();
  const allowMagnetic = useFinePointer();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, SPRING_MAGNETIC);
  const y = useSpring(rawY, SPRING_MAGNETIC);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!allowMagnetic || shouldReduce) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx * maxOffset * 2);
    rawY.set(ny * maxOffset * 2);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x, y }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
