# STATUS

**Project:** Free Language Learning Directory
**Publisher:** Asdale Dynamics, LLC
**Version:** 1.0.1
**Last updated:** 2026-12-29 (One Tone Off added; existing entries retain their original review dates)

## What was built

A local-first directory of 31 free language-learning resources across six categories:

- Apps and spaced-repetition tools (5)
- Public-library tools (4)
- Open textbooks and public-domain courses (6)
- Pronunciation practice (5)
- Conversation and language exchange (4)
- Official exam guides and sample tests (7)

Every entry records cost, cost type, platform, account needs, accessibility notes, best use, caveats, and the date it was reviewed. The resource data lives in `data/resources.json`; a dependency-free Node script generates the Markdown freebies pages, the static HTML directory, the printable comparison sheet, the printable maintenance checklist, and a no-paywall subset.

The no-paywall subset at `truly-free.html` (and `freebies/truly-free.md`) contains 21 entries whose cost type is free, open, or open source. It deliberately excludes the six freemium tools and the four library-card tools, which remain in the full directory with their cost labels.

The project also includes five substantive guides:

1. Build a free study plan you will actually follow
2. Use your public library for free language software
3. Pronunciation and conversation practice without paying
4. Official exam prep for free: use the source
5. Open textbooks and public-domain courses

Supporting files: `idea.md` (problem and build decision), `README.md` (usage), `LICENSE` (MIT), `data/checklist.json` (maintenance review standard), and `test/validate.test.mjs` (offline checks).

## How to run it

Requirements: Node.js 18 or newer. No npm dependencies.

```bash
npm run build
npm test
python3 -m http.server 8000
```

Then open <http://localhost:8000/>. You can also open `index.html` directly; the site uses relative links and makes no network requests.

To print the comparison sheet, open `comparison.html` and click **Print or save as PDF**, or press `Ctrl+P` (`Cmd+P` on macOS). Choose landscape.

To update the directory, edit `data/resources.json`, run `npm run build`, then `npm test`.

## Goal check

| Original requirement | Where it lives | Evidence |
| --- | --- | --- |
| Freebies directory in Markdown and static HTML | `freebies/*.md`, `index.html`, `truly-free.html` | Generated from one data file; links resolve in tests |
| Apps | `freebies/apps.md` | 5 entries |
| Public-library tools | `freebies/library.md` | 4 entries |
| Open textbooks | `freebies/textbooks.md` | 6 entries |
| Pronunciation practice | `freebies/pronunciation.md` | 5 entries |
| Conversation practice | `freebies/conversation.md` | 4 entries |
| Official exam guides | `freebies/exams.md` | 7 entries |
| Cost, platform, account, accessibility per entry | `data/resources.json` and every generated page | Required-field test checks all four |
| Printable comparison sheet | `comparison.html`, `freebies/comparison-sheet.md` | Print CSS, landscape page, every entry included |
| Maintenance checklist | `maintenance.html`, `freebies/maintenance-checklist.md` | 12 items, published in both formats |
| 3+ guides with 3,000+ words and working links | `guides/*.md` | 5 guides, 8,157 words, local links tested |
| Offline automated tests | `test/validate.test.mjs` | `npm test` runs build plus `node --test` |
| No filler or unfinished content | All published pages | Filler-marker test |
| MIT license with exact copyright line | `LICENSE` | License test |
| Credit Asdale Dynamics, LLC | `README.md`, page footers, `LICENSE` | README and license tests |
| No secrets or workflows | Repository root | Secret-pattern test; no `.github/workflows` |

## Verification results

Verified locally on 2026-11-26 with Node.js 20.19.2:

- `npm run build` completes and reports 30 resources in 6 categories.
- `npm test` runs the build, then the offline `node --test` suite.
- All tests pass: resource shape, category coverage, category-page content, comparison-sheet coverage, truly-free filtering, idea verdict, guide word count, local link resolution, printable sheet, maintenance checklist, exact license line, README usage commands, no filler markers, no obvious secret patterns, unique HTML ids, and no remote scripts or trackers.
- Guide word count is above the 3,000-word minimum across five guides (8,157 words total).
- Every local link in Markdown and generated HTML resolves to an existing file.
- No network access is required for the build or tests.
- A manual external-link spot-check found one dead DELF URL during review; it was replaced with the official France Education International hub. Several other sites return bot-protection responses to automated requests, so external links still need the quarterly manual review.

Final test summary: 17 tests run, 17 passed, 0 failed, 0 skipped.

## Known gaps

- **External links are not fetched by the tests.** The suite runs offline by design, so it checks link shape and local links but cannot confirm that a remote site is still live. The maintenance checklist covers that manual review.
- **Library availability is local.** Mango, Transparent Language, Libby, and Hoopla depend on your library system's subscriptions. The entries explain how to check, but they cannot guarantee access from a specific card.
- **Accessibility notes are summaries, not audits.** They point to what to test; they do not certify a product against WCAG or any other standard. Readers should test the specific activity they need.
- **Exam formats change.** The exam entries link to official boards, but names, levels, and sample pages can change between reviews. Confirm the current format before studying.
- **HSK's official site uses HTTP.** The entry notes this; browsers may warn. The content is still the official source.
- **No translations yet.** The directory is written in English. A future version could add Spanish-language summaries, but that is outside the current scope.

## Maintenance

Run the quarterly checklist in `maintenance.html` or `freebies/maintenance-checklist.md`. After any data change, run `npm run build && npm test` and update the version and date in `data/resources.json` and this file.
