"use client";

import Image from "next/image";
import { useId, useRef } from "react";
import { DESKTOP, gsap, MOTION, popLetters, useGSAP } from "@/lib/gsap";
import { Dot } from "./Dot";
import { HashLink } from "./SmoothScroll";
import { Arrow, LineArrow } from "./shapes";
import { whenReady } from "@/lib/ready";
import { projects } from "@/lib/site";

const LEFT = "M174 526V576Q174 612 210 612H262";

/** Websites that pop out when "Websites" is hovered. */
const peek = ["tizam", "sobako", "bigman"].map((id) => projects.find((p) => p.id === id)!);
const peekPose = [
  "lg:left-6 -rotate-6 delay-75",
  "lg:left-146 rotate-3 delay-150",
  "lg:left-286 -rotate-3 delay-[225ms]",
];

export function HeroHome() {
  const root = useRef<HTMLElement>(null);
  const mask = useId();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION, () => {
        const show = { visibility: "visible" };
        gsap.set("[data-intro]:not([data-line])", { visibility: "visible" });
        const tl = gsap.timeline({ paused: true, defaults: { ease: "back.out(1.7)" } });
        tl.add(popLetters("[data-line]"), 0.1)
          .from("[data-badge]", { scale: 0, rotation: -120, duration: 0.8 }, 0.45)
          .from("[data-badge] svg", { yPercent: 130, duration: 0.6 }, 0.75)
          .fromTo("[data-trace]", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.7, ease: "power2.inOut" }, 1.25)
          .from("[data-end]", { scale: 0, transformOrigin: "50% 50%", duration: 0.4, ease: "back.out(3)" }, 1.85)
          // the full stop drops in last
          .from("[data-drop]", { y: () => -window.innerHeight * 0.85, duration: 1.1, ease: "bounce.out" }, 1)
          .from("[data-foot]", { y: 24, autoAlpha: 0, duration: 0.5, ease: "power2.out", stagger: 0.1 }, 0.9);
        const cancel = whenReady(() => tl.play());
        return () => {
          cancel();
          gsap.set("[data-intro]", show);
        };
      });

      mm.add(DESKTOP, () => {
        gsap
          .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 } })
          .to("[data-slide=left]", { xPercent: -22 }, 0)
          .to("[data-slide=right]", { xPercent: 16 }, 0)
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
            <path data-trace d={LEFT} stroke="#fff" strokeWidth="12" />
          </mask>
          <g mask={`url(#${mask})`} stroke="#0B1020" strokeWidth="5" strokeDasharray="17 13" data-intro>
            <path d={LEFT} />
          </g>
          <circle data-intro data-end cx="272" cy="612" r="12" fill="#FF5C05" />
        </svg>

        <h1 className="big text-[19vw] lg:text-[length:calc(var(--u)*212)]">
          {/* Hovering splits the word and shows real work in the gap. */}
          <span data-slide="left" className="group block lg:absolute lg:left-84 lg:top-142 lg:hover:z-20">
            <span data-intro data-line className="block whitespace-nowrap">
              <span className="inline-block">Web</span>
              <span className="inline-block transition-transform duration-500 ease-[cubic-bezier(.2,1.3,.4,1)] motion-reduce:transition-none lg:group-hover:translate-x-590">sites</span>{" "}
            </span>
            <span aria-hidden="true" className="absolute inset-y-0 hidden lg:left-[1.93em] lg:block">
              {peek.map((p, i) => (
                <Image
                  key={p.id}
                  src={p.image}
                  alt=""
                  width={600}
                  height={400}
                  sizes="20vw"
                  className={`invisible absolute top-1/2 aspect-[3/2] max-w-none -translate-y-1/2 scale-0 rounded-[calc(var(--u)*18)] object-cover object-top transition-[scale,visibility] duration-400 ease-[cubic-bezier(.2,1.3,.4,1)] group-hover:visible group-hover:scale-100 motion-reduce:transition-none lg:w-290 ${peekPose[i]}`}
                />
              ))}
            </span>
          </span>
          <span data-slide="right" className="block lg:absolute lg:left-300 lg:top-336">
            <span data-intro data-line className="block">that bring </span>
          </span>
          <span data-slide="left" className="block lg:absolute lg:left-300 lg:top-530">
            <span data-intro data-line className="block">customers</span>
          </span>
        </h1>

        <div data-intro data-badge className="absolute hidden place-items-center overflow-hidden rounded-full bg-orange lg:left-92 lg:top-362 lg:grid lg:size-164" aria-hidden="true">
          <Arrow className="lg:w-62" />
        </div>

        {/* Where the orange loop rests. A hand carries it on to the next sections. */}
        <div data-perch className="relative mt-8 aspect-[50.1/30] w-[78vw] md:w-[46vw] lg:absolute lg:left-1168 lg:top-355 lg:mt-0 lg:w-324" />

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
