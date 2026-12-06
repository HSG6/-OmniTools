# Privacy Policy

_Last updated: 2026-12-06_

OmniTools is designed to keep user files on the user's device whenever technically possible. This policy explains the behavior of the application and its optional serverless functions.

## Data processed by tools

Image, PDF, text, developer and most everyday tools process files in the browser. Uploaded bytes are not sent to an OmniTools application server. Results are created in memory and released when the page is closed or refreshed.

The currency converter sends the entered amount and currency pair to the Frankfurter API to obtain an exchange rate. It does not upload a file.

Media tools use FFmpeg.wasm. The FFmpeg core is downloaded from jsDelivr on first use. The selected media file is processed locally and is not sent to jsDelivr or OmniTools.

## Optional contact API

The contact page includes an optional form. Its serverless endpoint validates input with Zod, rejects a honeypot field, applies a short in-memory rate limit and forwards the message only to the HTTPS webhook configured by the operator. It does not write uploads or message bodies to logs. Without `CONTACT_WEBHOOK_URL`, the endpoint returns `503` and no message is delivered.

## Browser storage

The application stores these preferences in `localStorage`:

- selected interface language;
- light or dark theme;
- favorite tools;
- recently used tool IDs.

This data remains in the browser and can be removed by clearing site data.

## Server logs and retention

The static frontend does not require application servers. Vercel may process standard request metadata for delivery and security. The repository does not implement analytics, advertising, fingerprinting or user tracking.

## Third parties

- **Frankfurter API:** exchange-rate lookup for the currency converter.
- **jsDelivr:** delivery of the FFmpeg core for browser media processing.
- **GitHub:** source hosting, issue tracking and optional contact links.

Each third party receives only the request needed to provide its function.

## Security

File inputs are validated by MIME type, signature and configured size. Filenames are sanitized before use. PDF and media parsing runs in the browser. The contact API validates and rate-limits input and the deployment includes a restrictive Content Security Policy and standard security headers.

## Children

OmniTools is a general-purpose utility platform and is not directed to children under 13. It does not knowingly collect personal information from children.

## Changes and contact

Material privacy changes should be documented in `CHANGELOG.md`. Questions can be raised through GitHub Discussions or Issues without attaching sensitive information.
