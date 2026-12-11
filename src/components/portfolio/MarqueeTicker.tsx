"use client";

import { marqueeText } from "@/data/skills";
import Scroll3DStage from "./Scroll3DStage";

export default function MarqueeTicker() {
  const content = `${marqueeText}${marqueeText}`;

  return (
    <div className="overflow-x-clip">
      <Scroll3DStage
        perspective={780}
        clipX={false}
        rotateX={[30, 0, -24]}
        rotateZ={[-1.5, 0, 1.2]}
        scale={[0.92, 1, 0.94]}
        y={[22, 0, -18]}
        opacity={[0.65, 1, 0.85]}
      >
        <div className="marquee-container -ml-[4%] w-[108%] overflow-hidden border-y border-ink bg-ink py-2.5 text-canvas">
          <div className="marquee-track flex w-max animate-marquee">
            {[0, 1].map((loop) => (
              <span
                key={loop}
                aria-hidden={loop === 1}
                className="shrink-0 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.14em]"
              >
                {content}
              </span>
            ))}
          </div>
        </div>
      </Scroll3DStage>
    </div>
  );
}
