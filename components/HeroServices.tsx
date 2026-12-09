"use client";

import { useRef } from "react";
import { services } from "@/lib/site";
import { DESKTOP, gsap, MOTION, popLetters, useGSAP } from "@/lib/gsap";
import { whenReady } from "@/lib/ready";
import { Dot } from "./Dot";
import { HashLink } from "./SmoothScroll";
import { Arrow, LineArrow } from "./shapes";

export function HeroServices() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        gsap.set("[data-intro]:not([data-line])", { visibility: "visible" });
        const tl = gsap
          .timeline({ paused: true, defaults: { ease: "back.out(1.6)" } })
          .from("[data-drop]", { x: () => -window.innerWidth * 0.5, rotation: -360, duration: 1.1, ease: "power3.out" }, 0)
          .add(popLetters("[data-line]", { stagger: 0.06 }), 0.45)
          .from("[data-slash]", { y: () => window.innerHeight, duration: 0.9, ease: "back.out(1.2)" }, 0.8)
          .from("[data-row]", { x: -60, autoAlpha: 0, stagger: 0.09, duration: 0.6, ease: "power3.out" }, 0.9)
          .from("[data-foot]", { y: 24, autoAlpha: 0, stagger: 0.1, duration: 0.5, ease: "power2.out" }, 1);
        const cancel = whenReady(() => tl.play());
        return () => {
          cancel();
          gsap.set("[data-intro]", { visibility: "visible" });
        };
      });
      mm.add(DESKTOP, () => {
        gsap
          .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 } })
          .to("[data-word=open]", { xPercent: -12 }, 0)
          .to("[data-word=hours]", { xPercent: 10 }, 0)
          // the arrow takes off
          .to("[data-fly]", { yPercent: -110 }, 0);
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="overflow-clip bg-blue text-white [--focus:#fff]">
      <div className="stage flex min-h-svh flex-col px-5 pb-28 pt-28 lg:block lg:min-h-0 lg:p-0">
        <h1>
          <span className="sr-only">Open 24/7</span>
          <span aria-hidden="true" className="big block text-[36vw] lg:text-[length:calc(var(--u)*400)]">
            <span data-word="open" className="flex items-end lg:absolute lg:left-87 lg:top-130">
              <span data-intro data-drop className="mb-[.11em] block w-[.7em] shrink-0">
                <Dot lookAt="[data-main-cta]" className="w-full text-sky" />
              </span>
              <span data-intro data-line className="ml-[.01em] block">pen</span>
            </span>
            <span data-word="hours" className="flex lg:absolute lg:left-634 lg:top-478">
              <span data-intro data-line className="block">24</span>
              <span data-fly className="mx-[.05em] -mt-[.04em] block w-[.4675em] shrink-0 text-orange">
                <span data-intro data-slash className="block">
                  <Arrow className="w-full rotate-[17deg]" />
                </span>
              </span>
              <span data-intro data-line className="block">7</span>
            </span>
          </span>
        </h1>

        <div className="mt-8 lg:absolute lg:left-1150 lg:top-190 lg:mt-0 lg:w-390">
          <p data-intro data-foot className="lead">
            Your website can take orders while you sleep. We build it to.
          </p>
          <div data-intro data-foot className="mt-7 hidden lg:mt-28 lg:block">
            <HashLink href="#start" data-main-cta className="btn btn-orange">
              Get a website plan <LineArrow />
            </HashLink>
          </div>
        </div>

        <ul className="mt-auto pt-10 lg:absolute lg:bottom-60 lg:left-84 lg:w-470 lg:pt-0">
          {services.map((s) => (
            <li key={s.id} data-intro data-row className="border-t-2 border-[#6E95FF]">
              <HashLink
                href={`#${s.id}`}
                className="group flex h-16 items-center justify-between text-[1.625rem] font-bold tracking-[-.025em] lg:h-76 lg:text-[length:max(1.25rem,calc(var(--u)*34))]"
              >
                <span className="transition-transform duration-200 group-hover:translate-x-2">{s.name}</span>
                <LineArrow className="w-[1em] transition-transform duration-200 group-hover:-translate-y-1 group-hover:translate-x-1" />
              </HashLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
