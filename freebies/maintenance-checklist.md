# Maintenance Checklist

Run this checklist every quarter, and again whenever a listed app changes its pricing or an exam board changes its format.

Estimated time: 45 to 60 minutes.

- [ ] **Open every external link and replace dead or redirected URLs.** Links rot fastest on community, government, and exam-board sites.
- [ ] **Confirm each freemium entry still has a usable free tier.** Companies quietly move core features behind a paywall.
- [ ] **Re-check library availability for Mango, Transparent Language, Libby, and Hoopla.** Library subscriptions are renewed locally and can disappear between renewals.
- [ ] **Verify exam names, levels, and sample-paper pages against the official board.** Exam formats and level names change, and old PDFs circulate for years.
- [ ] **Test each entry on the platforms it claims to support.** A web app that works on desktop may be unusable on a phone, or the reverse.
- [ ] **Re-read the accessibility notes and correct anything that overstates support.** Accessibility claims age quickly and are the easiest thing to get wrong.
- [ ] **Run npm test and fix every failure before publishing.** The tests check required fields, local links, word counts, and banned filler text.
- [ ] **Regenerate the static HTML and Markdown with npm run build.** The site is generated from data/resources.json, so stale output is a correctness bug.
- [ ] **Update the updated date and version in data/resources.json and STATUS.md.** Readers need to know how fresh the directory is.
- [ ] **Remove any entry that now requires payment, a trial, or a credit card.** The directory's promise is that every entry is usable without paying.
- [ ] **Spot-check three random entries by actually using them for ten minutes.** A link can be alive while the free experience has quietly become unusable.
- [ ] **Commit the regenerated files with a plain message such as Update resource review.** One review, one commit keeps the history easy to audit.

Print the HTML version at [maintenance.html](../maintenance.html) if you prefer paper.

---

[Back to the Freebies index](index.md)
