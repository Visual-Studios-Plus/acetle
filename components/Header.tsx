"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { useLenis } from "lenis/react";
import { contact } from "@/lib/site";
import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { HashLink } from "./SmoothScroll";
import { LineArrow, Logo, Loop, type Tone } from "./shapes";

const tones: Record<string, Tone> = { "/services": "blue", "/get-found": "orange" };
/** Beyond the last pixel, so a toggle never switches back at the bottom of the page. */
const PAST_END = 1e7;
const links = [
  { href: "/#work", label: "Our work" },
  { href: "/services", label: "Services" },
];

export function Header() {
  const path = usePathname();
  const tone = tones[path] ?? "default";
  const root = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const lenis = useLenis();

  useGSAP(
    () => {
      // Past the hero the logo is gone, so the capsule grows a home button.
      const grow = gsap.to("[data-home]", { width: "auto", autoAlpha: 1, duration: 0.45, ease: "back.out(1.6)", paused: true });
      ScrollTrigger.create({
        start: () => window.innerHeight * 0.6,
        end: PAST_END,
        onToggle: (s) => (s.isActive ? grow.play() : grow.reverse()),
      });
      // On phones the main button stays at the bottom edge until the form is on screen.
      const bar = gsap.fromTo("[data-bar]", { yPercent: 160, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.4, ease: "power3.out", paused: true });
      bar.play();
      const form = document.getElementById("start");
      if (form)
        ScrollTrigger.create({
          trigger: form,
          start: "top 75%",
          end: "bottom 30%",
          onToggle: (s) => (s.isActive ? bar.reverse() : bar.play()),
        });
    },
    { scope: root, dependencies: [path], revertOnUpdate: true },
  );

  const open = () => {
    menu.current!.showModal();
    lenis?.stop();
    if (window.matchMedia(MOTION).matches) {
      gsap.fromTo(menu.current, { clipPath: "circle(0% at calc(100% - 44px) 44px)" }, { clipPath: "circle(150% at calc(100% - 44px) 44px)", duration: 0.6, ease: "power3.inOut" });
      gsap.from(menu.current!.querySelectorAll("li"), { y: 60, autoAlpha: 0, stagger: 0.07, delay: 0.2, duration: 0.5, ease: "back.out(1.6)" });
    }
  };
  // The opening played backwards: the links drop away, then the orange circle shrinks into the button.
  const close = () => {
    const d = menu.current;
    if (!d?.open) return;
    lenis?.start();
    const items = d.querySelectorAll("li");
    gsap.killTweensOf([d, items]);
    if (!window.matchMedia(MOTION).matches) return d.close();
    gsap
      .timeline({
        onComplete: () => {
          d.close();
          gsap.set([d, items], { clearProps: "all" });
        },
      })
      .to([...items].reverse(), { y: 60, autoAlpha: 0, stagger: 0.05, duration: 0.3, ease: "back.in(1.6)" })
      .to(d, { clipPath: "circle(0% at calc(100% - 44px) 44px)", duration: 0.5, ease: "power3.inOut" }, 0.15);
  };

  return (
    <header ref={root}>
      <a href="#main" className="btn btn-ink fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">
        Skip to content
      </a>

      <div className="absolute inset-x-0 top-0 z-30 flex h-22 items-center justify-between px-5 lg:h-[calc(var(--u)*144)] lg:px-[calc((100vw-var(--u)*1600)/2+var(--u)*60)]">
        <Link href="/" aria-label="acetle, home" className={tone === "default" ? "text-blue" : tone === "orange" ? "text-ink" : "text-white"}>
          <Logo tone={tone} aria-hidden="true" className="w-[98px] lg:w-[max(130px,calc(var(--u)*168))]" />
        </Link>
        {contact.phone && (
          <a
            href={`tel:${contact.phone.replace(/\s/g, "")}`}
            className={`btn btn-line hidden !h-[max(3rem,calc(var(--u)*54))] !text-[max(1rem,calc(var(--u)*19))] lg:inline-flex ${tone === "blue" ? "text-white" : ""}`}
          >
            Call us
          </a>
        )}
      </div>

      <nav
        aria-label="Main"
        className="fixed left-1/2 top-[max(16px,calc(var(--u)*38))] z-40 hidden -translate-x-1/2 items-center rounded-[22px] bg-ink p-[7px] text-[1.0625rem] font-semibold text-white shadow-[0_0_0_1.5px_var(--color-ink-2)] lg:flex"
      >
        <Link data-home href="/" aria-label="Home" className="invisible w-0 overflow-hidden rounded-2xl text-orange">
          <span className="block px-3 py-2 xl:px-4 xl:py-3">
            <Loop className="w-9" />
          </span>
        </Link>
        <HashLink href="#start" className="whitespace-nowrap rounded-2xl bg-orange px-4 py-2 xl:px-5 xl:py-3 text-ink transition-colors hover:bg-[#ff7a33]">
          Start a project
        </HashLink>
        {links.map((l) => (
          <HashLink key={l.href} href={l.href} aria-current={path === l.href ? "page" : undefined} className="whitespace-nowrap rounded-2xl px-4 py-2 xl:px-5 xl:py-3 transition-colors hover:bg-ink-2">
            {l.label}
          </HashLink>
        ))}
      </nav>

      <button type="button" onClick={open} aria-label="Open menu" className="fixed right-5 top-5 z-40 grid size-12 place-items-center rounded-full bg-ink text-white shadow-[0_0_0_1.5px_var(--color-ink-2)] lg:hidden">
        <svg viewBox="0 0 24 24" className="w-6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
          <path d="M4 8h16M4 16h16" />
        </svg>
      </button>

      <div data-bar className="invisible fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 lg:hidden">
        <HashLink href="#start" className="btn btn-blue w-full shadow-[0_0_0_3px_#fff]">
          Get a website plan <LineArrow />
        </HashLink>
      </div>

      <dialog
        ref={menu}
        aria-label="Menu"
        onClose={() => lenis?.start()}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        className="h-dvh w-screen bg-orange p-5 text-ink">
        <div className="flex h-12 items-center justify-between">
          <Logo tone="orange" className="w-[98px]" />
          <button type="button" onClick={close} aria-label="Close menu" className="grid size-12 place-items-center rounded-full bg-ink text-white">
            <svg viewBox="0 0 24 24" className="w-6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <ul className="mt-16 grid gap-3">
          {[{ href: "/", label: "Home" }, ...links, { href: "#start", label: "Start a project" }].map((l) => (
            <li key={l.href}>
              <HashLink
                href={l.href}
                onClick={close}
                className="big block py-2 text-[13vw]"
              >
                {l.label}
              </HashLink>
            </li>
          ))}
        </ul>
      </dialog>
    </header>
  );
}
