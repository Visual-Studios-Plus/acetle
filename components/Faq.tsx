const questions = [
  [
    "How much does a website cost?",
    "It depends on how many pages and features you need. Send us the form and we reply with a plan and a clear price, before any work starts.",
  ],
  [
    "How long does it take?",
    "Your plan includes a timeline. A small business site goes live sooner than an online shop with lots of products.",
  ],
  ["Do I need to write the words or take the photos?", "No. We can write the words with you, and take the photos and video for you."],
  ["Can I update the website myself?", "Yes. We build sites your team can update without a developer, and show you how."],
  [
    "Will people find me on Google?",
    "Every site is built fast, with clean structure and the details search engines and AI assistants read, so customers can find you.",
  ],
  ["Can you redesign the website I already have?", "Yes. We keep what already brings you customers, fix the rest, and make sure your old links still work."],
  ["What happens after launch?", "We can look after hosting, updates, backups and support, so the site keeps working while you run your business."],
] as const;

/** Questions people ask before they get in touch. Opens one at a time. */
export function Faq() {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };

  return (
    <section id="questions" aria-labelledby="questions-title" className="relative overflow-clip bg-mist px-5 py-24 lg:px-[5.25vw] lg:py-32">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-[5vw]">
        <div>
          <h2 id="questions-title" className="title max-w-[10ch]">
            Questions, answered.
          </h2>
          {/* top right on phones; under the title on desktop, clear of the answers */}
          <div data-perch data-rot="10" className="absolute right-5 top-8 aspect-[50.1/30] w-[24vw] lg:static lg:mt-14 lg:w-[16vw]" />
        </div>
        <div className="faq border-b-2 border-ink">
          {questions.map(([q, a]) => (
            <details key={q} name="faq" className="group border-t-2 border-ink">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-[clamp(1.375rem,2.2vw,2.125rem)] font-bold leading-tight tracking-[-.02em] [&::-webkit-details-marker]:hidden">
                {q}
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ink text-white transition-[transform,background-color] duration-300 ease-[cubic-bezier(.2,1.3,.4,1)] group-open:rotate-45 group-open:bg-orange group-open:text-ink">
                  <svg viewBox="0 0 24 24" className="w-6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </span>
              </summary>
              <p className="max-w-[56ch] pb-7 pr-16 text-[1.1875rem] leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
    </section>
  );
}
