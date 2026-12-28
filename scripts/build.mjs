#!/usr/bin/env node
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(await readFile(join(root, "data", "resources.json"), "utf8"));
const checklist = JSON.parse(await readFile(join(root, "data", "checklist.json"), "utf8"));

const REQUIRED = [
  "id",
  "name",
  "category",
  "url",
  "cost",
  "cost_type",
  "platform",
  "account",
  "accessibility",
  "best_for",
  "notes",
  "last_checked",
];

const COST_LABELS = {
  free: "Free",
  freemium: "Free tier",
  open: "Open license",
  "open-source": "Open source",
  "free-with-library-card": "Library card",
};

const TRULY_FREE_TYPES = new Set(["free", "open", "open-source"]);

const GUIDES = [
  {
    file: "01-build-a-free-study-plan.md",
    title: "Build a free study plan you will actually follow",
    blurb: "Choose two core resources, set a realistic weekly rhythm, and track progress without buying anything.",
  },
  {
    file: "02-use-your-public-library.md",
    title: "Use your public library for free language software",
    blurb: "Find the authenticated links, get a card, ask the right questions, and troubleshoot logins.",
  },
  {
    file: "03-pronunciation-and-conversation.md",
    title: "Pronunciation and conversation practice without paying",
    blurb: "A repeatable speaking loop with free audio tools, exchange partners, and safety rules.",
  },
  {
    file: "04-official-exam-prep.md",
    title: "Official exam prep for free: use the source",
    blurb: "Find model papers from exam boards, run a four-step study cycle, and avoid pirated PDFs.",
  },
  {
    file: "05-open-textbooks-and-public-domain-courses.md",
    title: "Open textbooks and public-domain courses",
    blurb: "Use COERLL, Live Lingua, and Project Gutenberg as the long-form backbone of a study plan.",
  },
];

const byId = new Map();
const byCategory = new Map(data.categories.map((c) => [c.id, []]));

for (const resource of data.resources) {
  for (const field of REQUIRED) {
    if (!resource[field] || String(resource[field]).trim() === "") {
      throw new Error(`Resource ${resource.id || "(missing id)"} is missing ${field}`);
    }
  }
  if (!byCategory.has(resource.category)) {
    throw new Error(`Resource ${resource.id} has unknown category ${resource.category}`);
  }
  if (byId.has(resource.id)) {
    throw new Error(`Duplicate resource id: ${resource.id}`);
  }
  if (!Object.hasOwn(COST_LABELS, resource.cost_type)) {
    throw new Error(`Resource ${resource.id} has unknown cost_type ${resource.cost_type}`);
  }
  if (!/^https?:\/\//.test(resource.url)) {
    throw new Error(`Resource ${resource.id} has a non-http URL`);
  }
  byId.set(resource.id, resource);
  byCategory.get(resource.category).push(resource);
}

for (const category of data.categories) {
  if (byCategory.get(category.id).length < 3) {
    throw new Error(`Category ${category.id} needs at least three resources`);
  }
}

const esc = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const mdCell = (value) => String(value).replace(/\|/g, "\\|").replace(/\r?\n/g, " ");

const costLabel = (resource) => COST_LABELS[resource.cost_type];

const categoryById = new Map(data.categories.map((c) => [c.id, c]));

function categoryMarkdown(category, items) {
  const lines = [
    `# ${category.name}`,
    "",
    "[Freebies index](index.md) | [Printable comparison sheet](comparison-sheet.md) | [Maintenance checklist](maintenance-checklist.md)",
    "",
    category.description,
    "",
    `**${items.length} entries.** Every entry is usable without paying; freemium entries are labeled.`,
    "",
    "| Resource | Cost | Platform | Account | Accessibility |",
    "| --- | --- | --- | --- | --- |",
  ];

  for (const resource of items) {
    lines.push(
      `| [${mdCell(resource.name)}](${resource.url}) | ${mdCell(resource.cost)} | ${mdCell(resource.platform)} | ${mdCell(resource.account)} | ${mdCell(resource.accessibility)} |`,
    );
  }

  lines.push("", "## Details");

  for (const resource of items) {
    lines.push(
      "",
      `### ${resource.name}`,
      "",
      `- **Cost:** ${resource.cost}`,
      `- **Cost type:** ${costLabel(resource)}`,
      `- **Platform:** ${resource.platform}`,
      `- **Account:** ${resource.account}`,
      `- **Accessibility:** ${resource.accessibility}`,
      `- **Best for:** ${resource.best_for}`,
      `- **Notes:** ${resource.notes}`,
      `- **Last checked:** ${resource.last_checked}`,
      `- **Link:** <${resource.url}>`,
    );
  }

  lines.push("", "---", "", "[Back to the Freebies index](index.md)");
  return `${lines.join("\n")}\n`;
}

