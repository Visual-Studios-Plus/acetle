"use client";

import { useRef, type ReactNode } from "react";
import { useLook } from "@/lib/look";
import { Arrow, Loop, LOOP, SMILE, T } from "./shapes";
import { useScene, useStill } from "./three/lazy";

const LOOP_PATHS = [LOOP, SMILE];
const ARROW_PATHS = [T];

function Solidify({ paths, aspect, flat, className = "", sway }: { paths: string[]; aspect: string; flat: ReactNode; className?: string; sway?: number }) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useScene();
  const look = useLook(host);
  const still = useStill();

  return (
    <div ref={host} className={`relative ${className}`} style={{ aspectRatio: aspect }} aria-hidden="true">
      {scene ? (
        // The canvas is larger than the shape so it can turn without being cut off.
        <div className="pointer-events-none absolute -inset-[18%]">
          <scene.Solid host={host} paths={paths} look={look} still={still} sway={sway} />
        </div>
      ) : (
        flat
      )}
    </div>
  );
}

/** The orange loop from the logo, in 3D. */
export function Loop3D({ className }: { className?: string }) {
  return <Solidify paths={LOOP_PATHS} aspect="50.1 / 30" className={className} flat={<Loop className="w-full" />} />;
}

/** The arrow from the logo's t, in 3D. */
export function Arrow3D({ className }: { className?: string }) {
  return <Solidify paths={ARROW_PATHS} aspect="20.3 / 42" className={className} sway={0.35} flat={<Arrow className="w-full" />} />;
}
