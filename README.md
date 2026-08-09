# Try Face Scale

Try Face Scale is a private, auditable PSL estimator and facial geometry analyzer built on the ShipAny TanStack template. A visitor selects one front-facing photo, MediaPipe Face Landmarker runs locally, and the site returns a PSL estimate range plus a separate versioned geometry breakdown without uploading the photo.

## Product behavior

- Free complete result with no account requirement
- JPEG, PNG and WebP input up to 12 MB
- Single-face, pose, lighting, size and sharpness quality gates
- Entertainment-oriented 1–8 PSL estimate range plus a separate 0–100 geometry score
- Four scoring dimensions, inspectable raw ratios, measurement overlay and photo confidence
- Browser-generated result card that excludes the original photo
- English and Chinese routes via Paraglide
- No application POST request during analysis

The current identifiers are `facescale-v2.0` and `psl-estimate-v1.0`. Results are for entertainment and self-exploration, not medical advice, identity verification or an objective measure of attractiveness.

## Public routes

| Route                     | Purpose                                                      |
| ------------------------- | ------------------------------------------------------------ |
| `/`                       | Canonical free PSL test, geometry analyzer and FAQ           |
| `/face-rating-calculator` | Permanent redirect to the canonical homepage tool            |
| `/psl-scale`              | PSL tiers, mapping, limits and responsible interpretation    |
| `/psl-rating`             | PSL rating guide and responsible score interpretation        |
| `/psl-score`              | PSL score ranges and geometry score distinctions             |
| `/psl-test`               | Photo requirements and free PSL test entry point             |
| `/psl-calculator`         | Calculator workflow, privacy and result explanation          |
| `/psl-scale-woman`        | Contextual guide to the PSL scale for women                  |
| `/methodology`            | Quality checks, measurements, weights and limitations        |
| `/privacy`                | Local processing and third-party runtime download disclosure |
| `/about`                  | Product principles                                           |
| `/terms`                  | Terms and prohibited uses                                    |

Localized Chinese versions use the `/zh` prefix. `sitemap.xml`, `robots.txt`, `llms.txt` and `llms-full.txt` are generated routes.

## Local development

```bash
pnpm install
pnpm dev
```

The public calculator and content pages do not require a database. The inherited ShipAny auth, settings and admin modules still require the normal database and auth configuration if enabled.

## Verification

```bash
pnpm exec tsc --noEmit --incremental false
pnpm test:facescale
pnpm build
python3 .claude/skills/security-scan/scripts/scan_staged.py --worktree
```

## Production configuration

Set at least:

```env
VITE_APP_URL=https://tryfacescale.com
VITE_APP_NAME=Try Face Scale
VITE_APP_DESCRIPTION=Private, auditable PSL estimates and facial geometry analysis that run in your browser.
VITE_APP_LOGO=/logo.svg
VITE_CONTACT_EMAIL=hello@tryfacescale.com
```

The repository self-hosts the pinned MediaPipe ES-module WebAssembly runtime and versioned Face Landmarker model under `/public/models/mediapipe`. Cloudflare can cache these versioned assets at the edge, so analysis does not depend on a third-party model CDN. The selected photo is never included in an asset request.

## Stack

- TanStack Start, React 19, TypeScript and Vite
- Tailwind CSS 4 and Base UI
- Paraglide JS internationalization
- MediaPipe Tasks Vision `0.10.35`
- ShipAny business modules retained for future auth, billing and admin needs

See [LICENSE](./LICENSE) for licensing terms.
