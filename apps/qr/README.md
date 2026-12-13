# QRForge Frontend

A free, ad-supported QR code generator. It's a **fully static** Next.js site: QR codes are generated entirely in the visitor's browser, and there's no backend, database, account system, or paid service behind it. It costs nothing to host.

> "QRForge" is a placeholder name. To rename the product, edit `src/config/site.ts` (plus `src/app/favicon.ico`).

## What it does

- 9 QR types: Website URL, plain text, Wi-Fi, contact (vCard), email, phone, SMS, WhatsApp, location
- Styling: one-click templates; 12 body shapes, 9 eye frames and 9 eye balls; single color or linear/radial gradient; custom eye colors; transparent background; "Scan me" frames with custom text; margin and error correction
- Logo: upload your own (validated, never leaves the device) or pick a built-in icon. Error correction is raised automatically while a logo is present
- Scan-safety: live contrast check that warns about low-contrast or inverted color choices
- Export: PNG from 256 to 4096 px, vector SVG, or copy to clipboard. Every export is re-rendered at the chosen size, so it isn't an upscaled preview.
- Light and dark theme (follows the system setting, with a toggle in the header)
- Content: per-type guides (`/qr/[type]`), FAQ, privacy policy, and terms
- Google AdSense placements (see below)

Codes never expire, because the content is encoded directly into the pattern. Nothing routes through a server.

## Requirements

- Node.js >= 20.9
- npm

## Develop

```bash
npm install
cp .env.example .env.local   # optional: every value has a default or is optional
npm run dev                  # http://localhost:3000
```

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Static export into `out/` |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` (run `build` or `dev` once first so Next generates its route types) |
| `npm test` | Vitest unit tests (payload builders, logo safety/validation, contrast, type selector) |
| `npm run test:e2e` | Playwright on desktop and Pixel 7. Starts its own dev server on :3100, or set `E2E_BASE_URL=http://localhost:3000` to test a server you already have running |

## Deploying for free

`next.config.ts` sets `output: "export"`, so `npm run build` writes plain HTML/CSS/JS to `out/`. Any static host can serve it.

**Recommended: Cloudflare Pages** (free, unlimited bandwidth, commercial use allowed):

1. Push the repo to GitHub, then go to Cloudflare dashboard -> Workers & Pages -> Create -> Pages -> connect the repo.
2. Root directory `frontend`, build command `npm run build`, output directory `out`.
3. Add the environment variables from `.env.example` (at least `NEXT_PUBLIC_APP_URL`).

Netlify and GitHub Pages also work. Avoid Vercel's free *Hobby* plan for this site: Hobby is limited to non-commercial use, and running ads counts as commercial.

Because the site is static, any env var change needs a rebuild/redeploy to take effect.

## Google AdSense

Ad code lives in three places:

- `src/config/ads.ts`: the placements and their slot ids (read from env)
- `src/components/ads/ad-slot.tsx`: renders one responsive unit, reserves its height up front to avoid layout shift, and re-initialises on client-side navigation
- `src/app/layout.tsx`: loads `adsbygoogle.js` and adds the `google-adsense-account` verification meta tag, only when a client id is set

`src/app/ads.txt/route.ts` emits `/ads.txt` from `NEXT_PUBLIC_ADSENSE_CLIENT_ID` at build time.

| Placement | Where |
|---|---|
| `home-top` | Homepage, directly below the generator |
| `home-middle` | Homepage, between "use cases" and the FAQ |
| `create` | `/create`, below the generator |
| `content` | Guide pages (sidebar rectangle), guide index, FAQ |

Ads are deliberately kept away from the download buttons. AdSense policy forbids layouts that invite accidental clicks, so keep that spacing if you move things.

Until the env vars are set, each slot shows a dashed placeholder in `npm run dev` and renders **nothing** in production, so the live site never shows empty boxes while you wait for approval.

### Getting approved

1. Deploy the site on your own domain, with `NEXT_PUBLIC_APP_URL` set to it.
2. Replace `contactEmail` in `src/config/site.ts` with a real inbox. The privacy and terms pages show it.
3. Sign up at adsense.google.com and add the site. Set `NEXT_PUBLIC_ADSENSE_CLIENT_ID` and redeploy, which publishes the verification meta tag and `/ads.txt`.
4. After approval, create one display ad unit per placement, put their slot ids in the `NEXT_PUBLIC_ADSENSE_SLOT_*` vars, and redeploy.
5. **Consent (EEA/UK/Switzerland):** Google requires a certified consent banner for these visitors. Turn on AdSense -> Privacy & messaging -> European regulations message. It's free and needs no code change. The privacy page already discloses advertising cookies and links to Google's opt-out pages.

