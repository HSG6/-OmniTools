# Contributing to OmniTools

Thank you for helping improve OmniTools. Contributions of code, translations, documentation, accessibility reviews and tool ideas are welcome.

## Before you begin

1. Search [existing issues and pull requests](https://github.com/HSG6/OmniTools/issues).
2. Open an issue for substantial behavior changes so the approach can be discussed.
3. Read the [Code of Conduct](CODE_OF_CONDUCT.md) and [Security Policy](SECURITY.md).

## Development setup

Requirements: Node.js 20+ and npm.

```bash
git clone https://github.com/HSG6/OmniTools.git
cd OmniTools
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

## Quality gate

Run these before requesting review:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

`npm run check` runs the complete sequence. Browser journeys can be verified with `npm run test:e2e` after installing Playwright browsers.

## Code standards

- Use TypeScript strict mode; do not weaken compiler checks.
- Use semantic, accessible HTML and keyboard-operable controls.
- Put visible interface text in `src/i18n/locales/en.json` and `src/i18n/locales/ar.json`.
- Use the shared `Button`, `Field`, `FileUploader`, `ProgressIndicator`, `ResultPanel` and error components.
- Validate file type, signature, size and count before processing.
- Never log file contents or sensitive metadata.
- Use safe filenames and release object URLs when they are no longer needed.
- Prefer browser-native and Web Worker processing for large files.
- Add a dependency only when it provides clear value and has an acceptable license and maintenance status.
- Keep pull requests focused; unrelated formatting changes should be separate.

## Adding a tool

Use [.github/TOOL_TEMPLATE.md](.github/TOOL_TEMPLATE.md) as a checklist.

### 1. Register the tool

Add an entry to `src/tools/registry/catalog.ts` with:

- a stable, unique kebab-case ID;
- category, icon name and search keywords;
- accepted MIME types and multiple-file behavior;
- an accurate privacy label.

### 2. Implement processing

Use the category renderer under `src/features/`. Put reusable processing logic in `src/services/`. The implementation must:

- perform the advertised operation;
- validate inputs before work begins;
- show real progress based on completed stages;
- support cancellation where feasible;
- only set a success state after the output is ready;
- return a downloadable file or a clearly displayed text result;
- handle errors without claiming false success.

### 3. Add translations

Add the tool name and description to both locale files. Translate every new label, error and help message. Arabic changes must be reviewed in RTL mode.

### 4. Add tests

Add focused unit/component tests for the processing rule and user journey. Every bug fix should include a regression test where practical.

### 5. Verify SEO and privacy

Ensure the registry description is useful and unique, the processing badge is accurate, and the route has a unique title and description through `ToolLayout`.

## Pull request process

1. Create a focused branch from `main`.
2. Make the change and add tests.
3. Run `npm run check`.
4. Update documentation and the changelog when user-facing behavior changes.
5. Open a pull request using the repository template.
6. Respond constructively to review and resolve CI feedback.

## Reporting security issues

Do not open a public issue for a vulnerability. Follow [SECURITY.md](SECURITY.md).

## License

By contributing, you agree that your contribution is licensed under the repository's [MIT License](LICENSE).
