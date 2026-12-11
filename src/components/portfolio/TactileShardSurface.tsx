"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEventHandler,
  type ReactNode,
} from "react";
import {
  motion,
  useReducedMotion,
  type MotionStyle,
  type PanInfo,
} from "framer-motion";
import { SPRING_TAP, useFinePointer } from "@/lib/motion";

const SHARD_POLYGONS = [
  "polygon(12% 0%, 100% 24%, 64% 100%, 0% 68%)",
  "polygon(0% 18%, 82% 0%, 100% 78%, 22% 100%)",
  "polygon(50% 0%, 100% 62%, 34% 100%, 0% 38%)",
  "polygon(8% 8%, 94% 0%, 72% 96%, 0% 74%)",
  "polygon(24% 0%, 100% 34%, 84% 100%, 0% 82%)",
] as const;

interface ShardParticle {
  id: string;
  dx: number;
  dy: number;
  rotate: number;
  size: number;
  polygon: string;
  accent: boolean;
}

interface ShardBurst {
  id: number;
  x: number;
  y: number;
  shards: ShardParticle[];
}

function createShards(burstId: number, count: number): ShardParticle[] {
  return Array.from({ length: count }, (_, idx) => {
    const baseAngle = (Math.PI * 2 * idx) / count;
    const jitter = ((idx % 2 === 0 ? 1 : -1) * 0.28) + (burstId % 3) * 0.12;
    const angle = baseAngle + jitter;
    const distance = 26 + ((idx * 11 + burstId * 7) % 24);
    return {
      id: `${burstId}-${idx}`,
      dx: Math.round(Math.cos(angle) * distance),
      dy: Math.round(Math.sin(angle) * distance),
      rotate: (idx % 2 === 0 ? 1 : -1) * (24 + idx * 14),
      size: idx % 2 === 0 ? 9 : 7,
      polygon: SHARD_POLYGONS[(idx + burstId) % SHARD_POLYGONS.length],
      accent: idx % 2 === 0,
    };
  });
}

function useShardBursts(shardCount = 5) {
  const shouldReduce = useReducedMotion();
  const [bursts, setBursts] = useState<ShardBurst[]>([]);
  const nextIdRef = useRef(1);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
    };
  }, []);

  const spawnAt = useCallback(
    (x: number, y: number) => {
      if (shouldReduce) return;
      const burstId = nextIdRef.current++;
      const burst: ShardBurst = {
        id: burstId,
        x,
        y,
        shards: createShards(burstId, shardCount),
      };

      setBursts((prev) => [...prev.slice(-2), burst]);

      const timer = window.setTimeout(() => {
        setBursts((prev) => prev.filter((item) => item.id !== burstId));
      }, 520);
      timersRef.current.push(timer);
    },
    [shardCount, shouldReduce]
  );

  return { bursts, spawnAt };
}

function ShardOverlay({ bursts }: { bursts: ShardBurst[] }) {
  if (bursts.length === 0) return null;

  return (
    <span
      aria-hidden
      style={{ transform: "translateZ(20px)" }}
      className="pointer-events-none absolute inset-0 z-30 overflow-visible"
    >
      {bursts.map((burst) =>
        burst.shards.map((shard) => (
          <motion.span
            key={shard.id}
            initial={{
              x: burst.x - shard.size / 2,
              y: burst.y - shard.size / 2,
              scale: 0.7,
              rotate: 0,
              opacity: 0.95,
            }}
            animate={{
              x: burst.x + shard.dx - shard.size / 2,
              y: burst.y + shard.dy - shard.size / 2,
              scale: 1,
              rotate: shard.rotate,
              opacity: 0,
            }}
            transition={{
              type: "spring",
              stiffness: 360,
              damping: 22,
              opacity: { duration: 0.5, ease: "easeOut" },
            }}
            style={
              {
                width: shard.size,
                height: shard.size,
                clipPath: shard.polygon,
                backgroundColor: shard.accent
                  ? "rgba(217, 72, 30, 0.35)"
                  : "rgba(20, 20, 20, 0.15)",
              } satisfies CSSProperties
            }
            className="absolute left-0 top-0 block will-change-transform"
          />
        ))
      )}
    </span>
  );
}

