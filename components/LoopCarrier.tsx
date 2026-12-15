"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { gsap, MOTION } from "@/lib/gsap";
import { whenReady } from "@/lib/ready";
import { Loop } from "./shapes";

type Box = { x: number; y: number; w: number; r: number };
type Point = { x: number; y: number };

const ASPECT = 30 / 50.1;
const INK = "#0B1020";
/** Thin light edge, so the black arms still show on the dark section. */
const EDGE = "#EEF1FA";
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
  const arms = useRef<(SVGGElement | null)[]>([]);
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
    // Desktop: hands hold the two ends from the sides. Phones: from below, as the loop nearly fills the width.
    const below = () => window.innerWidth < 768;
    // Where a hand waits off screen.
    const restFor = (b: Box, side: number): Point => ({
      x: side > 0 ? window.innerWidth + 60 : -60,
      y: b.y + b.w * ASPECT * (below() ? 1.1 : 0.5),
    });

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
        // without motion there is no carry, so it switches once the next section is well in view
        const b = boxOf(perches[still && t < 0.5 ? i - 1 : i]);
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
        // a spot on the edge of the loop, in the loop's own tilted space
        const [gx, gy] = below() ? (side > 0 ? [0.23, 0.46] : [-0.28, 0.46]) : side > 0 ? [0.47, -0.1] : [-0.47, 0.08];
        const lx = gx * b.w;
        const ly = gy * b.w * ASPECT;
        const grip = { x: b.x + lx * Math.cos(rad) - ly * Math.sin(rad), y: b.y + lx * Math.sin(rad) + ly * Math.cos(rad) };
        const shoulder = restFor(b, side);
        if (t < 0.18) {
          const e = out(part(t, 0, 0.18));
          return { x: lerp(shoulder.x, grip.x, e), y: lerp(shoulder.y, grip.y, e) };
        }
        if (t < 0.82) return grip;
        const e = into(part(t, 0.82, 1));
        return { x: lerp(grip.x, shoulder.x, e), y: lerp(grip.y, shoulder.y, e) };
      });

      const points = raw.map((pt, k) => {
        const sh = restFor(b, SIDES[k]);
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

      const scale = Math.max(0.5, h * 0.0058);
      SIDES.forEach((side, i) => {
        const a = arms.current[i]!;
        const g = hands.current[i]!;
        if (!reach) {
          a.style.visibility = g.style.visibility = "hidden";
          return;
        }
        a.style.visibility = g.style.visibility = "visible";
        // the hand always faces the loop, and turns with it
        const angle = below() ? b.r - 90 : side > 0 ? b.r + 180 : b.r;
        const dir = { x: Math.cos((angle * Math.PI) / 180), y: Math.sin((angle * Math.PI) / 180) };
        const target = reach.points[i];
        const back = (d: number) => `${target.x - dir.x * d} ${target.y - dir.y * d}`;
        // forearm straight out of the cuff, one soft elbow, then off the side of the screen
        const wrist = 46 * scale;
        const elbow = wrist + h * 0.5;
        const sway = Math.sin(now * 5 + i * 2) * h * 0.04;
        const s = {
          x: side > 0 ? window.innerWidth + 200 : -200,
          y: target.y - dir.y * elbow + h * (below() ? 0.35 : 0.9) + sway,
        };
        const ex = target.x - dir.x * elbow;
        const ey = target.y - dir.y * elbow;
        const len = Math.hypot(s.x - ex, s.y - ey) || 1;
        const round = h * 0.3;
        const d = `M${back(wrist)}L${back(elbow - round)}Q${ex} ${ey} ${ex + ((s.x - ex) / len) * round} ${ey + ((s.y - ey) / len) * round}L${s.x} ${s.y}`;
        [21, 18].forEach((width, k) => {
          a.children[k].setAttribute("d", d);
          a.children[k].setAttribute("stroke-width", String(width * scale));
        });
        // the gloves are drawn as a left hand; the right one is mirrored
        g.setAttribute("transform", `translate(${back(wrist)}) rotate(${angle}) scale(${scale} ${scale * (side > 0 ? -1 : 1)})`);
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
          <g key={side} ref={(g) => void (arms.current[i] = g)} fill="none" visibility="hidden">
            <path stroke={EDGE} />
            <path stroke={INK} />
          </g>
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
 * Cartoon gloves: thin outline, puffy cuff, stubby fingers and a dot on each knuckle.
 * Drawn as a left hand, fingers pointing right, wrist at 0,0.
 */
type Finger = [x: number, y: number, angle: number, length: number, tip: number, base: number];
type GloveParts = { fingers: Finger[]; thumb: Finger; dots: Point[] };

const CUFF = "M1 -17C-8 -21 -14 -13 -9 -8C-16 -5 -15 4 -9 6C-14 12 -8 20 0 17C5 22 14 18 12 11C17 7 17 -6 12 -10C14 -18 6 -22 1 -17Z";
const PALM = "M9 -12C14 -23 30 -26 42 -21C52 -16 53 16 42 21C30 26 14 23 9 12C6 5 6 -5 9 -12Z";

const OPEN: GloveParts = {
  fingers: [
    [38, -14, -22, 31, 5.6, 5.4],
    [42, -5, -7, 36, 5.8, 5.2],
    [42, 5, 7, 35, 5.8, 5.2],
    [38, 14, 21, 28, 5.4, 5.2],
  ],
  thumb: [24, -14, -62, 28, 6.2, 7],
  dots: [{ x: 43, y: -13 }, { x: 47, y: -4.5 }, { x: 47, y: 4.5 }, { x: 43, y: 13 }],
};
const FIST: GloveParts = {
  // close enough that the outlines between the fingers meet as single lines
  fingers: [
    [38, -16, 2, 30, 4.4, 4.4],
    [40, -5.4, 0, 32, 4.4, 4.4],
    [40, 5.4, 0, 32, 4.4, 4.4],
    [38, 16, -2, 28, 4.4, 4.4],
  ],
  thumb: [22, -15, -38, 28, 6.2, 7],
  dots: [{ x: 43, y: -14.5 }, { x: 47, y: -5 }, { x: 47, y: 5 }, { x: 43, y: 14.5 }],
};

const fingerPath = ([, , , l, tip, base]: Finger) =>
  `M0 ${-base}C${l * 0.35} ${-base} ${l * 0.5} ${-tip} ${l - tip} ${-tip}A${tip} ${tip} 0 0 1 ${l - tip} ${tip}C${l * 0.5} ${tip} ${l * 0.35} ${base} 0 ${base}Z`;

function Glove({ parts }: { parts: GloveParts }) {
  const shape = (
    <>
      <path d={PALM} />
      {[parts.thumb, ...parts.fingers].map((f, i) => (
        <path key={i} d={fingerPath(f)} transform={`translate(${f[0]} ${f[1]}) rotate(${f[2]})`} />
      ))}
    </>
  );
  return (
    <g strokeLinejoin="round">
      <path d={CUFF} fill="#fff" stroke={INK} strokeWidth="2.4" />
      {/* the same shape twice, dark then white, leaves one clean outline */}
      <g fill={INK} stroke={INK} strokeWidth="4.8">
        {shape}
      </g>
      <g fill="#fff">{shape}</g>
      {parts.dots.map((d) => (
        <circle key={d.y} cx={d.x} cy={d.y} r="1.3" fill={INK} />
      ))}
    </g>
  );
}
