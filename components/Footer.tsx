"use client";

import Link from "next/link";
import { useRef } from "react";
import { contact } from "@/lib/site";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import { HashLink } from "./SmoothScroll";
import { Logo } from "./shapes";

export function Footer({ year }: { year: number }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        gsap
          .timeline({ scrollTrigger: { trigger: "[data-mark]", start: "top 92%" } })
          .from("[data-letter]:not([data-letter=dot])", { yPercent: 130, duration: 0.8, ease: "back.out(1.4)", stagger: 0.07 })
          .from("[data-letter=dot]", { y: -60, autoAlpha: 0, duration: 0.8, ease: "bounce.out" }, "-=0.35");
      });
    },
    { scope: root },
  );

  return (
    <footer ref={root} className="overflow-clip bg-orange px-5 pb-28 pt-16 text-ink lg:px-[5.25vw] lg:pb-12 lg:pt-24">
      <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-8 text-xl font-semibold">
        <ul className="flex flex-wrap gap-x-8 gap-y-1">
          {[
            ["/#work", "Our work"],
            ["/services", "Services"],
            ["#start", "Start a project"],
          ].map(([href, label]) => (
            <li key={href}>
              <HashLink href={href} className="inline-block py-2.5 underline-offset-4 hover:underline">
                {label}
              </HashLink>
            </li>
          ))}
          {contact.email && (
            <li>
              <a href={`mailto:${contact.email}`} className="inline-block py-2.5 underline-offset-4 hover:underline">
                {contact.email}
              </a>
            </li>
          )}
          {contact.phone && (
            <li>
              <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="inline-block py-2.5 underline-offset-4 hover:underline">
                {contact.phone}
              </a>
            </li>
          )}
        </ul>
        <p className="py-2.5 text-lg font-medium">© {year} acetle</p>
      </div>
      <Link href="/" aria-label="acetle, home" data-mark className="mt-10 block overflow-clip pt-2 lg:mt-16">
        <Logo tone="orange" aria-hidden="true" className="w-full" />
      </Link>
    </footer>
  );
}
