import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { existsSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => readFile(join(root, file), "utf8");
const exists = (file) => existsSync(join(root, file));

const data = JSON.parse(await read("data/resources.json"));
const checklist = JSON.parse(await read("data/checklist.json"));
const categoryIds = new Set(data.categories.map((category) => category.id));
const costTypes = new Set(["free", "freemium", "open", "open-source", "free-with-library-card"]);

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

const guideFiles = (await readdir(join(root, "guides"))).filter((file) => file.endsWith(".md"));

const markdownFiles = [
  "README.md",
  "idea.md",
  "STATUS.md",
  ...guideFiles.map((file) => `guides/${file}`),
  ...(await readdir(join(root, "freebies"))).filter((file) => file.endsWith(".md")).map((file) => `freebies/${file}`),
];

const htmlFiles = [
  "index.html",
  "truly-free.html",
  "comparison.html",
  "maintenance.html",
  "guides/index.html",
  ...(await readdir(join(root, "guides"))).filter((file) => file.endsWith(".html")).map((file) => `guides/${file}`),
];

const publishedTextFiles = [
  "README.md",
  "idea.md",
  "STATUS.md",
  "LICENSE",
  "index.html",
  "comparison.html",
  "maintenance.html",
  "assets/styles.css",
  "data/resources.json",
  "data/checklist.json",
  "scripts/build.mjs",
  "package.json",
  ...markdownFiles.filter((file) => !["README.md", "idea.md", "STATUS.md"].includes(file)),
  ...htmlFiles.filter((file) => !["index.html", "comparison.html", "maintenance.html"].includes(file)),
];

function wordCount(text) {
  return text
    .replace(/```[\s\S]*?```/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function markdownTargets(text) {
  const targets = [];
  const pattern = /\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  let match;
  while ((match = pattern.exec(text)) !== null) {
    targets.push(match[1]);
  }
  return targets;
}

function htmlTargets(text) {
  const targets = [];
  const pattern = /href="([^"]+)"/g;
  let match;
  while ((match = pattern.exec(text)) !== null) {
    targets.push(match[1]);
  }
  return targets;
}

function isLocal(target) {
  return (
    !target.startsWith("#") &&
    !target.startsWith("http://") &&
    !target.startsWith("https://") &&
    !target.startsWith("mailto:") &&
    !target.startsWith("tel:") &&
    !target.startsWith("data:") &&
    !target.startsWith("javascript:")
  );
}

function checkTargets(file, targets) {
  for (const target of targets) {
    if (!isLocal(target)) continue;
    const withoutFragment = target.split("#")[0].split("?")[0];
    if (!withoutFragment) continue;
    const decoded = decodeURIComponent(withoutFragment);
    const absolute = resolve(dirname(join(root, file)), decoded);
    assert.ok(existsSync(absolute), `${file} links to missing local file: ${target}`);
    assert.ok(statSync(absolute).isFile(), `${file} links to a directory, not a file: ${target}`);
  }
}

test("metadata and categories are complete", () => {
  assert.ok(data.meta.title.length > 5, "title is present");
  assert.match(data.meta.updated, /^\d{4}-\d{2}-\d{2}$/, "updated date is ISO");
  assert.match(data.meta.version, /^\d+\.\d+\.\d+$/, "version is semantic");
  assert.match(data.meta.publisher, /Asdale Dynamics, LLC/, "publisher is credited");
  assert.ok(data.categories.length >= 6, "at least six categories");
  assert.equal(categoryIds.size, data.categories.length, "category ids are unique");

  for (const category of data.categories) {
    assert.ok(category.name.length > 3, `${category.id} has a name`);
    assert.ok(category.description.length > 40, `${category.id} has a real description`);
  }
});

test("every resource has the required fields and a valid shape", () => {
  assert.ok(data.resources.length >= 24, "at least 24 resources");
  const ids = new Set();
  const urls = new Set();

  for (const resource of data.resources) {
    for (const field of REQUIRED) {
      assert.ok(
        typeof resource[field] === "string" && resource[field].trim().length > 0,
        `${resource.id || "unknown"} has ${field}`,
      );
    }

    assert.match(resource.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `${resource.id} is a slug`);
    assert.ok(!ids.has(resource.id), `${resource.id} is unique`);
    ids.add(resource.id);

    assert.ok(categoryIds.has(resource.category), `${resource.id} has a known category`);
    assert.ok(costTypes.has(resource.cost_type), `${resource.id} has a known cost type`);
    assert.match(resource.url, /^https?:\/\//, `${resource.id} uses http or https`);
    assert.ok(!urls.has(resource.url), `${resource.id} has a unique URL`);
    urls.add(resource.url);
    assert.match(resource.last_checked, /^\d{4}-\d{2}-\d{2}$/, `${resource.id} has a checked date`);
    assert.ok(resource.cost.length > 8, `${resource.id} explains cost`);
    assert.ok(resource.accessibility.length > 25, `${resource.id} has a real accessibility note`);
  }
});

test("every category has at least three entries", () => {
  for (const category of data.categories) {
    const count = data.resources.filter((resource) => resource.category === category.id).length;
    assert.ok(count >= 3, `${category.id} has at least three entries, found ${count}`);
  }
});

test("Markdown category pages and comparison sheet include every entry", async () => {
  for (const category of data.categories) {
    const text = await read(`freebies/${category.id}.md`);
    const items = data.resources.filter((resource) => resource.category === category.id);
    for (const resource of items) {
      assert.ok(text.includes(resource.name), `${category.id}.md includes ${resource.name}`);
      assert.ok(text.includes(resource.cost), `${category.id}.md includes the cost for ${resource.name}`);
      assert.ok(text.includes(resource.platform), `${category.id}.md includes the platform for ${resource.name}`);
      assert.ok(text.includes(resource.account), `${category.id}.md includes the account note for ${resource.name}`);
      assert.ok(text.includes(resource.accessibility), `${category.id}.md includes accessibility for ${resource.name}`);
    }
  }

  const comparison = await read("freebies/comparison-sheet.md");
  for (const resource of data.resources) {
    assert.ok(comparison.includes(resource.name), `comparison sheet includes ${resource.name}`);
  }
});

test("truly free page is a no-paywall subset", async () => {
  const noPaywall = data.resources.filter((resource) =>
    ["free", "open", "open-source"].includes(resource.cost_type),
  );
  const excluded = data.resources.filter((resource) =>
    ["freemium", "free-with-library-card"].includes(resource.cost_type),
  );

  assert.ok(noPaywall.length >= 15, "the no-paywall subset is substantial");

  const markdown = await read("freebies/truly-free.md");
  const html = await read("truly-free.html");

  for (const resource of noPaywall) {
    assert.ok(markdown.includes(resource.name), `truly-free.md includes ${resource.name}`);
    assert.ok(html.includes(resource.name), `truly-free.html includes ${resource.name}`);
  }

  for (const resource of excluded) {
    assert.ok(!markdown.includes(resource.name), `truly-free.md excludes ${resource.name}`);
    assert.ok(!html.includes(resource.name), `truly-free.html excludes ${resource.name}`);
  }

  assert.ok(html.includes("@page"), "truly-free.html sets a print page size");
});

test("idea.md records the required problem statement and verdict", async () => {
  const idea = await read("idea.md");
  assert.match(idea, /^Problem: .+/m);
  assert.match(idea, /^Who: .+/m);
  assert.match(idea, /^Today: .+/m);
  assert.match(idea, /^Alternatives: .+/m);
  assert.match(idea, /^Why this wins: .+/m);
  assert.match(idea, /^VERDICT: BUILD$/m);
});

test("guides are substantial and link to real local files", async () => {
  assert.ok(guideFiles.length >= 3, "at least three guides");

  let total = 0;
  for (const file of guideFiles) {
    const text = await read(`guides/${file}`);
    const words = wordCount(text);
    total += words;
    assert.ok(words >= 600, `${file} has at least 600 words, found ${words}`);
    assert.ok(text.startsWith("# "), `${file} starts with a title`);
  }

  assert.ok(total >= 3000, `guides total at least 3000 words, found ${total}`);
});

test("all local links in Markdown and HTML resolve", async () => {
  for (const file of markdownFiles) {
    const text = await read(file);
    checkTargets(file, markdownTargets(text));
  }

  for (const file of htmlFiles) {
    const text = await read(file);
    checkTargets(file, htmlTargets(text));
  }
});

test("no filler or unfinished markers in published content", async () => {
  const caseSensitive = [/\bT[O]D[O]\b/, /\bF[I]XME\b/, /\bT[B]D\b/, /\bX[X]X\b/, /\bst[u]b\b/];
  const caseInsensitive = [/lorem\s+ipsum/i, /place[h]older/i, /coming\s+soon/i, /under\s+construction/i];

  for (const file of publishedTextFiles) {
    const text = await read(file);
    for (const pattern of caseSensitive) {
      assert.ok(!pattern.test(text), `${file} contains ${pattern}`);
    }
    for (const pattern of caseInsensitive) {
      assert.ok(!pattern.test(text), `${file} contains ${pattern}`);
    }
  }
});

test("published content contains no obvious secret patterns", async () => {
  const patterns = [
    /-----BEGIN (?:RSA |EC |OPENSSH )?PRIV[A]TE KEY-----/,
    /\bs[k]-[A-Za-z0-9]{20,}\b/,
    /\bgh[p]_[A-Za-z0-9]{20,}\b/,
    /\bAK[I]A[0-9A-Z]{16}\b/,
    /\bxo[x][baprs]-[A-Za-z0-9-]{10,}\b/,
  ];

  for (const file of publishedTextFiles) {
    const text = await read(file);
    for (const pattern of patterns) {
      assert.ok(!pattern.test(text), `${file} contains an obvious secret pattern`);
    }
  }
});

test("license has the exact copyright line", async () => {
  const license = await read("LICENSE");
  assert.ok(license.startsWith("MIT License"), "license is MIT");
  assert.ok(
    license.includes("Copyright (c) 2026 Asdale Dynamics, LLC"),
    "license has the exact copyright line",
  );
});

test("README has usage commands and publisher credit", async () => {
  const readme = await read("README.md");
  assert.ok(readme.includes("## Usage"), "README has a Usage section");
  assert.ok(readme.includes("npm run build"), "README shows the build command");
  assert.ok(readme.includes("npm test"), "README shows the test command");
  assert.ok(readme.includes("python3 -m http.server 8000"), "README shows how to serve locally");
  assert.ok(readme.includes("Asdale Dynamics, LLC"), "README credits the publisher");
  assert.ok(readme.includes("[MIT License](LICENSE)"), "README links the license");
});

test("printable comparison sheet is present and print-ready", async () => {
  assert.ok(exists("comparison.html"), "comparison.html exists");
  assert.ok(exists("freebies/comparison-sheet.md"), "comparison Markdown exists");

  const comparison = await read("comparison.html");
  const css = await read("assets/styles.css");
  const markdown = await read("freebies/comparison-sheet.md");

  assert.ok(comparison.includes("<table"), "comparison has a table");
  assert.ok(comparison.includes("Quick comparison"), "comparison has a quick table");
  assert.ok(comparison.includes("Accessibility"), "comparison includes accessibility");
  assert.ok(comparison.includes("@page"), "comparison sets a print page size");
  assert.ok(comparison.includes("landscape"), "comparison prints in landscape");
  assert.ok(css.includes("@media print"), "styles include print rules");
  assert.ok(markdown.includes("Printable Comparison Sheet"), "Markdown comparison is titled");

  for (const resource of data.resources) {
    assert.ok(comparison.includes(resource.name), `comparison.html includes ${resource.name}`);
  }
});

test("maintenance checklist is complete and published in both formats", async () => {
  assert.ok(checklist.items.length >= 8, "at least eight checklist items");
  for (const item of checklist.items) {
    assert.ok(item.task.length > 10, "checklist item has a task");
    assert.ok(item.why.length > 10, "checklist item explains why");
  }

  const markdown = await read("freebies/maintenance-checklist.md");
  const html = await read("maintenance.html");
  assert.ok(markdown.includes("- [ ]"), "Markdown checklist has checkboxes");
  assert.ok(html.includes('class="checklist"'), "HTML checklist has checklist styling");

  for (const item of checklist.items) {
    assert.ok(markdown.includes(item.task), `Markdown includes: ${item.task}`);
    assert.ok(html.includes(item.task), `HTML includes: ${item.task}`);
  }
});

test("generated HTML has unique element ids", async () => {
  for (const file of htmlFiles) {
    const text = await read(file);
    const ids = [...text.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(new Set(ids).size, ids.length, `${file} has unique ids`);
  }
});

test("generated pages exist, are nonempty, and include the directory data", async () => {
  const generated = [
    "index.html",
    "truly-free.html",
    "comparison.html",
    "maintenance.html",
    "guides/index.html",
    "freebies/index.md",
    "freebies/truly-free.md",
    "freebies/comparison-sheet.md",
    "freebies/maintenance-checklist.md",
    ...data.categories.map((category) => `freebies/${category.id}.md`),
    ...data.categories.map((category) => `freebies/${category.id}.html`).filter((file) => exists(file)),
    ...guideFiles.map((file) => `guides/${file.replace(/\.md$/, ".html")}`),
  ];

  for (const file of generated) {
    assert.ok(exists(file), `${file} exists`);
    const text = await read(file);
    assert.ok(text.length > 500, `${file} is not empty`);
  }

  const index = await read("index.html");
  for (const category of data.categories) {
    assert.ok(index.includes(category.name), `index includes ${category.name}`);
  }
  for (const resource of data.resources) {
    assert.ok(index.includes(resource.name), `index includes ${resource.name}`);
  }
});

test("generated HTML has no remote scripts or tracking", async () => {
  for (const file of htmlFiles) {
    const text = await read(file);
    assert.ok(!/<script/i.test(text), `${file} has no script tags`);
    assert.ok(!/google-analytics|googletagmanager|facebook\.net|doubleclick/i.test(text), `${file} has no trackers`);
  }
});