interface TactileShardSurfaceProps {
  children: ReactNode;
  className?: string;
  style?: MotionStyle;
  elastic?: number;
  shardCount?: number;
  hoverLift?: boolean;
  desktopOnlyDrag?: boolean;
  onMouseMove?: MouseEventHandler<HTMLDivElement>;
  onMouseLeave?: MouseEventHandler<HTMLDivElement>;
}

export default function TactileShardSurface({
  children,
  className = "",
  style,
  elastic = 0.14,
  shardCount = 5,
  hoverLift = false,
  desktopOnlyDrag = false,
  onMouseMove,
  onMouseLeave,
}: TactileShardSurfaceProps) {
  const shouldReduce = useReducedMotion();
  const isFinePointer = useFinePointer();
  const surfaceRef = useRef<HTMLDivElement>(null);
  const pointerOriginRef = useRef<{ x: number; y: number } | null>(null);
  const didDragRef = useRef(false);
  const { bursts, spawnAt } = useShardBursts(shardCount);

  const spawnFromClientPoint = (clientX: number, clientY: number) => {
    const el = surfaceRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    spawnAt(clientX - rect.left, clientY - rect.top);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    didDragRef.current = false;
    pointerOriginRef.current = { x: event.clientX, y: event.clientY };
  };

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    const clientX =
      event.clientX || pointerOriginRef.current?.x || 0;
    const clientY =
      event.clientY || pointerOriginRef.current?.y || 0;
    if (clientX || clientY) {
      spawnFromClientPoint(clientX, clientY);
    }
  };

  const handleDragStart = () => {
    didDragRef.current = true;
  };

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (Math.hypot(info.offset.x, info.offset.y) > 4) {
      spawnFromClientPoint(info.point.x, info.point.y);
    }
  };

  const dragMode = shouldReduce
    ? false
    : desktopOnlyDrag
      ? isFinePointer
        ? "x"
        : false
      : isFinePointer
        ? true
        : "x";

  return (
    <motion.div
      ref={surfaceRef}
      drag={dragMode}
      dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }}
      dragElastic={elastic}
      dragTransition={{ bounceStiffness: 420, bounceDamping: 26 }}
      whileHover={
        hoverLift && isFinePointer && !shouldReduce
          ? { y: -2, transition: SPRING_TAP }
          : undefined
      }
      whileTap={shouldReduce ? undefined : { scale: 0.99 }}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      style={style}
      className={`relative will-change-transform ${
        isFinePointer ? "" : "touch-pan-y"
      } ${className}`}
    >
      {children}
      <ShardOverlay bursts={bursts} />
    </motion.div>
  );
}

export function TactileShardChip({
  label,
  className = "",
}: {
  label: string;
  className?: string;
}) {
  const shouldReduce = useReducedMotion();
  const isFinePointer = useFinePointer();
  const chipRef = useRef<HTMLSpanElement>(null);
  const { bursts, spawnAt } = useShardBursts(3);

  const spawnCenterOrPoint = (clientX?: number, clientY?: number) => {
    const el = chipRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (typeof clientX === "number" && typeof clientY === "number" && (clientX || clientY)) {
      spawnAt(clientX - rect.left, clientY - rect.top);
    } else {
      spawnAt(rect.width / 2, rect.height / 2);
    }
  };

  return (
    <motion.span
      ref={chipRef}
      drag={shouldReduce ? false : true}
      dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }}
      dragElastic={0.32}
      dragTransition={{ bounceStiffness: 420, bounceDamping: 26 }}
      whileHover={
        isFinePointer && !shouldReduce
          ? { y: -2, transition: SPRING_TAP }
          : undefined
      }
      whileDrag={shouldReduce ? undefined : { scale: 1.08, zIndex: 20 }}
      whileTap={shouldReduce ? undefined : { scale: 0.94 }}
      onPointerDown={(event) =>
        spawnCenterOrPoint(event.clientX, event.clientY)
      }
      onDragEnd={(_, info) =>
        spawnCenterOrPoint(info.point.x, info.point.y)
      }
      className={`relative inline-block cursor-grab select-none active:cursor-grabbing will-change-transform ${className}`}
    >
      {label}
      <ShardOverlay bursts={bursts} />
    </motion.span>
  );
}
