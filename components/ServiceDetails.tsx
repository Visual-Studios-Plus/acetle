"use client";

import Image from "next/image";
import { useRef } from "react";
import { services } from "@/lib/site";
import { DESKTOP, gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { pickNeed } from "./Enquiry";
import { useScrollToId } from "./SmoothScroll";
import { LineArrow } from "./shapes";

/** Full-screen sheets that stack: each one slides over the last. */
export function ServiceDetails() {
  const root = useRef<HTMLDivElement>(null);
  const scrollToId = useScrollToId();

  useGSAP(
    () => {
      gsap.matchMedia().add(DESKTOP, () => {
        const sheets = gsap.utils.toArray<HTMLElement>("[data-sheet]");
        sheets.forEach((sheet, i) => {
          const start = { trigger: sheet.parentElement, start: "top 65%" };
          gsap.from(sheet.querySelectorAll("[data-part]"), { x: 70, autoAlpha: 0, stagger: 0.09, duration: 0.6, ease: "power3.out", scrollTrigger: start });
          gsap.from(sheet.querySelector("[data-shot]"), { y: 160, rotation: -10, duration: 0.9, ease: "back.out(1.4)", scrollTrigger: start });
          // Hold a sheet still while the next covers it. A sheet taller than the screen just scrolls.
          if (i < sheets.length - 1 && sheet.offsetHeight <= window.innerHeight + 1)
            ScrollTrigger.create({ trigger: sheet.parentElement, start: "top top", end: "+=100%", pin: sheet, pinSpacing: false });
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      {services.map((s) => (
        // The anchor is the still wrapper, not the pinned sheet, so links land in the right place.
        <div key={s.id} id={s.id} tabIndex={-1} className="relative outline-none">
          <section
            data-sheet
            aria-labelledby={`${s.id}-title`}
            className={`grid items-center gap-10 overflow-clip px-5 py-20 lg:min-h-svh lg:grid-cols-2 lg:gap-[6vw] lg:px-[5.25vw] lg:pb-10 lg:pt-28 ${s.ground}`}
          >
            <div>
              <h2 id={`${s.id}-title`} className="title">
                {s.name}
              </h2>
              <p className="lead mt-4 max-w-[34ch]">{s.line}</p>
              <div data-shot className="mt-8 max-w-[calc(44svh*1.5)] overflow-hidden rounded-[26px]">
                <Image src={s.image} alt="" width={1200} height={800} sizes="(min-width: 1024px) 42vw, 92vw" className="aspect-[3/2] w-full object-cover object-left-top" />
              </div>
            </div>
            <div>
              <dl>
                {s.parts.map(([name, text]) => (
                  <div key={name} data-part className="border-t-2 border-ink/25 py-5 lg:py-[2.2svh]">
                    <dt className="text-[clamp(1.5rem,2.3vw,2.375rem)] font-bold leading-tight tracking-[-.025em]">{name}</dt>
                    <dd className="mt-1 text-[1.1875rem] leading-snug">{text}</dd>
                  </div>
                ))}
              </dl>
              <div data-part className="pt-4">
                <button
                  type="button"
                  className="btn btn-blue"
                  onClick={() => {
                    pickNeed(s.need);
                    scrollToId("start");
                  }}
                >
                  Ask for {s.need} <LineArrow />
                </button>
              </div>
            </div>
          </section>
        </div>
      ))}
    </div>
  );
}
