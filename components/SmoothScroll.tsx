"use client";

import "lenis/dist/lenis.css";
import Link from "next/link";
import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import { useEffect, useRef, useSyncExternalStore, type ComponentProps, type ReactNode } from "react";
import { gsap, MOTION, ScrollTrigger } from "@/lib/gsap";

const subscribe = (cb: () => void) => {
  const q = window.matchMedia(MOTION);
  q.addEventListener("change", cb);
  return () => q.removeEventListener("change", cb);
};

/** Smooth wheel scrolling, driven by GSAP's clock so pinned scenes stay in step. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const ref = useRef<LenisRef>(null);
  const motion = useSyncExternalStore(subscribe, () => window.matchMedia(MOTION).matches, () => true);

  useEffect(() => {
    const tick = (t: number) => ref.current?.lenis?.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(tick);
  }, []);

  return (
    <ReactLenis root ref={ref} options={{ autoRaf: false, smoothWheel: motion, lerp: 0.11 }}>
      <Sync />
      {children}
    </ReactLenis>
  );
}

function Sync() {
  useLenis(() => ScrollTrigger.update());
  return null;
}

/** Scrolls to an element and moves keyboard focus there. */
export function useScrollToId() {
  const lenis = useLenis();
  return (id: string) => {
    const el = document.getElementById(id);
    if (!el) return false;
    const still = !window.matchMedia(MOTION).matches;
    el.focus({ preventScroll: true });
    if (lenis) lenis.scrollTo(el, { immediate: still, force: true, duration: 1.2 });
    else el.scrollIntoView();
    return true;
  };
}

/** A link to "#id" or "/page#id". Glides if the target is on this page. */
export function HashLink({ href, onClick, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const scrollToId = useScrollToId();
  return (
    <Link
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        const [path, id] = href.split("#");
        if (id && (!path || path === window.location.pathname) && scrollToId(id)) {
          e.preventDefault();
          window.history.replaceState(null, "", `#${id}`);
        }
      }}
      {...props}
    />
  );
}
