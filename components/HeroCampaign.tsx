"use client";

import { useRef } from "react";
import { DESKTOP, gsap, MOTION, popLetters, useGSAP } from "@/lib/gsap";
import { whenReady } from "@/lib/ready";
import { Dot } from "./Dot";
import { HashLink } from "./SmoothScroll";
import { LineArrow } from "./shapes";

export function HeroCampaign() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        gsap.set("[data-intro]:not([data-line])", { visibility: "visible" });
        const tl = gsap
          .timeline({ paused: true })
          .add(popLetters("[data-line]", { stagger: 0.04 }), 0.1)
          // peeks over the bottom edge, then comes all the way up
          .from("[data-peek]", { keyframes: { yPercent: [100, 62, 62, 0], easeEach: "power3.inOut" }, duration: 1.9 }, 0.5)
          .from("[data-foot]", { y: 24, autoAlpha: 0, stagger: 0.1, duration: 0.5, ease: "power2.out" }, 0.9);
        const cancel = whenReady(() => tl.play());
        return () => {
          cancel();
          gsap.set("[data-intro]", { visibility: "visible" });
        };
      });
      mm.add(DESKTOP, () => {
        gsap.to("[data-sink]", { yPercent: 45, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 } });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="overflow-clip bg-orange">
      <div className="stage flex min-h-svh flex-col px-5 pb-28 pt-28 lg:block lg:min-h-0 lg:p-0">
        <div data-sink className="absolute -bottom-[8vw] -right-[12vw] w-[92vw] md:w-[66vw] lg:bottom-auto lg:left-1128 lg:right-auto lg:top-538 lg:w-624">
          <div data-intro data-peek>
            <Dot lookAt="[data-main-cta]" className="w-full text-blue" />
          </div>
        </div>
        <h1 className="big relative text-[18.5vw] lg:text-[length:calc(var(--u)*250)]">
          <span data-intro data-line className="block lg:absolute lg:left-76 lg:top-150">Get found. </span>
          <span data-intro data-line className="block lg:absolute lg:left-76 lg:top-380">Get picked.</span>
        </h1>
        <p data-intro data-foot className="lead relative mt-6 max-w-[24ch] font-medium lg:absolute lg:bottom-58 lg:left-92 lg:mt-0 lg:w-470 lg:max-w-none">
          A clear, fast website that makes choosing you easy.
        </p>
        <div data-intro data-foot className="relative hidden lg:absolute lg:bottom-62 lg:left-620 lg:block">
          <HashLink href="#start" data-main-cta className="btn btn-ink">
            Get a website plan <LineArrow />
          </HashLink>
        </div>
      </div>
    </section>
  );
}
