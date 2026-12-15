"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { useLenis } from "lenis/react";
import { projects as all, type Project } from "@/lib/site";
import { DESKTOP, gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { ProjectDialog } from "./ProjectDialog";

// The row shows the first five; reorder the list in lib/site.ts to change which.
const projects = all.slice(0, 5);

const tilt = [-3, 2.5, -2.5, 3, -2, 2.5];
const drop = [22, -4, 16, -8, 20, 0];

export function Work() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const lenis = useLenis();
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<{ project: Project; from: HTMLElement } | null>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(DESKTOP, () => {
        const row = track.current!;
        const distance = () => Math.max(1, row.scrollWidth - window.innerWidth); // very wide screens fit the whole row
        const lean = gsap.quickTo(row, "skewX", { duration: 0.5, ease: "power3.out" });

        const tl = gsap.timeline({
          defaults: { ease: "none", duration: 1 },
          scrollTrigger: {
            trigger: root.current,
            pin: true,
            start: "top top",
            end: () => "+=" + distance(),
            scrub: 0.4,
            invalidateOnRefresh: true,
            onUpdate: (s) => {
              setActive(Math.round(s.progress * (projects.length - 1)));
              lean(gsap.utils.clamp(-7, 7, s.getVelocity() / -350));
            },
            onScrubComplete: () => lean(0),
          },
        });
        tl.to(row, { x: () => -distance() }, 0)
          .to("[data-top]", { xPercent: -9 }, 0)
          .to("[data-front]", { xPercent: 4 }, 0);
        trigger.current = tl.scrollTrigger!;

        // the cards are dealt in as the section arrives
        gsap.from("[data-card]", {
          y: 260,
          rotation: 14,
          stagger: 0.08,
          duration: 0.9,
          ease: "back.out(1.3)",
          scrollTrigger: { trigger: root.current, start: "top 55%" },
        });
        return () => {
          trigger.current = null;
        };
      });
    },
    { scope: root },
  );

  // Tabbing to a card scrolls the pinned row to it.
  const reveal = (i: number) => {
    const s = trigger.current;
    if (s) lenis?.scrollTo(s.start + ((s.end - s.start) * i) / (projects.length - 1), { duration: 0.6 });
  };

  const onKey = (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const cards = [...track.current!.querySelectorAll("button")];
    const next = cards[cards.indexOf(document.activeElement as HTMLButtonElement) + step];
    if (next) {
      e.preventDefault();
      next.focus({ preventScroll: !!trigger.current });
    }
  };

  const now = projects[active];

  return (
    <section
      ref={root}
      id="work"
      tabIndex={-1}
      aria-labelledby="work-title"
      className="relative overflow-clip bg-ink text-white outline-none lg:motion-safe:flex lg:motion-safe:h-svh lg:motion-safe:items-center"
    >
      <div className="stage py-24 lg:py-0">
        <div data-perch data-rot="8" className="absolute right-5 top-8 aspect-[50.1/30] w-[24vw] lg:left-1150 lg:right-auto lg:top-110 lg:w-280" />
        <h2 id="work-title" className="big px-5 text-[20vw] lg:px-0">
          <span data-top className="block lg:absolute lg:left-74 lg:top-130 lg:text-[length:calc(var(--u)*250)]">
            Made for{" "}
          </span>
          <span data-front className="pointer-events-none relative z-20 block lg:absolute lg:right-84 lg:top-586 lg:text-[length:calc(var(--u)*280)] lg:motion-reduce:top-735 lg:motion-reduce:text-[length:calc(var(--u)*170)]">
            business
          </span>
        </h2>

        <ul
          ref={track}
          onKeyDown={onKey}
          className="no-bar relative z-10 mt-10 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 lg:absolute lg:left-[calc((var(--u)*1600-100vw)/2)] lg:top-292 lg:mt-0 lg:w-[100vw] lg:scroll-px-84 lg:gap-24 lg:px-84 lg:py-30 lg:motion-safe:w-max lg:motion-safe:snap-none lg:motion-safe:overflow-visible"
        >
          {projects.map((p, i) => (
            <li
              key={p.id}
              className="w-[78vw] max-w-md shrink-0 snap-start lg:w-480 lg:max-w-none"
              style={{ "--tilt": `${tilt[i % 6]}deg`, "--drop": drop[i % 6] } as CSSProperties}
            >
              <div data-card>
                <button
                  type="button"
                  aria-label={`Open ${p.name}: ${p.line}`}
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && reveal(i)}
                  onClick={(e) => setOpen({ project: p, from: e.currentTarget })}
                  className="block w-full cursor-pointer overflow-hidden rounded-[22px] transition-[translate,rotate,scale] duration-300 ease-[cubic-bezier(.2,1.3,.4,1)] lg:rounded-[calc(var(--u)*26)] lg:motion-safe:translate-y-[calc(var(--drop)*var(--u))] lg:motion-safe:rotate-(--tilt) lg:motion-safe:hover:rotate-0 lg:motion-safe:hover:scale-[1.04]"
                >
                  <Image src={p.image} alt="" width={1200} height={800} sizes="(min-width: 1024px) 34vw, 78vw" className="aspect-[3/2] w-full object-cover object-top" draggable={false} />
                </button>
              </div>
              <p className="mt-[16px] text-[1.0625rem] leading-snug lg:motion-safe:hidden">
                <b className="text-xl">{p.name}</b>
                {p.concept && <span className="ml-[8px] rounded-full bg-ink-2 px-[10px] py-[4px] text-sm">Concept</span>}
                <br />
                {p.line}
              </p>
            </li>
          ))}
        </ul>

        <div aria-hidden="true" className="hidden lg:absolute lg:bottom-40 lg:left-84 lg:w-340 lg:motion-safe:block">
          <p className="text-[length:max(1.25rem,calc(var(--u)*28))] font-bold tracking-[-.02em]">
            {now.name}
            {now.concept && <span className="ml-[10px] rounded-full bg-ink-2 px-[10px] py-[4px] align-middle text-sm font-medium tracking-normal">Concept</span>}
          </p>
          <p className="text-[length:max(1rem,calc(var(--u)*21))] leading-snug">{now.line}</p>
        </div>
      </div>

      {open && <ProjectDialog {...open} onClosed={() => setOpen(null)} />}
    </section>
  );
}
