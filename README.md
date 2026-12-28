# Free Language Learning Directory

A verified, plain-English directory of language-learning resources that are genuinely usable without paying. It covers apps, public-library tools, open textbooks, pronunciation practice, conversation exchanges, and official exam materials. Every entry lists cost, platform, account needs, and accessibility.

Built and maintained by **Asdale Dynamics, LLC**. Licensed under the [MIT License](LICENSE).

## What this is

The directory is a small static site plus a set of Markdown freebies pages. All resource data lives in one JSON file, and a dependency-free Node script generates the Markdown and HTML. That keeps the printable comparison sheet, the web pages, and the Markdown lists in sync.

- **31 resources** across six categories.
- **Cost honesty:** truly free, open license, open source, free tier, and library-card access are labeled separately. Free trials are not listed.
- **Truly free filter:** a no-paywall subset at `truly-free.html` for readers who do not want a subscription, a trial, or a library card.
- **Accessibility notes** on every entry, with a reminder to test the specific activity you need.
- **Printable comparison sheet** for paper or PDF.
- **Public maintenance checklist** so readers can see how the list stays current.
- **Five guides** that turn the directory into a routine.
- **No tracking, no accounts, no affiliate links, no remote scripts.**

The problem this solves is described in [idea.md](idea.md).

## What is inside

```text
.
├── idea.md                     Problem statement and build decision
├── README.md                   This file
├── LICENSE                     MIT license
├── STATUS.md                   Build and verification report
├── index.html                  Generated directory homepage
├── truly-free.html             Generated no-paywall subset
├── comparison.html             Generated printable comparison sheet
├── maintenance.html            Generated printable checklist
├── assets/styles.css           Screen and print styles
├── data/
│   ├── resources.json          Single source of truth for all entries
│   └── checklist.json          Maintenance checklist data
├── scripts/build.mjs           Generates HTML and Markdown from data
├── test/validate.test.mjs      Offline automated checks
├── freebies/                   Generated Markdown directory pages
│   ├── index.md
│   ├── apps.md
│   ├── library.md
│   ├── textbooks.md
│   ├── pronunciation.md
│   ├── conversation.md
│   ├── exams.md
│   ├── truly-free.md
│   ├── comparison-sheet.md
│   └── maintenance-checklist.md
└── guides/                     Five hand-written guides plus generated HTML
    ├── 01-build-a-free-study-plan.md
    ├── 02-use-your-public-library.md
    ├── 03-pronunciation-and-conversation.md
    ├── 04-official-exam-prep.md
    ├── 05-open-textbooks-and-public-domain-courses.md
    └── index.html
```

## Category coverage

| Category | Entries | Examples |
| --- | ---: | --- |
| Apps and spaced repetition | 5 | Anki, Language Transfer, Duolingo |
| Public-library tools | 4 | Mango Languages, Transparent Language, Libby, Hoopla |
| Open textbooks and public-domain courses | 6 | COERLL, Open Textbook Library, Live Lingua |
| Pronunciation | 5 | Forvo, YouGlish, Speechling, IPA chart, One Tone Off |
| Conversation | 4 | Tandem, HelloTalk, ConversationExchange |
| Official exam guides | 7 | TOEFL, IELTS, DELE, DELF, Goethe, JLPT, HSK |

Each entry records cost, cost type, platform, account needs, accessibility, best use, caveats, and the date it was last reviewed. The `free-with-library-card` entries explain that access depends on a participating library, and the freemium entries explain what the free tier actually includes.

## Usage

Requirements: Node.js 18 or newer. There are no npm dependencies to install, and the build and tests run offline.

```bash
# From the project folder
npm run build
npm test
python3 -m http.server 8000
```

Open <http://localhost:8000/> in a browser. To stop the server, press `Ctrl+C`.

You can also open `index.html` directly from the file system. The site uses relative links and no network requests, so it works without a server. The local server is only a convenience.

### Print the comparison sheet

1. Open `comparison.html` in a browser.
2. Click **Print or save as PDF**, or press `Ctrl+P` (`Cmd+P` on macOS).
3. Choose landscape orientation and save as PDF.

The page includes print styles that hide navigation and keep table rows from splitting across pages.

