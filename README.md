# acetle website

Next.js, Tailwind CSS, GSAP and Lenis.

    npm run dev      # work on it at http://localhost:3000
    npm run build    # check it builds
    npm start        # run the built site

## Before you go live

1. Copy `.env.example` to `.env.local` and fill it in. Until then the live form shows an error instead of losing requests. In dev, requests are printed in the terminal.
2. Add your email and phone in `lib/site.ts`. "Call us" appears in the header once a phone number is set.
3. Replace the sample projects in `lib/site.ts` with real work and set `concept: false`.

## Where things are

- `app/`: the pages. `/`, `/services`, and `/get-found` for ads.
- `components/`: one file per section, each with its own animation.
- `lib/site.ts`: projects, services and contact details.
- `app/globals.css`: colours, buttons and the scaling 1600 x 900 hero sheet.

Everything is flat 2D. Visitors who ask their device for less motion see the finished layout without animation.
