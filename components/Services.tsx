"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { services } from "@/lib/site";
import { gsap, MOTION, popLetters, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { LineArrow } from "./shapes";

export function Services() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, (context) => {
        const title = root.current!.querySelector("[data-title]")!;
        gsap.set(title, { visibility: "hidden" });
        ScrollTrigger.create({
          trigger: title,
          start: "top 82%",
          once: true,
          onEnter: () => context.add(() => void popLetters(title, { stagger: 0.018 })),
        });
        gsap.utils.toArray<HTMLElement>("[data-service]").forEach((card, i) => {
          const trigger = card.parentElement;
          gsap.from(card, {
            y: 180,
            rotation: [-7, 4, 8][i],
            duration: 0.9,
            delay: i * 0.09,
            ease: "back.out(1.4)",
            scrollTrigger: { trigger, start: "top 88%" },
          });
          gsap.from(card.querySelector("[data-shot]"), {
            yPercent: 26,
            ease: "none",
            scrollTrigger: { trigger, start: "top bottom", end: "center center", scrub: 0.5 },
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="services"
      tabIndex={-1}
      aria-labelledby="services-title"
      className="relative overflow-clip bg-white px-5 py-24 outline-none lg:px-[5.25vw] lg:py-32"
    >
      <div data-perch data-rot="-8" className="absolute right-5 top-7 aspect-[50.1/30] w-[22vw] lg:right-[6vw] lg:top-28 lg:w-[13vw]" />
      <h2 id="services-title" data-title className="title">
        Pick what you need. <br className="hidden lg:block" />
        We handle the rest.
      </h2>
      <ul className="mt-12 grid gap-5 md:grid-cols-3 lg:mt-16 lg:gap-8">
        {services.map((s) => (
          <li key={s.id}>
            <Link
              data-service
              href={`/services#${s.id}`}
              className={`group relative block h-[440px] overflow-hidden rounded-[30px] p-7 lg:h-[clamp(460px,34vw,620px)] lg:p-8 ${s.ground}`}
            >
              <span className="flex items-start justify-between gap-4">
                <span className="text-[clamp(1.625rem,2.4vw,2.75rem)] font-bold leading-[1.15] tracking-[-.025em]">{s.name}</span>
                <LineArrow className="mt-1 w-8 shrink-0 transition-transform duration-200 group-hover:-translate-y-1 group-hover:translate-x-1" />
              </span>
              <span className="mt-2 block max-w-[34ch] text-[1.1875rem] leading-snug">{s.line}</span>
              <span data-shot className="absolute left-7 top-[50%] block w-full lg:left-8">
                <Image
                  src={s.image}
                  alt=""
                  width={1200}
                  height={800}
                  sizes="(min-width: 768px) 32vw, 92vw"
                  className="aspect-[3/2] w-full rounded-tl-2xl object-cover object-left-top transition-transform duration-500 ease-[cubic-bezier(.2,1.3,.4,1)] motion-safe:group-hover:-translate-x-2 motion-safe:group-hover:-translate-y-5"
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
