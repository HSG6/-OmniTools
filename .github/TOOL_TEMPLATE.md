# Tool contribution checklist

## Tool

- **ID:** `kebab-case-id`
- **Category:** image / pdf / video / audio / text / developer / everyday
- **Supported input:**
- **Output:**
- **Privacy:** local / server / external

## Implementation

- [ ] Registry entry added to `src/tools/registry/catalog.ts`.
- [ ] Input MIME type, file signature and size validated.
- [ ] Real processing logic implemented in `src/features/` or `src/services/`.
- [ ] Result appears only after processing succeeds.
- [ ] Download uses an intelligent, sanitized filename.
- [ ] Errors are translated and understandable.
- [ ] Progress reflects real stages; no fabricated percentages.
- [ ] Cancellation is supported where practical.
- [ ] Temporary object URLs and buffers are released.
- [ ] Heavy work uses a Web Worker where appropriate.

## Translations

- [ ] English tool name and description added.
- [ ] Arabic tool name and description added.
- [ ] All labels and validation messages added to both locale files.
- [ ] RTL layout checked at 360 px and desktop widths.

## Tests

- [ ] Processing logic test added.
- [ ] Invalid-input test added.
- [ ] Download/result test added where applicable.
- [ ] `npm run check` passes.
- [ ] Manual test completed in English and Arabic.

## Documentation

- [ ] README tool list updated.
- [ ] Privacy label is technically accurate.
- [ ] Limitations documented.
- [ ] Changelog updated when appropriate.