function freebiesIndexMarkdown() {
  const total = data.resources.length;
  const lines = [
    "# Freebies: Free Language-Learning Resources",
    "",
    `A dated, plain-English directory of ${total} resources that are usable without paying. Updated ${data.meta.updated}.`,
    "",
    `> ${data.meta.note}`,
    "",
    "## Categories",
    "",
    "| Category | Entries | What it covers |",
    "| --- | --- | --- |",
  ];

  for (const category of data.categories) {
    const items = byCategory.get(category.id);
    lines.push(`| [${category.name}](${category.id}.md) | ${items.length} | ${mdCell(category.description)} |`);
  }

  lines.push(
    "",
    "## Start here",
    "",
    "If you only open four tabs today, make them these:",
    "",
    "- [Anki](apps.md) for a personal vocabulary deck you control.",
    "- [Mango Languages](library.md) for a structured course through your library card.",
    "- [Live Lingua](textbooks.md) for a free public-domain course with audio.",
    "- [Official exam samples](exams.md) if you have a test date.",
    "",
    "## Tools for planning and printing",
    "",
    `- [Truly free first](truly-free.md): the no-subscription, no-trial, no-library-card subset.`,
    `- [Printable comparison sheet](comparison-sheet.md): every entry in one table, ready for paper or PDF.`,
    `- [Maintenance checklist](maintenance-checklist.md): the quarterly review that keeps this list honest.`,
    "",
    "## Guides",
    "",
    "- [Build a free study plan](../guides/01-build-a-free-study-plan.md)",
    "- [Use your public library](../guides/02-use-your-public-library.md)",
    "- [Pronunciation and conversation](../guides/03-pronunciation-and-conversation.md)",
    "- [Official exam prep](../guides/04-official-exam-prep.md)",
    "- [Open textbooks and public-domain courses](../guides/05-open-textbooks-and-public-domain-courses.md)",
    "",
    "---",
    "",
    "Maintained by Asdale Dynamics, LLC. Licensed MIT.",
    "",
  );

  return lines.join("\n");
}

function comparisonMarkdown() {
  const lines = [
    "# Printable Comparison Sheet",
    "",
    `Every entry in the directory, updated ${data.meta.updated}. Print this page or open [comparison.html](../comparison.html) and use the print button for a landscape PDF.`,
    "",
    "| Resource | Category | Cost | Platform | Account | Accessibility |",
    "| --- | --- | --- | --- | --- | --- |",
  ];

  for (const category of data.categories) {
    for (const resource of byCategory.get(category.id)) {
      lines.push(
        `| [${mdCell(resource.name)}](${resource.url}) | ${mdCell(category.short)} | ${mdCell(costLabel(resource))} | ${mdCell(resource.platform)} | ${mdCell(resource.account)} | ${mdCell(resource.accessibility)} |`,
      );
    }
  }

  lines.push(
    "",
    "## How to read the cost column",
    "",
    "- **Free** means the listed experience works without payment.",
    "- **Free tier** means the free version is usable, but an optional paid upgrade exists.",
    "- **Open license** or **Open source** means the material or code can be used and shared under a license.",
    "- **Library card** means access is free through a participating public library.",
    "",
    "Looking for the no-paywall subset? See [Truly free first](truly-free.md).",
    "",
    "---",
    "",
    "[Back to the Freebies index](index.md)",
    "",
  );

  return lines.join("\n");
}

