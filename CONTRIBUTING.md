# Contributing to DataShadow Web

## Development Principles

1. **Zero raw personal data on servers:** Never add database tables, log statements, or API fields that collect or store unminimized `P2–P4` inputs.
2. **Strict schema contracts:** All API payloads live in `packages/contracts` and must use `.strict()` Zod objects.
3. **Deterministic privacy logic:** Classification, policy evaluation, and minimization must remain deterministic and explainable without external generative AI calls.
4. **UI craft & accessibility:** Follow `DESIGN.md` and `CONTENT_STYLE_GUIDE.md` (no gradients/glows/emojis, WCAG 2.2 AA contrast and keyboard navigation).

## Verification Before Submitting Changes

```bash
npm run typecheck
npm run build
npm run test:unit
npm run test:integration
npm run test:privacy
npm run test:security
npm run test:e2e
npm run security:scan
```
