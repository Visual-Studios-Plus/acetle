import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, DrawSVGPlugin);

export const MOTION = "(prefers-reduced-motion: no-preference)";
export const PHONE = "(max-width: 1023px)";
export const DESKTOP = `${MOTION} and (min-width: 1024px)`;

/** Headline letters pop up one by one, then the original text is put back. */
export function popLetters(targets: gsap.DOMTarget, vars: gsap.TweenVars = {}) {
  const split = SplitText.create(targets, { type: "words,chars", aria: "none" });
  gsap.set(targets, { visibility: "visible" });
  return gsap.from(split.chars, {
    yPercent: 70,
    scale: 0.4,
    rotation: 10,
    autoAlpha: 0,
    transformOrigin: "50% 100%",
    duration: 0.7,
    ease: "back.out(1.9)",
    stagger: 0.028,
    ...vars,
    onComplete: () => split.revert(),
  });
}

export { gsap, useGSAP, ScrollTrigger, SplitText };
