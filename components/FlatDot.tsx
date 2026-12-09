"use client";

import { useId, useRef } from "react";
import { gsap, MOTION, PHONE, useGSAP } from "@/lib/gsap";

type Props = {
  className?: string;
  /** CSS selector of the thing it glances at when the pointer rests. */
  lookAt?: string;
  happy?: boolean;
};

/** The flat dot: shown before the 3D one loads, and where WebGL is missing. */
export function FlatDot({ className = "", lookAt, happy = false }: Props) {
  const ref = useRef<SVGSVGElement>(null);
  const clip = useId();

  useGSAP(
    () => {
      const svg = ref.current!;
      gsap.matchMedia().add(MOTION, () => {
        const opts = { duration: 0.45, ease: "power3.out" };
        const faceX = gsap.quickTo("[data-face]", "x", opts);
        const faceY = gsap.quickTo("[data-face]", "y", opts);
        const pupilX = gsap.quickTo("[data-pupils]", "x", opts);
        const pupilY = gsap.quickTo("[data-pupils]", "y", opts);

        const look = (x: number, y: number) => {
          const r = svg.getBoundingClientRect();
          const dx = x - (r.left + r.width / 2);
          const dy = y - (r.top + r.height / 2);
          const far = Math.hypot(dx, dy) || 1;
          const pull = Math.min(1, far / (r.width * 0.9));
          faceX((dx / far) * pull * 110);
          faceY((dy / far) * pull * 90);
          pupilX((dx / far) * pull * 58);
          pupilY((dy / far) * pull * 80);
        };
        const rest = () => {
          const target = lookAt && document.querySelector(lookAt);
          const r = target && target.getBoundingClientRect();
          if (r && r.width) look(r.left + r.width / 2, r.top + r.height / 2);
        };

        const ahead = () => {
          faceX(0);
          faceY(0);
          pupilX(0);
          pupilY(0);
        };
        const phone = window.matchMedia(PHONE).matches;
        const idle = gsap.delayedCall(phone ? 0.5 : 2, phone ? ahead : rest);
        const onMove = (e: PointerEvent) => {
          look(e.clientX, e.clientY);
          idle.restart(true);
        };
        // On phones the eyes look the way the page is scrolling, then back ahead when it stops.
        let lastY = window.scrollY;
        const onScroll = () => {
          const dy = window.scrollY - lastY;
          lastY = window.scrollY;
          if (!dy) return;
          const pull = gsap.utils.clamp(0.5, 1, Math.abs(dy) / 25);
          faceX(0);
          pupilX(0);
          faceY(Math.sign(dy) * pull * 90);
          pupilY(Math.sign(dy) * pull * 80);
          idle.restart(true);
        };
        // Keyboard users get the same attention: the eyes go to the focused control.
        const onFocus = (e: FocusEvent) => {
          const r = (e.target as Element).getBoundingClientRect?.();
          if (r) look(r.left + r.width / 2, r.top + r.height / 2);
        };
        if (phone) window.addEventListener("scroll", onScroll, { passive: true });
        else window.addEventListener("pointermove", onMove, { passive: true });
        document.addEventListener("focusin", onFocus);

        const blink = gsap.timeline({ repeat: -1, repeatDelay: 3.4, delay: 2.5 });
        blink.to("[data-eye]", { scaleY: 0.06, transformOrigin: "50% 50%", duration: 0.07, yoyo: true, repeat: 1 });

        return () => {
          window.removeEventListener("scroll", onScroll);
          window.removeEventListener("pointermove", onMove);
          document.removeEventListener("focusin", onFocus);
        };
      });
    },
    { scope: ref, dependencies: [lookAt], revertOnUpdate: true },
  );

  useGSAP(
    () => {
      gsap.to("[data-mouth]", { drawSVG: happy ? "0% 100%" : "50% 50%", autoAlpha: happy ? 1 : 0, duration: 0.5, ease: "back.out(2)" });
    },
    { scope: ref, dependencies: [happy] },
  );

  return (
    <svg ref={ref} viewBox="0 0 1110 1110" className={className} aria-hidden="true">
      <clipPath id={clip}>
        <circle cx="555" cy="555" r="555" />
      </clipPath>
      <circle cx="555" cy="555" r="555" fill="currentColor" />
      <g clipPath={`url(#${clip})`}>
        <g data-face transform="translate(60 -20)">
          {[375, 735].map((x) => (
            <ellipse key={x} data-eye cx={x} cy="465" rx="150" ry="215" fill="#fff" />
          ))}
          <g data-pupils transform="translate(40 40)">
            {[375, 735].map((x) => (
              <ellipse key={x} data-eye cx={x} cy="465" rx="82" ry="118" fill="#0B1020" />
            ))}
          </g>
          <path data-mouth className="invisible" d="M390 800Q555 960 720 800" fill="none" stroke="#FF5C05" strokeWidth="70" />
        </g>
      </g>
    </svg>
  );
}
