"use client";

import { useRef } from "react";
import { useLook } from "@/lib/look";
import { FlatDot } from "./FlatDot";
import { useScene, useStill } from "./three/lazy";

type Props = {
  className?: string;
  /** CSS selector of the thing it glances at when the pointer rests. */
  lookAt?: string;
  happy?: boolean;
};

/** The full stop from the logo as a 3D ball with eyes. Shows the flat one until three.js has loaded. */
export function Dot({ className = "", lookAt, happy = false }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useScene();
  const look = useLook(host, lookAt);
  const still = useStill();

  return (
    <div ref={host} className={`relative aspect-square ${className}`} aria-hidden="true">
      {scene ? (
        <scene.Ball host={host} look={look} still={still} happy={happy} />
      ) : (
        <FlatDot lookAt={lookAt} happy={happy} className="absolute inset-0 size-full" />
      )}
    </div>
  );
}
