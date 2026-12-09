"use client";

import { useEffect, useRef, type RefObject } from "react";
import { MOTION, PHONE } from "./gsap";

export type Look = { x: number; y: number };

/**
 * Where a 3D shape should look, from -1 to 1 on each axis (y is down).
 * Same rules as the flat dot: follow the pointer, glance at `lookAt` when the pointer rests,
 * follow the focused control, and on phones look the way the page scrolls.
 */
export function useLook(el: RefObject<HTMLElement | null>, lookAt?: string) {
  const look = useRef<Look>({ x: 0, y: 0 });

  useEffect(() => {
    if (!window.matchMedia(MOTION).matches) return;
    const phone = window.matchMedia(PHONE).matches;

    const at = (x: number, y: number) => {
      const r = el.current?.getBoundingClientRect();
      if (!r) return;
      const dx = x - (r.left + r.width / 2);
      const dy = y - (r.top + r.height / 2);
      const far = Math.hypot(dx, dy) || 1;
      const pull = Math.min(1, far / (r.width * 0.9));
      look.current = { x: (dx / far) * pull, y: (dy / far) * pull };
    };
    const rest = () => {
      if (phone) return void (look.current = { x: 0, y: 0 });
      const target = lookAt ? document.querySelector(lookAt) : null;
      const r = target?.getBoundingClientRect();
      if (r && r.width) at(r.left + r.width / 2, r.top + r.height / 2);
    };
    let timer = 0;
    const idle = () => {
      clearTimeout(timer);
      timer = window.setTimeout(rest, phone ? 500 : 2000);
    };

    const onMove = (e: PointerEvent) => {
      at(e.clientX, e.clientY);
      idle();
    };
    let lastY = window.scrollY;
    const onScroll = () => {
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      if (!dy) return;
      look.current = { x: 0, y: Math.sign(dy) * Math.min(1, Math.max(0.5, Math.abs(dy) / 25)) };
      idle();
    };
    const onFocus = (e: FocusEvent) => {
      const r = (e.target as Element).getBoundingClientRect?.();
      if (r) at(r.left + r.width / 2, r.top + r.height / 2);
    };

    if (phone) window.addEventListener("scroll", onScroll, { passive: true });
    else window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("focusin", onFocus);
    idle();
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("focusin", onFocus);
    };
  }, [el, lookAt]);

  return look;
}