## Layout

```text
src/
  app/
    (marketing)/          every page: home, create, qr guides, faq, privacy, terms
    ads.txt/route.ts      static ads.txt
    layout.tsx            fonts, theme, AdSense script
    not-found.tsx         404
    globals.css           "Ink & Mint" design tokens (light + dark)
  config/
    site.ts               brand name, URL, nav
    ads.ts                AdSense placements
  components/
    ads/                  AdSlot
    layout/               header, footer, mobile nav, logo, theme toggle
    marketing/            page header, FAQ list/browser, legal page shell
    qr/                   the generator: creator, type selector, content form, design panel, preview
    ui/                   shadcn/Base UI primitives
  content/                guide and FAQ copy as typed data
  lib/qr/                 payload builders, scene + shapes + renderer, frames, presets, logo safety, contrast
  hooks/use-qr-code.ts    keeps the preview in sync and runs downloads
```

## Design

Modeled on the conventions of the established QR generators (Hovercode, QRFY, Uniqode), so the site feels familiar and trustworthy to people who have used one before:

- White page, slate text, one blue (`#2563eb`) for actions, light slate panels, 8px corners. Tokens live in `src/app/globals.css`. The system font stack is used, so no web fonts are loaded.
- Dark theme follows the system setting, with a toggle in the header. It uses GitHub's Primer dark palette (page `#0d1117`, panels `#151b23`, borders `#3d444d`, buttons `#1f6feb`, links `#4493f8`). Use theme tokens (`text-foreground`, `text-body`, `text-soft`, `text-muted-foreground`, `text-link`, `bg-card`, `bg-subtle`, `border-border`) rather than fixed colors like `text-slate-700`. The only fixed-white surface is `bg-plate`, used behind QR codes so they scan in either theme.
- Centered headline with the generator directly below it, in one framed card. The card has content and design on the left, and a gray panel on the right with the preview, a "Static QR code" summary and the download buttons.
- A trust line under the card (no sign-up, no watermark, codes don't expire), then bordered section cards, the type grid, the FAQ and a link-heavy footer.

## Rendering, styles, templates and frames

The code is drawn by our own renderer, so every style is our own design and the preview, PNG and SVG always match:

- `src/lib/qr/scene.ts` encodes the payload with `qrcode-generator` (as UTF-8), then builds a "scene": filled paths for the body, eye frames and eye balls, the fills (solid, linear or radial gradient), and the logo.
- `src/lib/qr/shapes.ts` holds the geometry: 12 body shapes, 9 eye-frame shapes and 9 eye-ball shapes. The same functions draw the style-picker icons, so the icons show exactly what you'll get.
- `src/lib/qr/render.ts` draws a scene to canvas (preview and PNG, via `Path2D`) or serializes it to SVG, with logos embedded as data URLs.
- `src/lib/qr/frames.ts` adds the optional "Scan me" frame (label below, label above, outline or tag), with one geometry drawn by both the canvas and SVG renderers.

**Scannability and design rules (don't remove):** only the three corner eyes get special styling. Everything else, including the small alignment pattern near the bottom right, uses the body shape so the code reads as one design (an earlier version drew a fourth "mini eye" there, which looked wrong). The quiet zone is measured in modules (default 3). Every style was checked with two decoders (jsQR and ZXing), at short and long payloads, both from the preview and from full-size downloads. Diamond and vertical-bar eye balls were dropped because they broke the finder-pattern check scanners rely on. Check any new shape the same way before adding it.

- Download sizes (256 to 4096 px) refer to the whole image width, frame included.
- Templates (`QR_TEMPLATES` in `src/lib/qr/customization.ts`) are one-click presets of colors, shapes and frame. The logo is never changed by a template.
- Built-in logo icons are generic Lucide icons turned into round, colored images in the browser. Brand logos (Facebook, WhatsApp and so on) are deliberately not included: they're other companies' trademarks.