function trulyFreeMarkdown() {
  const items = data.resources.filter((resource) => TRULY_FREE_TYPES.has(resource.cost_type));
  const lines = [
    "# Truly Free First",
    "",
    "These entries do not require a subscription, a trial signup, or a library card. Some have optional paid extras (for example, Anki's iOS app), but the core resource is free.",
    "",
    `**${items.length} entries.** Updated ${data.meta.updated}.`,
    "",
    "| Resource | Category | Cost | Platform | Account | Accessibility |",
    "| --- | --- | --- | --- | --- | --- |",
  ];

  for (const resource of items) {
    lines.push(
      `| [${mdCell(resource.name)}](${resource.url}) | ${mdCell(categoryById.get(resource.category).short)} | ${mdCell(resource.cost)} | ${mdCell(resource.platform)} | ${mdCell(resource.account)} | ${mdCell(resource.accessibility)} |`,
    );
  }

  lines.push(
    "",
    "## What is not on this list",
    "",
    "Freemium tools and library-card tools are still in the main directory, but they are not on this page because they either have a paid upgrade or require a card. See the [Freebies index](index.md) for the full list and the [comparison sheet](comparison-sheet.md) for the cost labels.",
    "",
    "---",
    "",
    "[Back to the Freebies index](index.md)",
    "",
  );

  return lines.join("\n");
}

function maintenanceMarkdown() {
  const lines = [
    "# Maintenance Checklist",
    "",
    checklist.cadence,
    "",
    `Estimated time: ${checklist.estimated_time}.`,
    "",
    ...checklist.items.map((item) => `- [ ] **${item.task}** ${item.why}`),
    "",
    "Print the HTML version at [maintenance.html](../maintenance.html) if you prefer paper.",
    "",
    "---",
    "",
    "[Back to the Freebies index](index.md)",
    "",
  ];

  return lines.join("\n");
}

function navFor(prefix) {
  return `<header class="site-header">
  <div class="wrap">
    <a class="brand" href="${prefix}index.html">Free Language Learning Directory</a>
    <nav aria-label="Main">
      <a href="${prefix}index.html">Directory</a>
      <a href="${prefix}truly-free.html">Truly free</a>
      <a href="${prefix}comparison.html">Comparison sheet</a>
      <a href="${prefix}maintenance.html">Maintenance</a>
      <a href="${prefix}guides/index.html">Guides</a>
    </nav>
  </div>
</header>`;
}

function footerFor(prefix) {
  return `<footer class="site-footer">
  <div class="wrap">
    <p>Built and maintained by <strong>Asdale Dynamics, LLC</strong>. Licensed under the <a href="${prefix}LICENSE">MIT License</a>.</p>
    <p>No tracking, no accounts, no affiliate links. Every entry is usable without paying; freemium entries are labeled.</p>
  </div>
</footer>`;
}

