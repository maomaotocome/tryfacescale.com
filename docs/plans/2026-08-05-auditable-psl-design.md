# Auditable PSL estimator design

Date: 2026-08-05
Status: approved by the project owner

## Product contract

The homepage is the canonical free tool for the `free psl test`, `psl score`, `face scale calculator`, and closely related intents. It returns two deliberately separate outputs:

- **PSL estimate:** an entertainment-only range on a 1-8 scale, a tier label, confidence, and category breakdown. It is a mapping from the measured geometry rather than a scientific attractiveness fact.
- **Geometry score:** the versioned 0-100 reproducible score from facial proportion, symmetry, vertical balance, and eye-area measurements.

The result must expose its inputs and limits: normalized ratios, reference bands, deviations, photo-quality checks, local-processing status, and algorithm version. No identity, ethnicity, age, health, or personality inference is allowed.

## Information architecture

- `/`: unique analyzer, result explanation, methodology summary, privacy proof, PSL scale preview, FAQ, and final tool CTA.
- `/psl-scale`: informational pillar for the scale, tier meanings, history/usage, interpretation limits, and links back to the canonical tool. It must not claim to contain a calculator.
- `/methodology`: formulas, landmarks, reference bands, weighting, quality gates, validation protocol, limitations, and version changelog.
- `/face-rating-calculator`: permanent redirect to `/` because a second copy of the same analyzer would split signals and confuse users.
- `/about`, `/privacy`, `/terms`: explicit operator/contact, data-flow, editorial principles, and responsible-use boundaries.

## Analysis flow

1. Validate JPEG, PNG, or WebP input and size.
2. Decode locally and run the pinned MediaPipe Face Landmarker in the browser.
3. Reject unsuitable images using count, pose, size, lighting, and sharpness gates.
4. Calculate normalized ratios and dimension scores.
5. Derive a conservative PSL estimate range from the versioned geometry result; reduce confidence and widen the range when image quality is weaker.
6. Render an immediate summary, then progressively disclose category evidence, normalized measurements, reference bands, and limitations.
7. Generate a result card containing no source image or biometric landmarks.

## Validation contract

- Pure scoring functions have unit tests for boundaries, monotonicity, clamping, tier mapping, and confidence/range behavior.
- Geometry invariants cover translation, uniform scaling, and horizontal mirroring where appropriate.
- Re-running the same landmarks must produce the same versioned result.
- A manual private-photo matrix covers front pose, small yaw/pitch, crop, low light, blur, mirror, and device/browser variation. Test photos are never committed.
- Any scoring constant change requires a version bump and changelog entry.

## Visual contract

Continue the editorial measurement-lab system in `.impeccable.md`. The memorable element is the result dossier: a strong range/tier headline paired with a technical measurement rail, not a generic dashboard. Use accessible semantic colors, tabular numerals, 44px targets, keyboard focus, responsive disclosure, and reduced-motion behavior.

## Security and launch contract

- Reject SVG in image uploads and verify decoded raster content rather than trusting MIME alone.
- Add CSP, HSTS in production, `nosniff`, referrer, permissions, and framing protections.
- Explicitly noindex auth, settings, and admin surfaces.
- Canonical production origin is `https://tryfacescale.com`; `www` and legacy tool URLs permanently redirect to it.
- Social previews use raster assets. Sitemap and hreflang cover each public localized URL with `x-default`.
- Prefer self-hosted pinned runtime/model assets when licensing and Worker delivery permit; otherwise disclose the exact third-party fetches and provide a recoverable loading error.
