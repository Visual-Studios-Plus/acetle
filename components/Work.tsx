"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent } from "react";
import { useLenis } from "lenis/react";
import { projects, type Project } from "@/lib/site";
import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { ProjectDialog } from "./ProjectDialog";

// The first ten, five to a row. Reorder the list in lib/site.ts to change which show.
const PER_ROW = 5;
const rows = [projects.slice(0, PER_ROW), projects.slice(PER_ROW, PER_ROW * 2)];

export function Work() {
  const root = useRef<HTMLElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const lenis = useLenis();
  const [open, setOpen] = useState<{ project: Project; from: HTMLElement } | null>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const [top, bottom] = gsap.utils.toArray<HTMLElement>("[data-row]");
        const spare = (row: HTMLElement) => Math.max(0, row.scrollWidth - window.innerWidth);
        const lean = [top, bottom].map((row) => gsap.quickTo(row, "skewX", { duration: 0.5, ease: "power3.out" }));

        // The section holds still while the top row runs left and the bottom row runs right.
        const tl = gsap.timeline({
          defaults: { ease: "none", duration: 1 },
          scrollTrigger: {
            trigger: root.current,
            pin: true,
            start: "top top",
            end: () => "+=" + Math.max(spare(top), window.innerHeight * 0.8),
            scrub: 0.4,
            invalidateOnRefresh: true,
            onUpdate: (s) => {
              const skew = gsap.utils.clamp(-6, 6, s.getVelocity() / -350);
              lean[0](skew);
              lean[1](-skew);
            },
            onScrubComplete: () => lean.forEach((to) => to(0)),
          },
        });
        tl.fromTo(top, { x: 0 }, { x: () => -spare(top) }, 0).fromTo(bottom, { x: () => -spare(bottom) }, { x: 0 }, 0);
        trigger.current = tl.scrollTrigger!;

        // the cards are dealt in as the section arrives
        gsap.from("[data-card]", {
          y: 200,
          rotation: 10,
          stagger: 0.05,
          duration: 0.8,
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

  // Tabbing to a card scrolls the page to where that card is on screen.
  const reveal = (row: number, i: number) => {
    const s = trigger.current;
    const along = i / (PER_ROW - 1);
    if (s) lenis?.scrollTo(s.start + (s.end - s.start) * (row ? 1 - along : along), { duration: 0.6 });
  };

  const onKey = (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const cards = [...e.currentTarget.querySelectorAll("button")];
    const next = cards[cards.indexOf(document.activeElement as HTMLButtonElement) + step];
    if (next) {
      e.preventDefault();
      next.focus({ preventScroll: !!trigger.current });
    }
  };

  return (
    <section
      ref={root}
      id="work"
      tabIndex={-1}
      aria-labelledby="work-title"
      className="relative flex min-h-svh flex-col justify-center gap-[2.6svh] overflow-clip bg-ink pb-[3svh] pt-20 text-white outline-none lg:pt-[12svh]"
    >
      <div className="flex items-center justify-between gap-4 px-5 pb-[1svh] lg:px-[5.25vw]">
        <h2 id="work-title" className="big text-[min(17vw,13svh)] lg:text-[min(9.4vw,16svh)]">
          Made for <br className="lg:hidden" />
          business
        </h2>
        <div data-perch data-rot="8" className="aspect-[50.1/30] w-[min(22vw,24svh)] shrink-0 lg:w-[min(14vw,26svh)]" />
      </div>

      {/* both rows lie on one gently angled plane */}
      <div className="flex flex-col gap-[2.6svh] [transform:perspective(1400px)_rotateX(8deg)_rotateY(-12deg)_rotateZ(2deg)]">
        {rows.map((row, r) => (
          <ul
            key={r}
            data-row
            onKeyDown={onKey}
            aria-label={r ? "More websites" : "Websites"}
            className="no-bar flex w-max gap-4 px-5 motion-reduce:w-full motion-reduce:overflow-x-auto lg:gap-6 lg:px-[5.25vw]"
          >
            {row.map((p, i) => (
              <li key={p.id} data-card className="w-[min(62vw,42svh)] shrink-0">
                <button
                  type="button"
                  aria-label={`Open ${p.name}: ${p.line}`}
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && reveal(r, i)}
                  onClick={(e) => setOpen({ project: p, from: e.currentTarget })}
                  className="relative block w-full cursor-pointer overflow-hidden rounded-[18px] transition-[scale] duration-300 ease-[cubic-bezier(.2,1.3,.4,1)] motion-safe:hover:scale-[1.03] lg:rounded-[24px]"
                >
                  <Image src={p.image} alt="" width={1200} height={800} sizes="(min-width: 1024px) 30vw, 62vw" className="aspect-[3/2] w-full object-cover object-top" draggable={false} />
                  <span className="absolute bottom-2.5 left-2.5 rounded-full bg-ink px-3.5 py-1.5 text-sm font-semibold leading-tight lg:bottom-3 lg:left-3 lg:text-base">
                    {p.name}
                    {p.concept && " (concept)"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ))}
      </div>

      {open && <ProjectDialog {...open} onClosed={() => setOpen(null)} />}
    </section>
  );
}