function page({ title, description, body, prefix = "", extraHead = "" }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="stylesheet" href="${prefix}assets/styles.css">
${extraHead}</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
${navFor(prefix)}
<main id="main">
${body}
<p class="print-credit">Free Language Learning Directory &middot; Asdale Dynamics, LLC &middot; Updated ${esc(data.meta.updated)} &middot; MIT License</p>
</main>
${footerFor(prefix)}
</body>
</html>
`;
}

function resourceCard(resource) {
  return `<article class="card" id="${esc(resource.id)}">
  <div class="card-head">
    <h3>${esc(resource.name)}</h3>
    <span class="badge badge-${esc(resource.cost_type)}">${esc(costLabel(resource))}</span>
  </div>
  <dl class="facts">
    <dt>Cost</dt><dd>${esc(resource.cost)}</dd>
    <dt>Platform</dt><dd>${esc(resource.platform)}</dd>
    <dt>Account</dt><dd>${esc(resource.account)}</dd>
    <dt>Accessibility</dt><dd>${esc(resource.accessibility)}</dd>
  </dl>
  <p class="best"><strong>Best for:</strong> ${esc(resource.best_for)}</p>
  <p class="notes">${esc(resource.notes)}</p>
  <p class="card-foot"><a class="card-link" href="${esc(resource.url)}">Visit ${esc(resource.name)}</a> <span class="checked">Checked ${esc(resource.last_checked)}</span></p>
</article>`;
}

function indexHtml() {
  const total = data.resources.length;
  const categories = data.categories
    .map((category) => {
      const items = byCategory.get(category.id);
      return `<section class="category" id="${esc(category.id)}">
  <div class="section-head">
    <h2>${esc(category.name)}</h2>
    <span class="count">${items.length} entries</span>
  </div>
  <p class="section-intro">${esc(category.description)}</p>
  <div class="cards">
${items.map(resourceCard).join("\n")}
  </div>
</section>`;
    })
    .join("\n");

  const guideCards = GUIDES.map(
    (guide, index) => `<article class="card guide-card">
  <h3><a href="guides/${guide.file.replace(/\.md$/, ".html")}">${esc(guide.title)}</a></h3>
  <p>${esc(guide.blurb)}</p>
  <p class="card-foot"><span class="checked">Guide ${index + 1} of ${GUIDES.length}</span></p>
</article>`,
  ).join("\n");

  const body = `<section class="hero">
  <p class="eyebrow">Freebies directory</p>
  <h1>Free language learning that stays free</h1>
  <p class="lede">${total} verified resources for self-study, library access, open textbooks, pronunciation, conversation, and official exam prep. Every entry lists cost, platform, account needs, and accessibility in plain English.</p>
  <div class="actions">
    <a class="button" href="#apps">Browse the directory</a>
    <a class="button secondary" href="comparison.html">Printable comparison sheet</a>
  </div>
  <p class="meta">Updated ${esc(data.meta.updated)} &middot; ${total} entries &middot; Published by Asdale Dynamics, LLC</p>
</section>

<section class="callout" aria-labelledby="promise">
  <h2 id="promise">The free promise</h2>
  <p>${esc(data.meta.note)}</p>
</section>

<section class="callout" aria-labelledby="truly-free">
  <h2 id="truly-free">Truly free first</h2>
  <p>If you want no subscription, no trial, and no library card, start with the <a href="truly-free.html">truly free list</a>. It filters the directory to open-source, openly licensed, and free resources. Freemium tools are still listed in the main directory, but they are labeled.</p>
</section>

<section class="how" aria-labelledby="how">
  <h2 id="how">How to use this directory</h2>
  <ol>
    <li><strong>Pick a goal.</strong> Conversation, reading, or an exam date. The goal decides which category matters first.</li>
    <li><strong>Open the comparison sheet.</strong> Compare cost, platform, account needs, and accessibility before creating any account.</li>
    <li><strong>Choose two core resources.</strong> One for input and one for output. Add a third only after two weeks of steady use.</li>
    <li><strong>Check back each quarter.</strong> The maintenance checklist is public so you can see how the list stays honest.</li>
  </ol>
</section>

${categories}

<section class="category" id="guides">
  <div class="section-head">
    <h2>Step-by-step guides</h2>
    <span class="count">${GUIDES.length} guides</span>
  </div>
  <p class="section-intro">Short, practical walkthroughs that turn the directory into a routine. No sign-up walls, no affiliate links.</p>
  <div class="cards">
${guideCards}
  </div>
</section>

<section class="callout" aria-labelledby="print">
  <h2 id="print">Print it or save it</h2>
  <p>Open the <a href="comparison.html">printable comparison sheet</a> and use your browser's print command to save a landscape PDF. The <a href="maintenance.html">maintenance checklist</a> is printable too.</p>
</section>`;

  return page({
    title: `${data.meta.title} | Asdale Dynamics, LLC`,
    description: data.meta.subtitle,
    body,
  });
}

function comparisonHtml() {
  const quickRows = data.resources
    .map(
      (resource) => `<tr>
  <td><a href="${esc(resource.url)}">${esc(resource.name)}</a></td>
  <td>${esc(categoryById.get(resource.category).short)}</td>
  <td>${esc(costLabel(resource))}</td>
  <td>${esc(resource.platform)}</td>
  <td>${esc(resource.account)}</td>
  <td>${esc(resource.last_checked)}</td>
</tr>`,
    )
    .join("\n");

  const detailRows = data.resources
    .map(
      (resource) => `<tr>
  <td><a href="${esc(resource.url)}">${esc(resource.name)}</a></td>
  <td>${esc(resource.cost)}</td>
  <td>${esc(resource.accessibility)}</td>
  <td>${esc(resource.best_for)}</td>
</tr>`,
    )
    .join("\n");

  const body = `<section class="hero compact">
  <p class="eyebrow">Printable comparison sheet</p>
  <h1>Compare before you create an account</h1>
  <p class="lede">Every entry, updated ${esc(data.meta.updated)}. Print this page or save it as a landscape PDF. The first table is for a quick scan; the second keeps the cost and accessibility details together.</p>
  <div class="actions no-print">
    <button class="button" type="button" onclick="window.print()">Print or save as PDF</button>
    <a class="button secondary" href="index.html">Back to the directory</a>
  </div>
</section>

<section class="print-section">
  <h2>Quick comparison</h2>
  <table class="compare">
    <thead><tr><th scope="col">Resource</th><th scope="col">Category</th><th scope="col">Cost</th><th scope="col">Platform</th><th scope="col">Account</th><th scope="col">Checked</th></tr></thead>
    <tbody>
${quickRows}
    </tbody>
  </table>
</section>

<section class="print-section">
  <h2>Cost, accessibility, and best use</h2>
  <table class="compare details">
    <thead><tr><th scope="col">Resource</th><th scope="col">Cost detail</th><th scope="col">Accessibility</th><th scope="col">Best for</th></tr></thead>
    <tbody>
${detailRows}
    </tbody>
  </table>
</section>

<section class="callout no-print">
  <h2>How to read the cost column</h2>
  <ul>
    <li><strong>Free</strong> means the listed experience works without payment.</li>
    <li><strong>Free tier</strong> means the free version is usable, but an optional paid upgrade exists.</li>
    <li><strong>Open license</strong> or <strong>Open source</strong> means the material or code can be used and shared under a license.</li>
    <li><strong>Library card</strong> means access is free through a participating public library.</li>
  </ul>
  <p>Looking for the no-paywall subset? See <a href="truly-free.html">Truly free first</a>.</p>
</section>`;

  return page({
    title: `Printable Comparison Sheet | ${data.meta.title}`,
    description: "A printable comparison of cost, platform, account needs, and accessibility for every free language-learning resource in the directory.",
    body,
    extraHead: `<style>@page { size: landscape; margin: 12mm; }</style>\n`,
  });
}

function trulyFreeHtml() {
  const items = data.resources.filter((resource) => TRULY_FREE_TYPES.has(resource.cost_type));
  const rows = items
    .map(
      (resource) => `<tr>
  <td><a href="${esc(resource.url)}">${esc(resource.name)}</a></td>
  <td>${esc(categoryById.get(resource.category).short)}</td>
  <td>${esc(resource.cost)}</td>
  <td>${esc(resource.platform)}</td>
  <td>${esc(resource.account)}</td>
  <td>${esc(resource.accessibility)}</td>
</tr>`,
    )
    .join("\n");

  const body = `<section class="hero compact">
  <p class="eyebrow">No-paywall subset</p>
  <h1>Truly free first</h1>
  <p class="lede">${items.length} entries that do not require a subscription, a trial signup, or a library card. Some have optional paid extras, but the core resource is free.</p>
  <div class="actions no-print">
    <button class="button" type="button" onclick="window.print()">Print this list</button>
    <a class="button secondary" href="index.html">Back to the directory</a>
  </div>
</section>

<section class="print-section">
  <h2>No-paywall resources</h2>
  <table class="compare details">
    <thead><tr><th scope="col">Resource</th><th scope="col">Category</th><th scope="col">Cost</th><th scope="col">Platform</th><th scope="col">Account</th><th scope="col">Accessibility</th></tr></thead>
    <tbody>
${rows}
    </tbody>
  </table>
</section>

<section class="callout no-print">
  <h2>What is not on this list</h2>
  <p>Freemium tools and library-card tools are still in the main directory, but they are not on this page because they either have a paid upgrade or require a card. See the <a href="comparison.html">comparison sheet</a> for the full cost labels.</p>
</section>`;

  return page({
    title: `Truly Free First | ${data.meta.title}`,
    description: "A no-paywall subset of the free language-learning directory: open-source, openly licensed, and free resources with no subscription or library card required.",
    body,
    extraHead: `<style>@page { size: landscape; margin: 12mm; }</style>\n`,
  });
}

function maintenanceHtml() {
  const items = checklist.items
    .map(
      (item) => `<li>
  <label>
    <input type="checkbox">
    <span><strong>${esc(item.task)}</strong> ${esc(item.why)}</span>
  </label>
</li>`,
    )
    .join("\n");

  const body = `<section class="hero compact">
  <p class="eyebrow">Maintenance checklist</p>
  <h1>Keep the directory honest</h1>
  <p class="lede">${esc(checklist.cadence)} Estimated time: ${esc(checklist.estimated_time)}.</p>
  <div class="actions no-print">
    <button class="button" type="button" onclick="window.print()">Print this checklist</button>
    <a class="button secondary" href="index.html">Back to the directory</a>
  </div>
</section>

<section class="print-section">
  <h2>Quarterly review</h2>
  <ul class="checklist">
${items}
  </ul>
</section>

<section class="callout no-print">
  <h2>Why this is public</h2>
  <p>A free-resource list is only useful if it is current. Publishing the maintenance checklist lets readers see the review standard and lets contributors report a broken entry with a clear expectation of what happens next.</p>
</section>`;

  return page({
    title: `Maintenance Checklist | ${data.meta.title}`,
    description: "The quarterly review checklist that keeps the free language-learning directory accurate and honest.",
    body,
  });
}

function inline(text, transformHref) {
  let value = esc(text);
  value = value.replace(/`([^`]+)`/g, "<code>$1</code>");
  value = value.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  value = value.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_match, label, href) => {
    const target = transformHref ? transformHref(href) : href;
    return `<a href="${target}">${label}</a>`;
  });
  return value;
}

