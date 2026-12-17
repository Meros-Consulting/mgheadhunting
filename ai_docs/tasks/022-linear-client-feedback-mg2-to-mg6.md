# Task List: Linear Client Feedback Implementation (MG-2 to MG-6)

## Overview
Implement Mark Goldsmith's 5 Linear backlog items (`MG-2` through `MG-6`) covering header/footer branding refinements, footer LinkedIn & headquarters fixes, homepage insights curation, FAQ GEO/AI crawlability & homepage preview, and hero headline teal accent bar adjustments. All changes will be implemented on a dedicated feature branch and pushed to GitHub to trigger a Netlify Deploy Preview for Mark's visual sign-off.

## Prerequisites
- [ ] Confirm active git branch (create/use a dedicated feature branch off `main`, e.g. `feat/linear-mg2-mg6-feedback`)
- [ ] Confirm Contentful environment access (`.env.local` / CDA + CMA tokens if updating `siteSettings` or `insightArticle.isFeatured` via script or Contentful UI)
- [ ] Review any replies from Mark (`@mgoldsmith`) on Linear `MG-2`–`MG-6` (specifically preferred homepage insight count 6 vs 8 and any specific case studies to feature)

## Tasks
- [x] <!-- id: 0 --> **MG-2 — Scale up top-left header logo proportionally**
  - Update desktop `Wordmark` sizing in `src/components/sections/HeaderNav.tsx` and `src/components/brand/Wordmark.tsx` (e.g., use `lg` unscrolled / `md` scrolled or adjust `heightMap` / `max-w` values while retaining `w-auto object-contain` so MGH initials, divider line, and spacing stay strictly proportional).
  - Verify header vertical padding, nav link alignment, and hero top offset (`pt-28 lg:pt-36` in `HeroSection.tsx`) remain clean across desktop, tablet, and mobile breakpoints.
- [x] <!-- id: 1 --> **MG-3a — Match footer dark logo divider line scale to header logo**
  - Inspect Contentful `siteSettings.mainLogo` vs `siteSettings.mainLogoDark` and local `public/mgh-logo-light.png` vs `public/mgh-logo-dark.png`.
  - Ensure `mgh-logo-dark.png` (and the Contentful `mainLogoDark` asset) is generated from the exact same master artwork and proportions as the top-left header logo so the teal divider line splitting `MGH` from `MG HEADHUNTING` matches 1:1.
  - Verify `<Wordmark variant="light" ... />` in `src/components/sections/ContactFooterSection.tsx` renders cleanly on the dark navy footer.
- [x] <!-- id: 2 --> **MG-3b — Fix footer LinkedIn link and unify canonical LinkedIn URL**
  - Update LinkedIn fallback URLs from `https://www.linkedin.com` to `https://www.linkedin.com/in/markgoldsmith2/` in `src/components/page-builder/ModularPageClient.tsx`, `src/components/page-builder/PageSectionRenderer.tsx`, and `src/lib/contentful/fallbacks.ts`.
  - Align `src/components/seo/JsonLd.tsx` `founder.sameAs` / `PersonSchema.sameAs` (`mark-goldsmith-mgh` -> `https://www.linkedin.com/in/markgoldsmith2/`).
  - Verify/update `siteSettings.linkedinUrl` in Contentful so the live CMS value points directly to Mark's profile.
- [x] <!-- id: 3 --> **MG-3c — Remove Headquarters ("London & Home Counties") line**
  - Remove the Headquarters block from `src/components/sections/ContactFooterSection.tsx` (lines 231–234).
  - Audit `src/components/page-builder/ContactDeskBlock.tsx` (lines 86–100) and `src/lib/contentful/fallbacks.ts` so "London & Home Counties" is not displayed anywhere on the site.
- [x] <!-- id: 4 --> **MG-4 — Curate homepage Insights & Case Studies (keep all on `/insights`)**
  - Update `src/components/sections/InsightsSection.tsx` (and homepage data wiring in `src/components/HomepageClient.tsx`) to filter homepage articles to `isFeatured === true` (falling back gracefully to a capped slice of 6 or 8 if none are flagged) while keeping the full unfiltered catalogue on `/insights`.
  - Ensure the featured set highlights the Alistair Higgins interview, Michelle Wright interview, *Hiring a senior leader in BProds: Your complete guide*, plus 3–5 case studies (6 or 8 total for a balanced 2-column desktop grid).
  - Make the "View All Insights & Case Studies" CTA prominent below the grid as well as in the header (showing total article count where helpful) and verify the `All` / `Case Studies` / `Insights` tabs behave cleanly with the curated set.
- [x] <!-- id: 5 --> **MG-5 — Make FAQ answers 100% SSR/AI-crawlable and add homepage FAQ preview**
  - Refactor `src/components/page-builder/FaqAccordionBlock.tsx` to eliminate conditional `{isOpen && ...}` unmounting; render all FAQ answers in the server-rendered HTML DOM at all times using semantic `<details>`/`<summary>` or CSS grid/collapse transitions (`grid-rows-[0fr]` / `grid-rows-[1fr]`), while retaining `FaqSchema` JSON-LD and compact collapsible UX for visitors.
  - Fetch FAQ items for the homepage (in `src/lib/contentful/api.ts` / `src/app/page.tsx`) and add a compact **"Key Questions" FAQ preview** section (top 4–5 high-intent FAQs using the same SSR-accessible accordion + a "View all FAQs" link to `/faq`) to `src/components/HomepageClient.tsx`.
  - Expose FAQ Q&As in `src/app/llms-full.txt/route.ts` and ensure `/faq` is listed in `src/app/llms.txt/route.ts` and `src/app/sitemap.ts`.
- [x] <!-- id: 6 --> **MG-6 — Shorten hero teal accent line and push down one line**
  - Update `src/components/sections/HeroSection.tsx` (lines 43–50) to remove the full-width `absolute bottom-1 left-0 right-0` underline from `hero.highlightedPhrase` and render a shorter, crisp teal accent bar (e.g., `w-20 sm:w-24 h-[3px] bg-teal-600 mt-4`) cleanly below the `<h1>` headline so it sits one line down without crowding wrapped headline text.
- [ ] <!-- id: 7 --> **Branch, build check, and Netlify Deploy Preview**
  - Run `npm run build` and lint/typecheck locally to ensure zero TypeScript, Next.js, or SSR issues.
  - Commit all changes to the feature branch, push to GitHub, and open a PR (or branch push) to generate a Netlify Deploy Preview URL.
  - Post the Netlify Deploy Preview link back to Mark on Linear (or share with Tim to forward) for final sign-off.

## Verification
- [x] `npm run build` succeeds with zero errors
- [ ] Visual check (desktop & mobile) of top-left logo scale (`MG-2`), footer logo divider line, LinkedIn link destination, and absence of Headquarters line (`MG-3`)
- [ ] Visual check of hero headline + shortened teal accent bar pushed down one line (`MG-6`)
- [ ] Homepage displays curated 6–8 featured insights & case studies while `/insights` displays all published articles (`MG-4`)
- [ ] View-source / SSR HTML check on `/` and `/faq` confirms **all** FAQ answers are present in raw HTML (not conditionally unmounted) alongside valid `FAQPage` JSON-LD and `/llms-full.txt` (`MG-5`)
- [ ] Netlify Deploy Preview builds cleanly and all links/routes work as expected
