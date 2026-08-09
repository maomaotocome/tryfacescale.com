# Landing visual refinement design

Date: 2026-08-09
Status: approved by the project owner (direction A)

## Objective

Refine the homepage into an editorial measurement lab that feels immediately distinctive, trustworthy, and useful without changing the analyzer's product contract. The working analyzer remains the hero's primary visual and conversion surface.

## Visual direction

Preserve the warm paper, ink-blue, and restrained vermilion palette defined in `.impeccable.md`. Strengthen it through more deliberate typography, optical alignment, varied section rhythm, calibrated rules, and instrument-like annotations. Avoid beauty-app gradients, stock faces, generic card grids, glass effects, and decorative motion.

## Hero composition

- Move the desktop Measurement station upward by roughly 56-72px so it relates to the headline rather than floating around its vertical midpoint.
- Keep mobile in natural document flow; do not apply the desktop lift below the two-column breakpoint.
- Reduce the headline's visual sprawl at intermediate desktop widths while retaining its oversized editorial character.
- Give the analyzer a clearer instrument header, a calmer upload surface, and stronger privacy/status communication.
- Add restrained calibration marks and a specimen index to create an identifiable measurement-station silhouette.

## Page rhythm

- Alternate paper, ink, and card surfaces with intentional changes in density rather than repeating equal cards.
- Present the four measured dimensions as an editorial index paired with one abstract measurement plate.
- Make the three-step process scan as a real sequence, with explicit connective rhythm and a strong local-processing conclusion.
- Tighten the privacy, learning, FAQ, and final CTA sections so each has one dominant message and one clear next action.

## Illustration policy

Use at most one generated decorative image: an abstract archival facial-proportion study with no real person, no photographic skin, no text, and no scientific claims. It supports atmosphere only and must be lazy-loaded below the fold with descriptive alt text. If the generated asset does not match the palette or looks synthetic, omit it.

## Interaction and accessibility

- Keep touch targets at least 44px and provide visible focus states.
- Animate only opacity and transforms with restrained exponential easing.
- Respect `prefers-reduced-motion` and preserve full functionality without animation.
- Maintain sufficient contrast in light and dark themes.
- Verify at 375px, 768px, 1024px, and 1440px without horizontal scrolling.

## Verification

- Exercise idle upload, selected-photo, working, error, and result states where feasible.
- Inspect both locales for overflow-sensitive headings and controls.
- Check light and dark themes on desktop and mobile.
- Run the production build after implementation.
