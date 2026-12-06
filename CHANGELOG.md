# Changelog

All notable changes to OmniTools are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses semantic versioning.

## [1.0.0] — 2026-12-06

### Added

- 88 functional tools across image, PDF, video, audio, text, developer and everyday categories.
- Complete English and Arabic interfaces with RTL layout and persisted language preference.
- Responsive application shell, light/dark themes, mobile navigation and accessible focus states.
- Instant bilingual search, `Ctrl+K` / `Cmd+K` command palette, favorites and recently used tools.
- Browser-side image processing worker with Canvas fallback.
- PDF merge, split, page editing, conversion, rendering, text extraction, metadata, encryption and decryption.
- Lazy-loaded FFmpeg.wasm media processing with progress and cancellation.
- QR generation and reading, Code 128 barcode generation, JWT decoding and cryptographic generators.
- Localized routes, canonical metadata, Open Graph/Twitter cards, JSON-LD, breadcrumbs, sitemap and robots rules.
- Vercel configuration, optional contact/health serverless functions, security headers and a Docker/Nginx image.
- Vitest, React Testing Library and Playwright test infrastructure.

### Security

- Added MIME and file-signature checks, upload limits, safe filenames and strict input validation.
- Added CSP and standard browser security headers.
- Added Zod validation, honeypot and rate limiting to the optional contact API.

[1.0.0]: https://github.com/HSG6/OmniTools/releases/tag/v1.0.0
