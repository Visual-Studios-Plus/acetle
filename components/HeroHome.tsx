"use client";

import { useId, useRef } from "react";
import { DESKTOP, gsap, MOTION, popLetters, useGSAP } from "@/lib/gsap";
import { Dot } from "./Dot";
import { HashLink } from "./SmoothScroll";
import { Arrow, LineArrow, Loop } from "./shapes";

const LEFT = "M174 526V576Q174 612 210 612H262";
const RIGHT = "M1500 246H1510Q1540 246 1540 276V610Q1540 640 1510 640H1440";

export function HeroHome() {
  const root = useRef<HTMLElement>(null);
  const mask = useId();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION, () => {
        const show = { visibility: "visible" };
        gsap.set("[data-intro]:not([data-line])", { visibility: "visible" });
        const tl = gsap.timeline({ defaults: { ease: "back.out(1.7)" } });
        tl.add(popLetters("[data-line]"), 0.1)
          .from("[data-badge]", { scale: 0, rotation: -120, duration: 0.8 }, 0.45)
          .from("[data-badge] svg", { yPercent: 130, duration: 0.6 }, 0.75)
          .from("[data-pill]", { scale: 0.3, autoAlpha: 0, duration: 0.6 }, 0.35)
          // the switch turns on: the knob slides across and the project appears behind it
          .from("[data-knob]", { x: () => -0.672 * (root.current!.querySelector("[data-pill]") as HTMLElement).offsetWidth, duration: 0.7, ease: "power3.inOut" }, 0.85)
          .from("[data-picture]", { clipPath: "inset(0% 100% 0% 0% round 99em)", duration: 0.7, ease: "power3.inOut" }, 0.85)
          .from("[data-sun]", { y: 70, duration: 1, ease: "power2.out" }, 1.15)
          .from("[data-loop] [data-ribbon]", { clipPath: "inset(0% 100% 0% 0%)", duration: 0.9, ease: "power3.inOut" }, 0.7)
          .from("[data-loop] [data-smile]", { scale: 0, transformOrigin: "50% 0%", duration: 0.5, ease: "back.out(2.6)" }, 1.45)
          .fromTo("[data-trace]", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.7, ease: "power2.inOut", stagger: 0.15 }, 1.25)
          .from("[data-end]", { scale: 0, transformOrigin: "50% 50%", duration: 0.4, ease: "back.out(3)", stagger: 0.15 }, 1.85)
          // the full stop drops in last
          .from("[data-drop]", { y: () => -window.innerHeight * 0.85, duration: 1.1, ease: "bounce.out" }, 1)
          .from("[data-foot]", { y: 24, autoAlpha: 0, duration: 0.5, ease: "power2.out", stagger: 0.1 }, 0.9);
        return () => gsap.set("[data-intro]", show);
      });

      mm.add(DESKTOP, () => {
        gsap
          .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 } })
          .to("[data-slide=left]", { xPercent: -22 }, 0)
          .to("[data-slide=right]", { xPercent: 16 }, 0)
          .to("[data-spin]", { rotation: 40, yPercent: -30 }, 0)
          // and rolls away as you scroll
          .to("[data-roll]", { x: () => window.innerWidth * 0.22, rotation: 320 }, 0);
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="overflow-clip bg-mist">
      {/* Bottom padding on phones keeps the text clear of the big dot in the corner. */}
      <div className="stage flex min-h-svh flex-col px-5 pb-[62vw] pt-28 md:pb-[40vw] lg:block lg:min-h-0 lg:p-0">
        <svg viewBox="0 0 1600 900" fill="none" className="pointer-events-none absolute inset-0 hidden size-full lg:block" aria-hidden="true">
          <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="900">
            {[LEFT, RIGHT].map((d) => (
              <path key={d} data-trace d={d} stroke="#fff" strokeWidth="12" />
            ))}
          </mask>
          <g mask={`url(#${mask})`} stroke="#0B1020" strokeWidth="5" strokeDasharray="17 13" data-intro>
            <path d={LEFT} />
            <path d={RIGHT} />
          </g>
          <circle data-intro data-end cx="272" cy="612" r="12" fill="#FF5C05" />
          <circle data-intro data-end cx="1430" cy="640" r="12" fill="#0042E2" />
        </svg>

        <h1 className="big text-[19vw] lg:text-[length:calc(var(--u)*212)]">
          <span data-slide="left" className="block lg:absolute lg:left-84 lg:top-142">
            <span data-intro data-line className="block">Websites </span>
          </span>
          <span data-slide="right" className="block lg:absolute lg:left-300 lg:top-336">
            <span data-intro data-line className="block">that bring </span>
          </span>
          <span data-slide="left" className="block lg:absolute lg:left-300 lg:top-530">
            <span data-intro data-line className="block">customers</span>
          </span>
        </h1>

        <div data-intro data-pill className="absolute hidden overflow-hidden rounded-full bg-blue lg:left-1000 lg:top-164 lg:block lg:h-164 lg:w-500" aria-hidden="true">
          <div data-picture className="absolute lg:left-12 lg:top-12 lg:h-140 lg:w-324" style={{ clipPath: "inset(0% 0% 0% 0% round 99em)" }}>
            <svg viewBox="0 0 324 140" className="size-full">
              <path d="M0 0H324V140H0Z" fill="#F58A8A" />
              <circle data-sun cx="162" cy="88" r="52" fill="#FFF1C9" />
              <path d="M0 90C28 58 72 56 112 90ZM206 90C238 50 292 52 324 72V90Z" fill="#7D2E5C" />
              <path d="M0 90H324V140H0Z" fill="#0F6E84" />
              <path d="M118 99.5H206M130 111.5H194M144 123.5H180" stroke="#FFF1C9" strokeWidth="5" strokeLinecap="round" />
            </svg>
          </div>
          <div data-knob className="absolute grid place-items-center rounded-full bg-white text-blue lg:right-12 lg:top-12 lg:size-140">
            <LineArrow className="w-1/2" />
          </div>
        </div>

        <div data-intro data-badge className="absolute hidden place-items-center overflow-hidden rounded-full bg-orange lg:left-92 lg:top-362 lg:grid lg:size-164" aria-hidden="true">
          <Arrow className="lg:w-62" />
        </div>

        <div className="relative mt-8 w-[78vw] md:w-[46vw] text-orange lg:absolute lg:left-1168 lg:top-355 lg:mt-0 lg:w-324 lg:max-w-none" data-spin>
          <div data-intro data-loop>
            <Loop className="w-full" />
          </div>
        </div>

        <p data-intro data-foot className="lead relative z-10 mt-6 max-w-[30ch] lg:absolute lg:bottom-58 lg:left-92 lg:mt-0 lg:w-600 lg:max-w-none">
          We design and build websites for businesses that want more calls, bookings and orders.
        </p>

        <div className="relative z-10 mt-6 flex gap-4 lg:absolute lg:bottom-58 lg:right-84 lg:mt-0 lg:gap-16">
          <span data-intro data-foot>
            <HashLink href="#work" className="btn btn-line">
              See our work
              {/* points down on phones, where the work is below */}
              <LineArrow className="rotate-135 lg:hidden" />
            </HashLink>
          </span>
          <span data-intro data-foot className="hidden lg:block">
            <HashLink href="#start" data-main-cta className="btn btn-blue">
              Get a website plan <LineArrow />
            </HashLink>
          </span>
        </div>

        <div data-roll className="absolute -bottom-[19vw] -right-[24vw] md:-bottom-[16vw] md:-right-[12vw] lg:bottom-auto lg:left-1261 lg:right-auto lg:top-569">
          <div data-intro data-drop>
            <Dot lookAt="[data-main-cta]" className="w-[84vw] text-blue md:w-[58vw] lg:w-132" />
          </div>
        </div>
      </div>
    </section>
  );
}
