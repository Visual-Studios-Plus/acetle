"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { sendEnquiry } from "@/app/actions";
import type { EnquiryState } from "@/lib/enquiry";
import { services, whenOptions } from "@/lib/site";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import { Dot } from "./Dot";
import { Arrow, LineArrow, Loop } from "./shapes";
import { Loop3D } from "./solids";

// Other sections fill in part of the sentence for the visitor.
const PREFILL = "acetle:prefill";
type Prefill = { like?: string; need?: string };
const prefill = (detail: Prefill) => window.dispatchEvent(new CustomEvent(PREFILL, { detail }));
export const likeProject = (like: string) => prefill({ like });
export const pickNeed = (need: string) => prefill({ need });

const idle: EnquiryState = { status: "idle" };

export function Enquiry() {
  const root = useRef<HTMLElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLHeadingElement>(null);
  const [state, action, pending] = useActionState(sendEnquiry, idle);
  const [business, setBusiness] = useState("");
  const [need, setNeed] = useState<string>(services[0].need);
  const [when, setWhen] = useState(whenOptions[0]);
  const [contact, setContact] = useState("");
  const [like, setLike] = useState("");
  const sent = state.status === "sent";

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<Prefill>).detail;
      if (d.like) setLike(d.like);
      if (d.need) setNeed(d.need);
    };
    window.addEventListener(PREFILL, on);
    return () => window.removeEventListener(PREFILL, on);
  }, []);

  useEffect(() => {
    if (state.status === "sent") done.current?.focus({ preventScroll: true });
    if (state.field) (form.current?.elements.namedItem(state.field) as HTMLElement | null)?.focus();
  }, [state]);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const scrollTrigger = { trigger: root.current, start: "top 60%" };
        gsap.from("[data-words]", { y: 70, autoAlpha: 0, stagger: 0.12, duration: 0.7, ease: "power3.out", scrollTrigger });
        gsap.from("[data-blank]", { scale: 0.5, rotation: -6, stagger: 0.14, duration: 0.7, delay: 0.25, ease: "back.out(2.4)", scrollTrigger });
        gsap.from("[data-ball]", { x: () => window.innerWidth * 0.45, rotation: 300, duration: 1.2, ease: "power3.out", scrollTrigger });
        gsap.from("[data-loop]", { y: 260, rotation: -50, autoAlpha: 0, duration: 0.9, delay: 0.5, ease: "back.out(1.6)", scrollTrigger });
      });
    },
    { scope: root },
  );

  // The dot hops and throws brand shapes when the request is in.
  useGSAP(
    () => {
      if (!sent || !window.matchMedia(MOTION).matches) return;
      gsap.from("[data-done] > *", { y: 60, autoAlpha: 0, stagger: 0.12, duration: 0.6, ease: "back.out(1.8)" });
      gsap.to("[data-ball]", { y: -90, duration: 0.32, ease: "power2.out", yoyo: true, repeat: 3 });
      gsap.utils.toArray<HTMLElement>("[data-bit]").forEach((bit) => {
        const angle = gsap.utils.random(-Math.PI * 0.95, -Math.PI * 0.2);
        const far = gsap.utils.random(260, 620);
        gsap
          .timeline()
          .set(bit, { autoAlpha: 1 })
          .fromTo(
            bit,
            { x: 0, y: 0, scale: 0.2, rotation: 0 },
            { x: Math.cos(angle) * far, y: Math.sin(angle) * far, scale: 1, rotation: gsap.utils.random(-300, 300), duration: 0.8, ease: "power3.out" },
          )
          .to(bit, { y: "+=700", autoAlpha: 0, duration: 1.1, ease: "power2.in" });
      });
    },
    { scope: root, dependencies: [sent] },
  );

  const error = state.status === "error" && !pending ? state.message : "";
  const bad = (f: string) => (error && state.field === f ? { "aria-invalid": true, "aria-describedby": "enquiry-error" } : {});

  return (
    <section
      ref={root}
      id="start"
      tabIndex={-1}
      aria-labelledby="start-title"
      className="relative flex min-h-svh flex-col overflow-clip bg-blue px-5 pb-[62vw] pt-24 text-white outline-none [--focus:#fff] lg:justify-center lg:px-[5.25vw] lg:py-28"
    >
      <h2 id="start-title" className="sr-only">
        Start a project
      </h2>

      {sent ? (
        <div data-done className="relative z-10">
          <h3 ref={done} tabIndex={-1} className="title outline-none">
            Got it. Thank you!
          </h3>
          <p className="lead mt-6 max-w-[34ch]">We will write back with a plan and a price. No call needed until you want one.</p>
        </div>
      ) : (
        <form
          ref={form}
          action={action}
          // React resets a form after its action, which would undo the visitor's choices on an error.
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            startTransition(() => action(data));
          }}
          noValidate
          className="relative z-10"
        >
          <div className="text-[clamp(2.125rem,min(5vw,8.4svh),5.5rem)] font-bold leading-[1.52] tracking-[-.035em]">
            <p data-words>
              Hi acetle, I run a{" "}
              <input
                data-blank
                className="blank"
                name="business"
                aria-label="Your kind of business"
                placeholder="bakery"
                autoComplete="off"
                maxLength={80}
                required
                value={business}
                onChange={(e) => setBusiness(e.target.value)}
                {...bad("business")}
              />
            </p>
            <p data-words>
              and I need{" "}
              <select data-blank className="blank" name="need" aria-label="What you need" value={need} onChange={(e) => setNeed(e.target.value)}>
                {services.map((s) => (
                  <option key={s.id}>{s.need}</option>
                ))}
              </select>
            </p>
            <p data-words>
              <select data-blank className="blank" name="when" aria-label="When you need it" value={when} onChange={(e) => setWhen(e.target.value)}>
                {whenOptions.map((w) => (
                  <option key={w}>{w}</option>
                ))}
              </select>
              .
            </p>
            <p data-words>
              Reach me at{" "}
              <input
                data-blank
                className="blank"
                name="contact"
                aria-label="Your email or phone number"
                placeholder="email or phone"
                autoComplete="email"
                maxLength={120}
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                {...bad("contact")}
              />
            </p>
          </div>

          <input type="hidden" name="like" value={like} />
          <div className="absolute -left-[9999px]" aria-hidden="true">
            <label>
              Leave this empty <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>

          {like && (
            <p className="mt-5 flex w-fit items-center gap-2 rounded-full bg-blue-dark py-1 pl-5 pr-1 text-lg">
              Something like {like}
              <button type="button" onClick={() => setLike("")} aria-label={`Remove ${like}`} className="grid size-11 cursor-pointer place-items-center rounded-full hover:bg-blue">
                <svg viewBox="0 0 24 24" className="w-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </p>
          )}

          <p id="enquiry-error" role="alert" className={error ? "mt-5 w-fit rounded-2xl bg-peach px-5 py-3 text-lg font-semibold text-ink" : ""}>
            {error}
          </p>

          <div data-words className="mt-8">
            <button
              type="submit"
              disabled={pending}
              data-send
              className="btn btn-orange !h-[clamp(4rem,6vw,6rem)] !px-[1.5em] !text-[clamp(1.375rem,2vw,2rem)] disabled:opacity-70"
            >
              {pending ? "Sending…" : "Send my request"} <LineArrow />
            </button>
          </div>
          <p data-words className="mt-8 max-w-[38ch] text-[1.1875rem] leading-snug lg:text-[1.375rem]">
            We reply with a plan and a price. No call needed until you want one.
          </p>
        </form>
      )}

      <div className="pointer-events-none absolute -bottom-[4vw] -right-[6vw] w-[54vw] lg:-bottom-[2.5vw] lg:right-[1.5vw] lg:w-[min(27vw,50svh)]">
        {Array.from({ length: 16 }, (_, i) => (
          <span key={i} data-bit className={`invisible absolute left-1/2 top-1/3 w-12 ${["text-orange", "text-white", "text-sky", "text-peach"][i % 4]}`}>
            {i % 3 === 0 ? <Loop /> : i % 3 === 1 ? <Arrow className="w-6" /> : <span className="block size-7 rounded-full bg-current" />}
          </span>
        ))}
        <div data-ball>
          <Dot lookAt="[data-send]" happy={sent} className="w-full text-sky" />
        </div>
      </div>
      <div className="pointer-events-none absolute bottom-[5vw] left-5 w-[36vw] text-orange lg:bottom-[4vw] lg:left-auto lg:right-[min(31vw,56svh)] lg:w-[min(17vw,30svh)]">
        <div data-loop>
          <Loop3D className="w-full -rotate-10 text-orange" />
        </div>
      </div>
    </section>
  );
}
