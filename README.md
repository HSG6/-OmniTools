<div align="center">

<img src="./public/logo.svg" alt="OmniTools logo" width="88" />

# OmniTools

### Everything you need. One simple place.

[![CI](https://github.com/HSG6/OmniTools/actions/workflows/ci.yml/badge.svg)](https://github.com/HSG6/OmniTools/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-256C58.svg)](LICENSE)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-18251F.svg)](https://vercel.com/new)
[![Node](https://img.shields.io/badge/Node-20%2B-5FA04E.svg)](https://nodejs.org/)

A free, multilingual, privacy-focused collection of **88 practical online tools** built with React and TypeScript.

[English](./README.md) · [العربية](./README.ar.md) · [Repository](https://github.com/HSG6/OmniTools) · [Issues](https://github.com/HSG6/OmniTools/issues)

</div>

---

## Live demo

> **Demo status:** The project is prepared for Vercel, but no public production URL is claimed here. After deployment, add the verified URL to this section and to `VITE_SITE_URL`.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/HSG6/OmniTools)

## Screenshots

> Screenshots are generated from the current local production build and stored in `docs/screenshots/`.

| Home | Tool workspace |
| --- | --- |
| ![OmniTools home page](./docs/screenshots/homepage.png) | ![OmniTools tool page](./docs/screenshots/tool-page.png) |

## Overview

OmniTools is an open-source web platform for compressing, converting, editing, validating and calculating with files, media, text and code. It is designed for beginners and professionals alike: every workflow has a clear input, useful defaults, real validation, meaningful errors and a downloadable result.

The project is not a static landing page. All 88 tools are connected to working processing logic, and the interface is available in complete English and Arabic versions.

## Highlights

- **88 working tools** across seven categories.
- **English and Arabic**, including correct RTL layout, translated validation and localized routes.
- **Privacy-first:** image, PDF, text, developer and everyday operations run locally in the browser.
- **Media processing in the browser:** FFmpeg.wasm is lazy-loaded only when a media tool needs it.
- **Real outputs:** results appear only after the operation completes and can be downloaded.
- **Fast discovery:** instant search, bilingual keywords, `Ctrl+K` / `Cmd+K` command palette, favorites and recently used tools.
- **Technical SEO:** unique metadata, canonical URLs, Open Graph and Twitter cards, JSON-LD, breadcrumbs, sitemap and robots rules.
- **Accessible by default:** semantic HTML, keyboard navigation, visible focus, reduced-motion support and touch-friendly controls.
- **Contributor-friendly:** a typed registry, shared UI components, processing services and translation-driven UI.

## Tool categories

### Image tools — 18

- Image Compressor
- Image Resizer
- Image Cropper
- Image Converter
- PNG to JPG
- JPG to PNG
- WebP Converter
- Image to WebP
- Image to Base64
- Base64 to Image
- Image Metadata Viewer
- EXIF Metadata Remover
- Image Rotator
- Image Flipper
- Image Watermark
- Image Blur
- Color Picker
- Grayscale Image Converter

### PDF tools — 17

- Merge PDF
- Split PDF
- Compress PDF
- Rotate PDF
- Delete PDF Pages
- Extract PDF Pages
- PDF to Images
- Images to PDF
- PDF to Text
- PDF Page Counter
- PDF Metadata Viewer
- Add Page Numbers
- Add Watermark to PDF
- Protect PDF
- Unlock PDF
- Reorder PDF Pages
- Extract Images from PDF

### Video tools — 10

- Video Compressor
- Video Converter
- Video to MP3
- Video Trimmer
- Video Resizer
- Video Thumbnail Generator
- GIF to MP4
- MP4 to GIF
- Video Metadata Viewer
- Audio Extractor

### Audio tools — 7

- Audio Converter
- Audio Compressor
- Audio Trimmer
- Audio Merger
- Audio Metadata Viewer
- WAV to MP3
- MP3 to WAV

### Text tools — 14

- Word Counter
- Character Counter
- Case Converter
- Text Reverser
- Remove Duplicate Lines
- Text Diff Checker
- Lorem Ipsum Generator
- Markdown Previewer
- JSON Formatter
- JSON Validator
- XML Formatter
- URL Encoder & Decoder
- Base64 Encoder & Decoder
- Text to Slug Converter

### Developer tools — 13

- UUID Generator
- Password Generator
- Hash Generator
- JWT Decoder
- Regex Tester
- CSS Minifier
- JavaScript Minifier
- HTML Formatter
- SQL Formatter
- Timestamp Converter
- Cron Expression Helper
- QR Code Generator
- QR Code Reader

### Everyday tools — 9

- Percentage Calculator
- Age Calculator
- Date Difference Calculator
- Unit Converter
- Currency Converter
- BMI Calculator
- Time Zone Converter
- Random Number Generator
- Barcode Generator

## Technology stack

| Layer | Technology |
| --- | --- |
| UI | React 18, TypeScript, Vite, Tailwind CSS, Lucide React, Framer Motion |
| Routing | React Router |
| Internationalization | i18next, react-i18next |
| Images | Canvas API, OffscreenCanvas, Web Workers, exifr |
| PDFs | `@cantoo/pdf-lib`, PDF.js, JSZip |
| Media | FFmpeg.wasm, browser media APIs |
| QR and barcodes | qrcode, jsQR, JsBarcode |
| Validation | Zod |
| Testing | Vitest, React Testing Library, Playwright |
| Quality | ESLint, Prettier, TypeScript strict mode |
| Deployment | Vercel, optional Docker/Nginx image |

## Privacy architecture

OmniTools labels each tool according to how it actually works:

- **Processed locally in your browser:** file bytes stay on the device.
- **Uses an external data provider:** only the request needed for the operation is sent to the named provider.
- **Processed securely on the server:** reserved for tools that genuinely require a backend.

The currency converter sends an amount and currency pair to the documented [Frankfurter API](https://www.frankfurter.app/docs/); it does not upload a file. Media tools download the FFmpeg core from jsDelivr on first use, but process the selected file locally.

No account is required. Favorites, recently used tools, language and theme are stored only in browser `localStorage`.

## Getting started

### Requirements

- Node.js 20 or later (see `.nvmrc`)
- npm 10 or later

### Installation

```bash
git clone https://github.com/HSG6/OmniTools.git
cd OmniTools
npm install
```

### Local development

```bash
npm run dev
```

Open `http://localhost:5173`. The development server supports hot module replacement.

### Production build

```bash
npm run build
npm run preview
```

The build runs sitemap generation and TypeScript validation before Vite bundles the application.

### Quality checks

```bash
npm run typecheck    # TypeScript strict checks
npm run lint         # ESLint, zero warnings allowed
npm test             # Vitest unit and component tests
npm run test:e2e     # Playwright browser journeys
npm run check        # Complete local quality gate
```

## Environment variables

Copy `.env.example` to `.env.local` and set only the values you need.

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_SITE_URL` | Production | Canonical URLs, Open Graph image and sitemap base URL |
| `CONTACT_WEBHOOK_URL` | No | HTTPS webhook used by the optional serverless contact form |

The contact API validates input with Zod, rejects honeypot submissions, applies a lightweight rate limit and never logs message contents. If the webhook is not configured, it returns a clear `503` and the UI directs users to GitHub.

## Deployment

### Vercel

1. Import the repository in Vercel.
2. Use the **Vite** framework preset.
3. Add `VITE_SITE_URL` after assigning the production domain.
4. Optionally add `CONTACT_WEBHOOK_URL` for direct contact-form delivery.
5. Deploy.

`vercel.json` configures the SPA fallback, immutable asset caching, security headers, CSP and serverless function limits.

### Docker / self-hosting

```bash
docker build -t omnitools .
docker run --rm -p 8080:80 omnitools
```

Open `http://localhost:8080`. The image contains the static production build and an Nginx SPA configuration. Set `VITE_SITE_URL` at build time for correct production metadata.

```bash
docker build --build-arg VITE_SITE_URL=https://your-domain.example -t omnitools .
```

> The current `Dockerfile` passes the public variable as a normal build argument. If your build platform requires it, expose the variable with `--build-arg VITE_SITE_URL=...` as shown.

## Project structure

```text
src/
├── api/                    # Vercel-compatible API functions (root /api)
├── components/             # Shared UI, layout and tool components
├── contexts/               # Theme and toast providers
├── features/               # Category-specific tool interfaces
├── hooks/                  # Favorites, history and persistent state
├── i18n/                   # English and Arabic resources
├── lib/                    # File validation and shared utilities
├── pages/                  # Home, discovery, content and 404 pages
├── services/               # Real processing logic for each tool family
├── styles/                 # Tailwind layers and global design tokens
├── tools/registry/         # Typed tool catalog and categories
├── types/                  # Shared domain types
└── workers/                # Image worker for off-main-thread processing
```

## Adding a new tool

1. Add the tool metadata to `src/tools/registry/catalog.ts`.
2. Implement or extend the relevant category renderer in `src/features/`.
3. Add English and Arabic names, descriptions and any new form labels.
4. Add focused processing tests under `src/test/`.
5. Run `npm run check` and test the localized routes manually.

A reusable contribution template is available at `.github/TOOL_TEMPLATE.md`.

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) and [SECURITY.md](SECURITY.md) before opening a pull request.

- Keep changes focused and easy to review.
- Preserve privacy and browser-first behavior.
- Add or update English and Arabic translations together.
- Add meaningful tests for processing logic.
- Never include real sensitive user files in issues or fixtures.

## Roadmap

See [ROADMAP.md](ROADMAP.md) for planned categories and platform improvements. Priorities are driven by real user needs rather than tool-count inflation.

## Documentation

- [Contributing guide](CONTRIBUTING.md)
- [Security policy](SECURITY.md)
- [Privacy policy](PRIVACY.md)
- [Terms](TERMS.md)
- [Changelog](CHANGELOG.md)
- [Roadmap](ROADMAP.md)
- [Support](SUPPORT.md)

## License

OmniTools is open-source software licensed under the [MIT License](LICENSE). Copyright © 2026 HSG6.

## Acknowledgments

- The browser platform and open web.
- The maintainers of React, Vite, Tailwind CSS, PDF.js, `@cantoo/pdf-lib`, FFmpeg.wasm, i18next and Lucide.
- Every contributor who reports an issue, reviews a change, improves a translation or adds a tool.

[Report an issue](https://github.com/HSG6/OmniTools/issues/new/choose) · [Start a discussion](https://github.com/HSG6/OmniTools/discussions)
