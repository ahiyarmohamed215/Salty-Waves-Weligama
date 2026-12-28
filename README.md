# Salty Waves Weligama — Website

Static **Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS v4** website built for **Salty Waves Weligama** (Beach Road, Weligama Bay, Sri Lanka).

Configured with `output: "export"`, `trailingSlash: true`, and `images: { unoptimized: true }` for zero-backend static hosting on **Vercel** (`vercel.json`) or **Apache / cPanel shared hosting** (`public/.htaccess`).

## Key features

- **Editorial Beach Hero & Responsive Experience** — Full-viewport Weligama Beach hero (`src/components/home/HomeHero.tsx`) with dedicated mobile/desktop WebP photography, live Weligama surf pulse indicator, smooth scrolling (Lenis), and subtle scroll-reveal motion.
- **Single Source of Truth for Data & Pricing** — `src/data/{business,pricing,lessons,team,gallery,faqs,blog}.ts` and `src/lib/pricing.ts` drive every page and calculator consistently:
  - **Flat-rate surfboard rentals:** LKR 1,000/hour or LKR 5,000/day per board (matched to the surfer on arrival; leash included, wax on hardboards).
  - **Surf lessons & multi-day packages:** 1-hour Beginner, Group, Intermediate (LKR 7,000), Private 1-to-1 (LKR 8,000), and 3-day (LKR 19,000), 5-day (LKR 30,000), and 7-day (LKR 43,000) surf packages (one 1-hour lesson/day) with daily 1-hour free sun bed use and a fresh cool king coconut or water. Compulsory 15-minute early arrival before lesson time to prepare.
- **Interactive Booking Enquiry Flow (`/booking/`)** — Built with React Hook Form + Zod v4 validation in **Asia/Colombo (UTC+05:30)** time (`src/components/booking/BookingWizard.tsx`). Generates a unique enquiry reference (`SW-YYMMDD-XXXX`) shared across:
  - **WhatsApp Click to Chat** (`wa.me` with structured order-confirmation receipt formatting),
  - **EmailJS** (browser-safe fixed-recipient email delivery), and
  - **Copy summary** fallback.
  - Clearly communicates manual confirmation and cash-on-the-beach payment (LKR, USD, EUR, INR & major currencies accepted; no online payments).
- **Live Reviews & Visual Gallery** — Live Google Maps & Tripadvisor reviews via Elfsight (`src/components/reviews/ElfsightReviews.tsx`) and a filterable photo gallery (`/gallery/`) with an accessible native `<dialog>` lightbox.
- **SEO, Local Content & Legal Pages** — `/pricing/`, `/surf-lessons/`, `/surfing-weligama/`, `/blog/` + 4 statically generated `/blog/[slug]/` guides, `/about/` (crew profiles), `/faq/` (with `FAQPage` JSON-LD), `/contact/` (Google Maps embed), `/privacy-policy/`, `/rental-terms/` (official Customer Agreement & damage fee schedule), custom `404.html`, `sitemap.xml`, `robots.txt`, canonical URLs, Open Graph tags, and `SportingGoodsStore` / `BreadcrumbList` / `Article` JSON-LD.

## Project structure

```text
salty-waves/
├── assets-src/             # Original source photography (input for `npm run images`)
├── docs/                   # Setup documentation (EmailJS template variables & security)
├── public/                 # Static assets, optimised WebP images, logos, .htaccess
├── scripts/                # Image optimisation pipeline (sharp -> WebP)
├── src/
│   ├── app/                # Next.js App Router pages, sitemap.ts, robots.ts
│   ├── components/         # UI primitives, layout, home, booking, gallery, reviews, SEO
│   ├── data/               # Owner-confirmed business info, pricing, lessons, crew, FAQs, blog
│   ├── lib/                # Pricing, Asia/Colombo datetime, EmailJS, WhatsApp, receipts & tests
│   └── types/              # Shared TypeScript definitions
├── .env.example            # Public environment variable template
├── next.config.ts          # Static export configuration (`output: "export"`)
└── vercel.json             # Vercel static deployment & security/cache headers
```

## Local development & scripts

```bash
npm install
cp .env.example .env.local   # fill in EmailJS (and optional GA4) public IDs
npm run dev                  # local dev server (http://localhost:3000)
npm test                     # Vitest unit tests (pricing, Asia/Colombo dates, enquiry & receipt)
npm run lint                 # ESLint check
npm run images               # convert assets-src/**/*.(jpg|png) -> optimised WebP in public/images/
npm run build                # production static export -> ./out
```

## Environment variables

Copy `.env.example` to `.env.local` (or configure these in Vercel Project Settings). Only browser-safe public identifiers are used — never store private keys or SMTP credentials in this repo.

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_EMAILJS_SERVICE_ID` | Yes (for email enquiries) | EmailJS Service ID |
| `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID` | Yes (for email enquiries) | EmailJS fixed-recipient Template ID (see `docs/emailjs-template.md`) |
| `NEXT_PUBLIC_EMAILJS_PUBLIC_KEY` | Yes (for email enquiries) | EmailJS Public Key |
| `NEXT_PUBLIC_GA_ID` | Optional | Google Analytics 4 Measurement ID (`G-XXXXXXXXXX`); omitted disables GA4 |

## Deployment

### Option A: Vercel (recommended)
1. Connect the repository to Vercel (`vercel.json` automatically sets `buildCommand: "npm run build"`, `outputDirectory: "out"`, `trailingSlash: true`, and security/cache headers).
2. Add the `NEXT_PUBLIC_EMAILJS_*` (and optional `NEXT_PUBLIC_GA_ID`) variables in **Vercel → Project Settings → Environment Variables**.
3. Attach the custom domain (`www.saltywavesweligama.com`) and verify HTTPS.

### Option B: Apache / cPanel shared hosting
1. Ensure `.env.local` contains the production `NEXT_PUBLIC_*` values.
2. Run `npm ci && npm test && npm run build`.
3. Upload the **contents** of `out/` into `public_html/` via cPanel File Manager or FTP (do **not** upload `node_modules/`).
4. Once SSL/HTTPS is active, uncomment the HTTPS redirect lines inside `public_html/.htaccess`.

## Updating content after handover

- **Contact details, hours, social links, map pin:** `src/data/business.ts`
- **Rental rates & conditions:** `src/data/pricing.ts`
- **Surf lessons & multi-day packages:** `src/data/lessons.ts`
- **Crew profiles & portraits:** `src/data/team.ts` (images in `public/images/team/`)
- **Gallery photos:** add originals to `assets-src/gallery/`, run `npm run images`, and register in `src/data/gallery.ts`
- **FAQs & blog posts:** `src/data/faqs.ts` and `src/data/blog.ts`
- **Reviews widget:** managed directly in Elfsight (App ID in `src/components/reviews/ElfsightReviews.tsx`)
- **Email template & spam rules:** managed in the EmailJS dashboard (variable reference in `docs/emailjs-template.md`)
