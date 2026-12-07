# Salty Waves Weligama — Website

Static **Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS v4** website built for **Salty Waves Weligama** (Weligama Bay, Sri Lanka). Configured with `output: "export"`, `trailingSlash: true`, and `images: { unoptimized: true }` for zero-backend deployment on ordinary Apache / cPanel shared hosting (e.g. LankaHost SMBIZ).

## Key features

- **Interactive 3D Hero & Board Viewer** — Real-time Three.js / React Three Fiber golden-hour ocean shader with floating surfboards that bob on the analytic wave surface (`src/components/three/OceanScene.tsx`), plus drag-to-spin 360° 3D board previews on every board detail page (`BoardViewer3D.tsx`). Graceful WebP poster fallback when WebGL is unavailable, `prefers-reduced-motion` support, automatic offscreen/hidden-tab pause, and a visible Pause/Play motion button.
- **Filterable Board Catalogue & Static Detail Pages** — `/surfboard-rental-weligama/` filters by stocked board type, skill level, and length, sorts by price or length, toggles hourly/daily/weekly rates, and includes a **Help me choose** option. Individual detail routes (`/surfboard-rental-weligama/[slug]/`) are generated at build time via `generateStaticParams()`.
- **Single Source of Truth for Data & Pricing** — `src/data/{boards,lessons,pricing,business,faqs,reviews,gallery,blog}.ts` and `src/lib/pricing.ts` power the catalogue, pricing sheet, and booking estimator with no silent cross-period combinations or unapproved discounts.
- **4-Step Rental & Surf Session Enquiry Wizard** (`/booking/`) — Built with React Hook Form + Zod v4 validation in **Asia/Colombo (UTC+05:30)** time. Generates one client-side reference (`SW-YYMMDD-XXXX`) shared across **EmailJS** (fixed owner template), **WhatsApp Click to Chat** (`wa.me` with URL-encoded message), and **Copy summary** fallback. Clearly marks all enquiries as *awaiting manual confirmation* (no online payment, no fake instant confirmation).
- **Beach Surf Sessions** (`/surf-lessons/`) — Included per client request for tourist beach learning sessions, clearly badged as pending owner confirmation to respect the SRS rental-first assumption.
- **Content, SEO & Legal Pages** — `/pricing/`, `/about/`, `/gallery/` (accessible native `<dialog>` lightbox), `/surfing-weligama/` local guide, `/blog/` + 4 statically generated `/blog/[slug]/` articles, `/faq/` (with `FAQPage` JSON-LD), `/contact/` (Google Maps embed), `/privacy-policy/`, `/rental-terms/`, custom `404.html`, `sitemap.xml`, `robots.txt`, canonical URLs, Open Graph tags, and `LocalBusiness` / `BreadcrumbList` / `Article` / `Product` JSON-LD (no fabricated review rating schema).

## Local development & scripts

```bash
npm install
cp .env.example .env.local   # fill in EmailJS / GA4 public IDs
npm run dev                  # local dev server (http://localhost:3000)
npm test                     # Vitest unit tests (pricing, Asia/Colombo dates, enquiry formatter)
npm run lint                 # ESLint check
npm run images               # convert assets-src/**/*.(jpg|png) -> optimised WebP in public/images/
npm run build                # static export -> ./out
```

## Deploying to Apache / cPanel (e.g. LankaHost)

1. Confirm all placeholder data (see checklist below) has been replaced with owner-approved details.
2. Add client-owned public identifiers in `.env.local` (see `.env.example` and `docs/emailjs-template.md`).
3. Run `npm ci && npm test && npm run build`.
4. Inspect the generated `out/` folder (includes `.htaccess`, `sitemap.xml`, `robots.txt`, `404.html`, and directory `index.html` files for every trailing-slash route).
5. Upload the **contents** of `out/` into `public_html/` via cPanel File Manager or FTP. **Do not** upload `node_modules/` or attempt to run `npm start` on shared hosting.
6. Verify SSL/HTTPS is active, then uncomment the HTTPS redirect lines inside `public_html/.htaccess`.
7. Test every direct nested URL (e.g. `/surfboard-rental-weligama/softboard-8ft/`), custom 404 page, real EmailJS submission (and failure state), and WhatsApp prefilled message on desktop and mobile.
8. Verify the domain in Google Search Console and submit `/sitemap.xml`.

## Pre-launch owner approval checklist (SRS Section 09)

Once every item below is approved and updated, set `SHOW_PLACEHOLDER_NOTICES = false` in `src/data/business.ts`.

- [ ] **Official business details** (`src/data/business.ts`): final brand name, domain URL, exact Weligama Beach address, Google Maps pin & embed URL, opening hours, phone/WhatsApp number (`9477...`), email address, and social links (Instagram, Facebook, Tripadvisor, Google Business Profile).
- [ ] **Board inventory & approved rates** (`src/data/boards.ts`, `src/data/pricing.ts`): stocked board types, IDs, sizes, volumes, brands, included equipment (leash/wax), and owner-approved hourly/daily/weekly LKR rates (`placeholder: false`).
- [ ] **Beach surf sessions scope** (`src/data/lessons.ts`, `src/app/surf-lessons/`): confirm whether sessions are offered directly, referred to independent local instructors, or should be removed (SRS Section 02 assumption notes Salty Waves is not a surf school unless confirmed).
- [ ] **Genuine photography** (`assets-src/` → `npm run images`, `src/data/gallery.ts`, `src/data/boards.ts`): replace the 3 AI-generated illustrative preview images and "photo coming soon" gallery slots with 20–40 real client photographs (front/back/side board photos, beach rack, team portraits) with usage permission.
- [ ] **Authentic testimonials** (`src/data/reviews.ts`): replace sample reviews with genuine, owner-approved testimonials (set `approved: true`) or hide the section until available.
- [ ] **Policies & legal text** (`src/app/rental-terms/page.tsx`, `src/app/privacy-policy/page.tsx`, `src/data/faqs.ts`): approve collection/return rules, rental-day cutoff, late return rounding, accepted payment methods, deposit/ID policy, damage/loss terms, and cancellation policy; insert approval date.
- [ ] **Client-owned accounts** (`.env.local`): create EmailJS account with fixed recipient template, domain allow-list, and CAPTCHA/rate limit (`docs/emailjs-template.md`); optionally connect GA4 measurement ID.
- [ ] **Hosting & domain**: confirm LankaHost plan storage, bandwidth, renewal pricing, mailboxes, DNS, and SSL certificate.