### Print the maintenance checklist

Open `maintenance.html` and use the same print command. The checkboxes are designed to be ticked by hand after printing, and the page hides navigation and buttons in print mode.

### Open the truly free subset

Open `truly-free.html` for the no-paywall list, or `freebies/truly-free.md` if you prefer Markdown. This page excludes freemium tools and library-card tools so you can start without creating a paid account or finding a card.

### Rebuild after editing resources

Edit `data/resources.json`, then run:

```bash
npm run build
npm test
```

The build validates required fields, category names, cost types, and URLs before writing anything. The tests then check local links, guide word counts, the license line, and the absence of filler text.

### Run only the tests

```bash
npm test
```

The test command runs the build first, then `node --test`. If you want to run the test runner directly without rebuilding, use `node --test`; the generated files are committed, so the link checks still work.

## Content model

Each entry in `data/resources.json` has these fields:

| Field | Meaning |
| --- | --- |
| `id` | Stable slug used for HTML anchors |
| `name` | Display name |
| `category` | One of the six category ids |
| `url` | Official link |
| `cost` | Plain-English cost detail |
| `cost_type` | `free`, `freemium`, `open`, `open-source`, or `free-with-library-card` |
| `platform` | Supported devices and formats |
| `account` | Whether an account is needed and what kind |
| `accessibility` | Short accessibility note, with a test-it-yourself reminder |
| `best_for` | The job the resource does well |
| `notes` | Caveats, licensing, or usage tips |
| `last_checked` | Date the entry was reviewed |

To add a resource, copy an existing object, give it a unique `id`, set a valid `category`, and run the build. The build will fail loudly if a required field is missing.

## How entries are verified

- **Official source first.** Links point to the product, library, publisher, or exam board rather than an affiliate page.
- **Cost is described, not guessed.** A free tier is labeled as a free tier, and a library-card resource says that a card is required.
- **Accessibility is conservative.** Notes say what to test; they do not claim a formal audit.
- **No affiliate links.** The directory does not earn money from clicks, so there is no incentive to rank a paid product higher.
- **Dates are visible.** Every entry carries a `last_checked` date, and the homepage shows the directory's review date.
- **The maintenance checklist is public.** Readers can see exactly what gets re-checked each quarter.

## Quality checks

`npm test` runs offline and verifies:

- Every resource has all required fields and a valid category and cost type.
- Every category has at least three entries.
- Ids and URLs are unique, and URLs use HTTP or HTTPS.
- There are at least three guide documents and at least 3,000 words across them.
- Every local link in Markdown and HTML resolves to a file that exists.
- The generated comparison sheet includes every resource and has print styles and tables.
- The truly free page includes every no-paywall entry and excludes freemium and library-card entries.
- Generated HTML has unique element ids and no remote scripts or trackers.
- The maintenance checklist has at least eight items and appears in both Markdown and HTML.
- The license contains the exact copyright line.
- The README has a Usage section with commands and credits Asdale Dynamics, LLC.
- `idea.md` ends with a build verdict.
- No filler markers or obvious secret patterns appear in the published content.

## Accessibility

Accessibility notes are summaries, not audits. They tell you what to check before you invest time. If you use a screen reader, captions, large print, or a switch device, test the specific lesson or activity you need. The guides include low-energy and text-first alternatives, and every page is keyboard navigable with visible focus styles.

The print stylesheet uses high-contrast black text, hides navigation, and avoids splitting table rows across pages.

## Maintenance

The review standard is public in [maintenance.html](maintenance.html) and [freebies/maintenance-checklist.md](freebies/maintenance-checklist.md). The short version:

1. Open every external link and replace dead or redirected URLs.
2. Confirm freemium entries still have a usable free tier.
3. Re-check library availability and exam formats.
4. Re-test accessibility claims.
5. Run `npm run build && npm test`.
6. Update the `updated` date and the version.

## License

MIT License. See [LICENSE](LICENSE).

Copyright (c) 2026 Asdale Dynamics, LLC.

## Publisher

Asdale Dynamics, LLC is an Indiana company focused on beginner-friendly AI education, books and guides, and practical local-first tools. This directory is part of that work: plain English, step by step, no condescension, and no paywall tricks.