function renderMarkdown(source, transformHref) {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const output = [];
  let paragraph = [];
  let list = null;

  const flushParagraph = () => {
    if (paragraph.length) {
      output.push(`<p>${inline(paragraph.join(" "), transformHref)}</p>`);
      paragraph = [];
    }
  };

  const flushList = () => {
    if (list) {
      output.push(
        `<${list.type}>${list.items.map((item) => `<li>${inline(item, transformHref)}</li>`).join("")}</${list.type}>`,
      );
      list = null;
    }
  };

  const flushAll = () => {
    flushParagraph();
    flushList();
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    if (!line.trim()) {
      flushAll();
      continue;
    }

    let match;
    if ((match = line.match(/^(#{1,3})\s+(.*)$/))) {
      flushAll();
      const level = match[1].length;
      output.push(`<h${level}>${inline(match[2], transformHref)}</h${level}>`);
    } else if (/^---+\s*$/.test(line)) {
      flushAll();
      output.push("<hr>");
    } else if ((match = line.match(/^[-*]\s+(.*)$/))) {
      flushParagraph();
      if (!list || list.type !== "ul") {
        flushList();
        list = { type: "ul", items: [] };
      }
      list.items.push(match[1]);
    } else if ((match = line.match(/^\d+\.\s+(.*)$/))) {
      flushParagraph();
      if (!list || list.type !== "ol") {
        flushList();
        list = { type: "ol", items: [] };
      }
      list.items.push(match[1]);
    } else if ((match = line.match(/^>\s?(.*)$/))) {
      flushAll();
      output.push(`<blockquote><p>${inline(match[1], transformHref)}</p></blockquote>`);
    } else {
      if (list) flushList();
      paragraph.push(line.trim());
    }
  }

  flushAll();
  return output.join("\n");
}

function guideHrefForHtml(href) {
  if (/^https?:\/\//.test(href) || href.startsWith("#") || href.startsWith("mailto:")) {
    return href;
  }
  if (href.startsWith("../freebies/")) {
    const tail = href.slice("../freebies/".length);
    if (tail === "index.md") return "../index.html";
    if (tail === "comparison-sheet.md") return "../comparison.html";
    if (tail === "maintenance-checklist.md") return "../maintenance.html";
    return `../index.html#${tail.replace(/\.md$/, "")}`;
  }
  if (href.startsWith("../")) return href;
  if (href.endsWith(".md")) return href.replace(/\.md$/, ".html");
  return href;
}

async function guideHtml(guide) {
  const markdown = await readFile(join(root, "guides", guide.file), "utf8");
  const rendered = renderMarkdown(markdown, guideHrefForHtml);
  const body = `<article class="prose">
<p class="meta"><a href="index.html">All guides</a> &middot; Download the <a href="${guide.file}">Markdown version</a></p>
${rendered}
<p class="meta">Maintained by Asdale Dynamics, LLC. Directory updated ${esc(data.meta.updated)}.</p>
</article>`;

  return page({
    title: `${guide.title} | ${data.meta.title}`,
    description: guide.blurb,
    body,
    prefix: "../",
  });
}

function guidesIndexHtml() {
  const cards = GUIDES.map(
    (guide, index) => `<article class="card guide-card">
  <h3><a href="${guide.file.replace(/\.md$/, ".html")}">${esc(guide.title)}</a></h3>
  <p>${esc(guide.blurb)}</p>
  <p class="card-foot"><span class="checked">Guide ${index + 1} of ${GUIDES.length}</span> &middot; <a href="${guide.file}">Markdown</a></p>
</article>`,
  ).join("\n");

  const body = `<section class="hero compact">
  <p class="eyebrow">Guides</p>
  <h1>Turn the list into a routine</h1>
  <p class="lede">Five short guides that show you how to choose resources, use a library card, practice speaking, prepare for an exam, and read open textbooks without spending money.</p>
</section>

<section class="category">
  <div class="cards">
${cards}
  </div>
</section>

<section class="callout">
  <h2>Start with the comparison sheet</h2>
  <p>Every guide refers back to the <a href="../comparison.html">printable comparison sheet</a> so you can check cost, platform, account needs, and accessibility before you sign up.</p>
</section>`;

  return page({
    title: `Guides | ${data.meta.title}`,
    description: "Five practical guides for building a free language-learning routine.",
    body,
    prefix: "../",
  });
}

await mkdir(join(root, "freebies"), { recursive: true });
await mkdir(join(root, "guides"), { recursive: true });

await writeFile(join(root, "freebies", "index.md"), freebiesIndexMarkdown());
for (const category of data.categories) {
  await writeFile(
    join(root, "freebies", `${category.id}.md`),
    categoryMarkdown(category, byCategory.get(category.id)),
  );
}
await writeFile(join(root, "freebies", "comparison-sheet.md"), comparisonMarkdown());
await writeFile(join(root, "freebies", "truly-free.md"), trulyFreeMarkdown());
await writeFile(join(root, "freebies", "maintenance-checklist.md"), maintenanceMarkdown());

await writeFile(join(root, "index.html"), indexHtml());
await writeFile(join(root, "truly-free.html"), trulyFreeHtml());
await writeFile(join(root, "comparison.html"), comparisonHtml());
await writeFile(join(root, "maintenance.html"), maintenanceHtml());
await writeFile(join(root, "guides", "index.html"), guidesIndexHtml());
for (const guide of GUIDES) {
  await writeFile(join(root, "guides", guide.file.replace(/\.md$/, ".html")), await guideHtml(guide));
}

const total = data.resources.length;
console.log(`Built ${total} resources in ${data.categories.length} categories.`);
console.log("Generated: index.html, truly-free.html, comparison.html, maintenance.html, guides/index.html, guides/*.html, freebies/*.md");
