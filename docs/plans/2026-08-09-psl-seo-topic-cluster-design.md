# PSL SEO topic cluster design

Date: 2026-08-09
Status: approved by the project owner

## Goal

Grow English-language Google visibility for `PSL scale` and its highest-value
related intents without duplicating the analyzer or creating near-identical
doorway pages. Every new core page also ships in Chinese with equivalent
meaning and useful localization.

## Information architecture

- `/` remains the only interactive analyzer and the authority page for
  `PSL scale` and `free PSL test`.
- `/psl-rating` explains the rating concept, dimensions, interpretation and
  limitations.
- `/psl-score` explains score ranges and separates the informal 1–8 estimate
  from the auditable 0–100 geometry score.
- `/psl-test` covers the test workflow, photo protocol, confidence and local
  privacy model.
- `/psl-calculator` explains how the calculator works and how it differs from
  golden-ratio and subjective rating tools.
- `/psl-scale-woman` addresses the female-intent query without inventing
  gender-specific scientific norms or reinforcing demeaning tier labels.

The five supporting pages do not embed copies of the analyzer. Each answers a
different search intent, links contextually to sibling guides, and sends a
clear `PSL Scale` anchor back to the homepage analyzer.

## On-page content contract

- English guide pages target roughly 800–1,300 useful words depending on what
  is needed to satisfy the intent; Chinese versions preserve depth rather than
  matching English word counts mechanically.
- Every page has a unique concise title, description and H1. The primary query
  appears naturally in the title, H1, opening paragraph, descriptive headings,
  body and final tool CTA.
- Related vocabulary and questions are covered where they help the reader.
  There is no fixed keyword-density target and no unnatural repetition.
- Claims clearly distinguish measurable two-dimensional geometry from the
  informal, unvalidated PSL community convention.
- Unsupported medical, psychological or appearance-improvement claims are not
  presented as facts. In particular, the site does not promise that mewing,
  facial exercise or a cosmetic intervention will increase a person's score.

## Homepage contract

The homepage leads with a search-explicit Title and H1, keeps the local
analyzer above the fold, and adds an editorial learning layer below the core
product sections: PSL definition, tier interpretation, what the tool measures,
how this calculator differs, responsible use, and links into the topic
cluster. The content supports the tool instead of forcing visitors through a
wall of SEO copy before they can use it.

## Technical SEO contract

- Keep route-specific canonicals and English/Chinese hreflang alternates.
- Add each indexable route to the sitemap and machine-readable site maps.
- Add Article and BreadcrumbList structured data to editorial pages; retain
  WebApplication structured data on the homepage.
- Use FAQ content only when it answers real questions. FAQ rich results are no
  longer treated as an acquisition feature.
- Link important guides from navigation/footer and from a shared related-guide
  module using concise, descriptive anchor text.

## Verification

- Build the production bundle.
- Check every new route in both locales.
- Verify unique Title/H1/description, canonical, hreflang, structured data,
  sitemap entries and internal links.
- Confirm the analyzer remains available only on the homepage and that no new
  page makes unsupported scientific claims.
