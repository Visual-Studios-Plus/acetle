"use client";

import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import { markReady } from "@/lib/ready";
import { Logo } from "./shapes";

/**
 * The acetle logo builds itself letter by letter, then the screen lifts away and the page plays its intro.
 * Shown on a full page load only. Without scripts it never appears (see .loader in globals.css).
 */
export function Loader() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const done = () => {
        el.style.display = "none";
        markReady();
      };
      if (!window.matchMedia(MOTION).matches) {
        gsap.to(el, { autoAlpha: 0, duration: 0.3, onComplete: done });
        return;
      }

      const letters = "[data-letter]:not([data-letter=dot]):not([data-letter=arrow])";
      const fonts = document.fonts?.ready ?? Promise.resolve();
      const tl = gsap
        .timeline({ defaults: { ease: "back.out(1.6)" } })
        .set("[data-logo]", { visibility: "visible" })
        .from(letters, { yPercent: 140, duration: 0.7, stagger: 0.09 }, 0)
        .from("[data-letter=arrow]", { yPercent: 260, duration: 0.8, ease: "back.out(2.2)" }, 0.3)
        .from("[data-letter=dot]", { y: -300, duration: 0.9, ease: "bounce.out" }, 0.55)
        // a little wink from the loop before the curtain goes up
        .to("[data-letter]:nth-child(2)", { rotation: -12, transformOrigin: "50% 50%", duration: 0.18, ease: "power2.out", yoyo: true, repeat: 1 }, 1.35)
        .addPause("+=0.05", () => void fonts.then(() => tl.play()))
        .to("[data-logo]", { yPercent: -60, autoAlpha: 0, duration: 0.5, ease: "power3.in" }, "+=0.1")
        .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.8, ease: "power4.inOut" }, "-=0.25")
        .call(done);
    },
    { scope: root },
  );

  return (
    <div ref={root} className="loader fixed inset-0 z-[100] grid place-items-center bg-mist" aria-hidden="true">
      <div className="overflow-clip px-6 pb-4 pt-[30vh] -mt-[30vh]">
        <div data-logo className="invisible">
          <Logo className="w-[min(64vw,560px)]" />
        </div>
      </div>
    </div>
  );
}
