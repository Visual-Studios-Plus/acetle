"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { MOTION } from "@/lib/gsap";

type SceneModule = typeof import("./Scene");

let loading: Promise<SceneModule> | null = null;

function hasWebGL() {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

/** Loads three.js only in the browser, after the page is up. Null until ready, or if WebGL is missing. */
export function useScene() {
  const [scene, setScene] = useState<SceneModule | null>(null);
  useEffect(() => {
    if (!hasWebGL()) return;
    let live = true;
    loading ??= import("./Scene");
    loading.then((m) => live && setScene(m));
    return () => {
      live = false;
    };
  }, []);
  return scene;
}

const subscribe = (cb: () => void) => {
  const q = window.matchMedia(MOTION);
  q.addEventListener("change", cb);
  return () => q.removeEventListener("change", cb);
};

/** True when the visitor asked for less motion. */
export function useStill() {
  return useSyncExternalStore(subscribe, () => !window.matchMedia(MOTION).matches, () => false);
}
