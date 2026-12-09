"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useLenis } from "lenis/react";
import type { Project } from "@/lib/site";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import { likeProject } from "./Enquiry";
import { useScrollToId } from "./SmoothScroll";
import { LineArrow } from "./shapes";

type Props = { project: Project; from: HTMLElement; onClosed: () => void };

/** The clicked card grows to fill the screen, and shrinks back when closed. */
export function ProjectDialog({ project, from, onClosed }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const toForm = useRef(false);
  const lenis = useLenis();
  const scrollToId = useScrollToId();

  useEffect(() => {
    const d = ref.current!;
    if (!d.open) d.showModal();
    lenis?.stop();
    return () => lenis?.start();
  }, [lenis]);

  const finish = () => {
    ref.current?.close();
    lenis?.start();
    onClosed();
    if (toForm.current) scrollToId("start");
    else from.focus({ preventScroll: true });
  };

  useGSAP(
    () => {
      if (!window.matchMedia(MOTION).matches) return;
      const r = from.getBoundingClientRect();
      tl.current = gsap
        .timeline()
        .from("[data-grow]", { left: r.left, top: r.top, width: r.width, height: r.height, borderRadius: 26, duration: 0.6, ease: "power3.inOut" })
        .from("[data-panel]", { xPercent: 12, autoAlpha: 0, duration: 0.4, ease: "back.out(1.4)" }, 0.45);
    },
    { scope: ref },
  );

  const close = () => {
    if (!tl.current) return finish();
    tl.current.eventCallback("onReverseComplete", finish).timeScale(1.4).reverse();
  };

  return createPortal(
    <dialog
      ref={ref}
      aria-labelledby="project-name"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      className="h-dvh w-screen overflow-clip bg-transparent text-ink"
    >
      <div data-grow className="absolute left-0 top-0 h-full w-full overflow-hidden" style={{ background: project.ground }}>
        <Image src={project.image} alt={`Homepage of ${project.name}`} width={1200} height={800} sizes="100vw" className="aspect-[3/2] w-full object-cover object-top lg:aspect-auto lg:size-full" />
      </div>
      <div
        data-panel
        className="absolute inset-x-3 bottom-3 flex flex-col gap-8 rounded-[30px] bg-white p-7 lg:inset-y-10 lg:left-auto lg:right-10 lg:w-[min(38vw,560px)] lg:justify-between lg:p-12"
      >
        <div>
          <h2 id="project-name" className="text-5xl font-extrabold tracking-[-.045em] lg:text-[min(5.5vw,5.5rem)] lg:leading-none">
            {project.name}
          </h2>
          <p className="mt-4 text-2xl leading-snug lg:mt-6 lg:text-3xl">{project.line}</p>
          {project.concept && <p className="mt-5 text-lg text-slate">This is a concept we designed to show what is possible, not a client project.</p>}
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="btn btn-blue"
            onClick={() => {
              likeProject(project.name);
              toForm.current = true;
              close();
            }}
          >
            I want one like this <LineArrow />
          </button>
          <a href={project.url} target="_blank" rel="noopener" className="btn btn-line">
            Visit the live site <LineArrow />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          <button type="button" className="btn btn-line" onClick={close}>
            Close
          </button>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
