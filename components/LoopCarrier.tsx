"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, type SVGProps } from "react";
import { gsap, MOTION } from "@/lib/gsap";
import { whenReady } from "@/lib/ready";
import { Loop } from "./shapes";

type Box = { x: number; y: number; w: number; r: number };
type Point = { x: number; y: number };

const ASPECT = 30 / 50.1;
const INK = "#0B1020";
/** One arm from each edge of the screen: right, then left. */
const SIDES = [1, -1] as const;
/** How much of the screen you scroll while the loop is carried to the next section. */
const CARRY_SPAN = 0.55;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const part = (p: number, from: number, to: number) => Math.min(1, Math.max(0, (p - from) / (to - from)));
const bump = (p: number, from: number, to: number) => Math.sin(part(p, from, to) * Math.PI);
const inOut = gsap.parseEase("power2.inOut");
const out = gsap.parseEase("power3.out");
const into = gsap.parseEase("power2.in");

/**
 * The orange loop from the logo, shared by the whole page. It rests on spots marked
 * data-perch (data-rot sets its tilt). As the next section scrolls in, two rubber-hose arms
 * reach in from the edges, grab it by both ends and carry it there, in step with the scroll.
 */
export function LoopCarrier() {
  const path = usePathname();
  const loop = useRef<HTMLDivElement>(null);
  const arms = useRef<(SVGPathElement | null)[]>([]);
  const hands = useRef<(SVGGElement | null)[]>([]);

  useEffect(() => {
    const perches = [...document.querySelectorAll<HTMLElement>("[data-perch]")];
    const el = loop.current!;
    if (!perches.length) return void (el.style.display = "none");
    el.style.display = "";
    const still = !window.matchMedia(MOTION).matches;

    const boxOf = (p: HTMLElement): Box => {
      const r = p.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, r: Number(p.dataset.rot ?? 0) };
    };
    const sectionTop = (p: HTMLElement) => (p.closest("section") ?? p).getBoundingClientRect().top;
    // arms come in level from the sides, a little below the loop
    // phones: the loop hugs the edges, so arms rise from the bottom corners instead
    const shoulderFor = (b: Box, side: number): Point =>
      window.innerWidth < 768
        ? { x: b.x + side * b.w * 0.75, y: window.innerHeight + 40 }
        : { x: side > 0 ? window.innerWidth + 40 : -40, y: b.y + b.w * ASPECT * 0.7 };

    const pop = { v: still ? 1 : 0 };
    const cancel = whenReady(() => gsap.to(pop, { v: 1, duration: 0.8, delay: 0.5, ease: "back.out(2)" }));

    // hands only show while the page is actually scrolling
    let lastScroll = -1;
    let engaged = 0;
    const onScroll = () => void (lastScroll = gsap.ticker.time);
    window.addEventListener("scroll", onScroll, { passive: true });

    const tick = () => {
      const now = gsap.ticker.time;
      engaged += ((now - lastScroll < 0.3 ? 1 : 0) - engaged) * 0.12;
      const vh = window.innerHeight;

      // Which hand-over is happening: section i is rising from the bottom edge towards the middle.
      let i = 0;
      let t = 1;
      for (let k = 1; k < perches.length; k++) {
        // Starts when the section reaches the bottom edge, or on the first scroll if it was already in view.
        const top = sectionTop(perches[k]);
        const start = Math.max(0, top + window.scrollY - vh);
        const progress = (window.scrollY - start) / (vh * CARRY_SPAN);
        if (progress <= 0) break;
        i = k;
        t = Math.min(1, progress);
      }

      if (still || t >= 1 || i === 0) {
        const b = boxOf(perches[i]);
        if (!still) {
          b.y += Math.sin(now * 2) * b.w * 0.015;
          b.r += Math.sin(now * 1.3) * 2;
        }
        return draw(b, 1, null, now);
      }

      const from = boxOf(perches[i - 1]);
      const to = boxOf(perches[i]);
      const c = inOut(part(t, 0.18, 0.82));
      const swing = Math.sin(c * Math.PI);
      const b = {
        x: lerp(from.x, to.x, c),
        y: lerp(from.y, to.y, c) - swing * Math.min(vh * 0.1, 110),
        w: lerp(from.w, to.w, c),
        r: lerp(from.r, to.r, c) + Math.sin(c * Math.PI * 2) * 10,
      };

      const rad = (b.r * Math.PI) / 180;
      const raw = SIDES.map((side) => {
        // each hand holds one end of the loop, following its tilt
        const reach = side * b.w * 0.4;
        const grip = { x: Math.min(window.innerWidth - 24, Math.max(24, b.x + Math.cos(rad) * reach)), y: b.y + Math.sin(rad) * reach + b.w * ASPECT * 0.12 };
        const shoulder = shoulderFor(b, side);
        if (t < 0.18) {
          const e = out(part(t, 0, 0.18));
          return { x: lerp(shoulder.x, grip.x, e), y: lerp(shoulder.y, grip.y, e) };
        }
        if (t < 0.82) return grip;
        const e = into(part(t, 0.82, 1));
        return { x: lerp(grip.x, shoulder.x, e), y: lerp(grip.y, shoulder.y, e) };
      });

      const points = raw.map((pt, k) => {
        const sh = shoulderFor(b, SIDES[k]);
        return { x: lerp(sh.x, pt.x, engaged), y: lerp(sh.y, pt.y, engaged) };
      });
      // squash when grabbed, bounce when let go
      const squash = 1 - 0.12 * bump(t, 0.15, 0.25) + 0.08 * bump(t, 0.8, 0.9);
      draw(b, squash, engaged < 0.03 ? null : { points, grabbing: engaged > 0.6 && t > 0.15 && t < 0.85 }, now);
    };

    function draw(b: Box, squash: number, reach: { points: Point[]; grabbing: boolean } | null, now: number) {
      const h = b.w * ASPECT;
      el.style.width = `${b.w}px`;
      el.style.transform = `translate3d(${b.x - b.w / 2}px, ${b.y - h / 2}px, 0) rotate(${b.r}deg) scale(${pop.v * (2 - squash)}, ${pop.v * squash})`;

      // chunky noodle arms and big gloves, sized to the loop
      // the glove is about half the loop's height, the arm about a tenth
      const scale = Math.max(0.5, b.w * ASPECT * 0.0045);
      const width = 12 * scale;
      SIDES.forEach((side, i) => {
        const a = arms.current[i]!;
        const g = hands.current[i]!;
        if (!reach) {
          a.style.visibility = g.style.visibility = "hidden";
          return;
        }
        a.style.visibility = g.style.visibility = "visible";
        const s = shoulderFor(b, side);
        const target = reach.points[i];
        const dx = target.x - s.x;
        const dy = target.y - s.y;
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len;
        const uy = dy / len;
        // the wrist sits behind the grip, so the glove lands on the loop
        const wrist = { x: target.x - ux * 30 * scale, y: target.y - uy * 30 * scale };
        // a rubber-hose arm: one soft C-shaped bend that wobbles as it moves
        const bend = (len * 0.16 + Math.sin(now * 6 + i * 2) * len * 0.03) * side;
        const c1 = { x: s.x + dx * 0.25 + uy * bend, y: s.y + dy * 0.25 - ux * bend };
        const c2 = { x: s.x + dx * 0.8 + uy * bend * 0.8, y: s.y + dy * 0.8 - ux * bend * 0.8 };
        a.setAttribute("d", `M${s.x} ${s.y}C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${wrist.x} ${wrist.y}`);
        a.setAttribute("stroke-width", String(width));
        const angle = (Math.atan2(wrist.y - c2.y, wrist.x - c2.x) * 180) / Math.PI;
        // the gloves are drawn as a left hand; the right arm's glove is mirrored
        g.setAttribute("transform", `translate(${wrist.x} ${wrist.y}) rotate(${angle}) scale(${scale} ${scale * (side > 0 ? -1 : 1)})`);
        const [openHand, fist] = g.querySelectorAll<SVGGElement>("[data-pose]");
        openHand.style.display = reach.grabbing ? "none" : "";
        fist.style.display = reach.grabbing ? "" : "none";
      });
    }

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("scroll", onScroll);
      cancel();
    };
  }, [path]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[35] overflow-clip">
      <svg className="absolute inset-0 size-full overflow-visible">
        {SIDES.map((side, i) => (
          <path key={side} ref={(p) => void (arms.current[i] = p)} fill="none" stroke={INK} strokeLinecap="round" visibility="hidden" />
        ))}
      </svg>
      <div ref={loop} className="absolute left-0 top-0 origin-center text-orange will-change-transform" style={{ transform: "scale(0)" }}>
        <Loop className="w-full" />
      </div>
      <svg className="absolute inset-0 size-full overflow-visible">
        {SIDES.map((side, i) => (
          <g key={side} ref={(g) => void (hands.current[i] = g)} visibility="hidden">
            <g data-pose>
              <Glove parts={OPEN} />
            </g>
            <g data-pose style={{ display: "none" }}>
              <Glove parts={FIST} />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}

/*
 * Old-cartoon gloves: puffy, with a heavy outline, fat round fingers, a rolled cuff and three
 * stitch lines on the back. Drawn as a left hand, fingers pointing right, wrist at 0,0.
 */
type Finger = [x: number, y: number, angle: number, length: number, thick?: number];
type GloveParts = { back: [x: number, y: number, w: number, h: number, r: number]; fingers: Finger[]; thumb: Finger; stitches: string };

const OPEN: GloveParts = {
  back: [12, -21, 36, 42, 19],
  fingers: [
    [42, -15, -26, 30],
    [46, -5, -8, 35],
    [46, 6, 9, 34],
    [42, 15, 27, 27],
  ],
  thumb: [30, -17, -72, 25, 15],
  stitches: "M22 -10q8 -2 15 0M21 0q8 -2 17 0M22 10q8 -2 15 0",
};
const FIST: GloveParts = {
  back: [12, -23, 40, 46, 20],
  fingers: [
    [38, -16.5, 0, 24, 12],
    [41, -5.5, 0, 24, 12],
    [41, 5.5, 0, 24, 12],
    [38, 16.5, 0, 21, 11.5],
  ],
  thumb: [24, -22, 10, 28, 13],
  stitches: "M20 -10q8 -2 15 0M19 0q8 -2 17 0M20 10q8 -2 15 0",
};

function Capsule({ f, ...rest }: { f: Finger } & SVGProps<SVGRectElement>) {
  const [x, y, angle, length, thick = 14] = f;
  return <rect x={0} y={-thick / 2} width={length} height={thick} rx={thick / 2} transform={`translate(${x} ${y}) rotate(${angle})`} {...rest} />;
}

/** One heavy outline round the whole glove, outlined fingers so each one reads, then the back, thumb and cuff on top. */
function Glove({ parts }: { parts: GloveParts }) {
  const [x, y, w, h, r] = parts.back;
  const line = { stroke: INK, strokeWidth: 3.2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const cuff = <rect x="-6" y="-17" width="16" height="34" rx="8" />;
  return (
    <g>
      <g fill={INK} stroke={INK} strokeWidth="8" strokeLinejoin="round">
        <rect x={x} y={y} width={w} height={h} rx={r} />
        {parts.fingers.map((f, i) => (
          <Capsule key={i} f={f} />
        ))}
        <Capsule f={parts.thumb} />
        {cuff}
      </g>
      {parts.fingers.map((f, i) => (
        <Capsule key={i} f={f} fill="#fff" {...line} />
      ))}
      <rect x={x} y={y} width={w} height={h} rx={r} fill="#fff" />
      <Capsule f={parts.thumb} fill="#fff" {...line} />
      <path d={parts.stitches} fill="none" {...line} strokeWidth="2.6" />
      <g fill="#fff" {...line}>
        {cuff}
      </g>
      <path d="M2 -15q3 15 0 30" fill="none" {...line} strokeWidth="2.6" />
    </g>
  );
}
