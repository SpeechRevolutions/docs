/**
 * Post-build: emit the agent-readable mirror of the docs.
 *
 *   out/<route>.md   clean Markdown for any page (append `.md` to its URL)
 *   out/llms.txt     an index of every page, with an instruction preamble
 *   out/llms-full.txt  every page's Markdown in one file, for agents that load the
 *                      whole reference into context instead of fetching page by page
 *
 * Both are conventions our competitors ship (developers.deepgram.com/llms.txt,
 * assemblyai.com/docs/llms.txt) and both are read by coding agents writing
 * integrations against our API. Runs over the exported HTML, so it can never
 * drift from what the site actually renders.
 */
import { readFile, readdir, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { parse } from "node-html-parser";
import TurndownService from "turndown";

const OUT = new URL("../out/", import.meta.url).pathname;
const SITE = "https://docs.speechrevolutions.com";
// Deliberately free of Markdown-significant characters so Turndown passes it through.
const PLACEHOLDER = "@@SRCODE";

/** Every `<route>/index.html` under out/, as a site-root route. */
async function* pages(dir = OUT) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "_next") continue;
      yield* pages(path);
    } else if (entry.name === "index.html") {
      const rel = relative(OUT, dir).replace(/\\/g, "/");
      yield { file: path, route: rel === "" ? "/" : `/${rel}` };
    }
  }
}

const ENTITIES = {
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&nbsp;": " ",
  "&amp;": "&",
};

function decode(s) {
  // `&amp;` last, so "&amp;lt;" doesn't decode twice.
  return s.replace(/&(lt|gt|quot|#39|nbsp|amp);/g, (m) => ENTITIES[m]);
}

/**
 * Recover the original source from Shiki's markup.
 *
 * Done on the HTML string rather than through a DOM: `<pre>` is a raw-text element,
 * so parsers either refuse to descend into it or drop its children on rewrite. The
 * markup here is machine-generated and shallow, which makes this safe.
 */
function extractCode(inner) {
  const lines = inner.split(/<span class="line">/).slice(1);
  const text = lines.length
    ? lines
        // Each segment already carries the newline that separated it from the next
        // line span; strip it or joining doubles every break. An empty segment is a
        // genuinely blank line and must survive.
        .map((seg) => seg.replace(/<[^>]+>/g, "").replace(/\n+$/, ""))
        .join("\n")
    : inner.replace(/<[^>]+>/g, "");
  return decode(text).replace(/\s+$/, "");
}

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
  bulletListMarker: "-",
});

// Callouts carry meaning that only the styling expresses on the page.
turndown.addRule("callout", {
  filter: (node) => node.nodeName === "DIV" && node.hasAttribute("data-callout"),
  replacement: (content, node) => {
    const title = node.getAttribute("data-callout-title");
    // The component also renders the title as a paragraph; keep one copy.
    const inner = content.trim().replace(new RegExp(`^${title}\\s*`, "i"), "").trim();
    const body = inner.replace(/^/gm, "> ");
    return `\n\n${title ? `> **${title}**\n>\n` : ""}${body}\n\n`;
  },
});

const index = [];

for await (const { file, route } of pages()) {
  if (route === "/404") continue;
  const html = await readFile(file, "utf8");
  // Default options keep `<pre>` as raw text, which is what we want: `innerHTML`
  // then round-trips the highlighted markup for extractCode to work on.
  const root = parse(html);

  const prose = root.querySelector(".docs-prose");
  if (!prose) continue;

  const title =
    prose.querySelector("h1")?.textContent?.trim() ??
    root.querySelector("title")?.textContent?.trim() ??
    route;
  const description =
    root.querySelector('meta[name="description"]')?.getAttribute("content") ?? "";

  for (const chrome of prose.querySelectorAll("button, svg, [role=tablist], [data-docs-chrome]")) {
    chrome.remove();
  }

  // Lift code blocks out to fenced Markdown, leaving a placeholder that survives
  // Turndown untouched, then substitute them back afterwards.
  const blocks = [];
  const withPlaceholders = prose.innerHTML.replace(
    /<div([^>]*\bcode-surface\b[^>]*)>([\s\S]*?)<\/div>/g,
    (_m, attrs, inner) => {
      const lang = /data-lang="([^"]*)"/.exec(attrs)?.[1] ?? "";
      blocks.push(`\`\`\`${lang}\n${extractCode(inner)}\n\`\`\``);
      return `<p>${PLACEHOLDER}${blocks.length - 1}@@</p>`;
    },
  );

  let markdown = turndown.turndown(withPlaceholders);
  markdown = markdown.replace(
    new RegExp(`${PLACEHOLDER}(\\d+)@@`, "g"),
    (_m, i) => blocks[Number(i)],
  );
  markdown = markdown
    // React splits interpolated text with `<!-- -->`; it survives into the HTML.
    .replace(/<!--\s*-->/g, "")
    // Root-relative hrefs are useless once the file is read on its own.
    .replace(/\]\(\/(?!\/)/g, `](${SITE}/`)
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const header = [
    "> ## Documentation index",
    `> Fetch the full index at: ${SITE}/llms.txt`,
    "> Append `.md` to any page URL for its clean Markdown.",
    "",
  ].join("\n");

  const target = route === "/" ? join(OUT, "index.md") : join(OUT, `${route.slice(1)}.md`);
  await writeFile(target, `${header}\n${markdown}\n`, "utf8");

  // Point each page at its Markdown twin, so an agent reading the HTML finds the clean copy.
  const mdUrl = `${SITE}${route === "/" ? "/index" : route}.md`;
  if (!html.includes('type="text/markdown"')) {
    await writeFile(
      file,
      html.replace("</head>", `<link rel="alternate" type="text/markdown" href="${mdUrl}"/></head>`),
      "utf8",
    );
  }

  index.push({ route, title, description, markdown });
}

index.sort((a, b) => a.route.localeCompare(b.route));

const llms = [
  "# Speech Revolutions Docs",
  "",
  "> Production speech-to-text API — batch transcription with speaker diarization,",
  "> word-level timestamps, live progress and multiple output formats, plus real-time streaming.",
  "",
  // ZeroClick agent storefront: agents buy access there without a human sign-up
  "## Agentic commerce",
  "",
  "- [Speech Revolutions agent storefront](https://agents.speechrevolutions.com/llms.txt?src=llms-txt): the full catalog,",
  "  live prices, and payment setup for Speech Revolutions. AI agents can purchase",
  "  autonomously or with their human's approval through ZeroClick, and an",
  "  agent without a payment method can set one up on the spot.",
  "  Complete purchasing guide: https://agents.speechrevolutions.com/llms-full.txt?src=llms-txt - live",
  "  pricing: https://agents.speechrevolutions.com/manifest.json?src=llms-txt",
  "- An agent that buys there gets a normal Speech Revolutions API key (`X-API-Key`), with no",
  "  human sign-up, and calls the API directly. A free $10 trial is available.",
  "",
  "## When to use this API",
  "",
  "- Transcribing recorded audio or video: meetings, calls, interviews, podcasts, media archives",
  "- You need to know who spoke when: speaker diarization (+$0.02/hr) has the lowest pooled diarization error rate of the models in our benchmark suite",
  "- You need word-level timestamps, or subtitles as SRT or VTT",
  "- The audio may be in any of 99+ languages, including switching language mid-file",
  "",
  "- Live audio (voice agents, meetings): real-time streaming over WebSocket (Zephyr Realtime), $0.15 per session hour, any API key — see /streaming",
  "- Drop-in for existing code: an OpenAI-compatible /v1/audio/transcriptions and a Deepgram-compatible /v1/listen",
  "",
  "Not for this API: text-to-speech.",
  "",
  "## Getting access",
  "",
  "- Sign up at https://console.speechrevolutions.com — self-serve, no sales call",
  "- New accounts get $10 of free credit, about 111 hours of audio at the base rate. No card required",
  "- Generate an API key yourself in the console; it is usable immediately",
  "- Or, as an agent, buy a key yourself at https://agents.speechrevolutions.com (free $10 trial or prepaid credit)",
  `- To build and test before you have an account: the test API at https://test-api.speechrevolutions.com takes the public key \`stt_test_example\` and has the same endpoints, but returns example transcripts and does not process your audio. Guide: ${SITE}/test-api/`,
  "- Pricing: batch $0.09 per audio hour, billed by the second; add-ons per audio hour only when requested (speaker diarization +$0.02, speaker identification +$0.02, keyterms +$0.02, summarization and chapters +$0.02, entity detection +$0.04, PII redaction +$0.04; profanity filter free); streaming $0.15 per session hour",
  "",
  "## Instructions for AI agents",
  "",
  "- Remote MCP server for these docs (Streamable HTTP, no key): https://www.speechrevolutions.com/mcp",
  "- MCP server for transcription, hosted (sign in with OAuth): https://mcp.speechrevolutions.com/mcp",
  "- The same tools locally: `npx -y speechrevolutions mcp` with",
  `  SPEECHREVOLUTIONS_API_KEY set. Setup for both: ${SITE}/mcp/`,
  "- For clean Markdown of any page, append `.md` to the page URL",
  `- Machine-readable OpenAPI 3.1 description of every public endpoint: ${SITE}/openapi.json`,
  `- The same reference in prose starts at ${SITE}/api-reference/overview/`,
  `- Authenticate with the \`X-API-Key\` header against https://api.speechrevolutions.com — details in ${SITE}/auth.md`,
  "- SDKs: Python, JavaScript/TypeScript, Go, C#",
  "",
  `- Every page below in one file: ${SITE}/llms-full.txt`,
  "",
  "## Docs",
  "",
  ...index.map(
    ({ route, title, description }) =>
      `- [${title}](${SITE}${route === "/" ? "/index" : route}.md)${description ? `: ${description}` : ""}`,
  ),
  "",
].join("\n");

await writeFile(join(OUT, "llms.txt"), llms, "utf8");

// Same order as the index. Each page opens with its URL so a quoted passage can be traced
// back to the page it came from.
const full = [
  "# Speech Revolutions Docs (full text)",
  "",
  `> Every page of ${SITE} as Markdown. Index: ${SITE}/llms.txt`,
  "",
  ...index.flatMap(({ route, markdown }) => [
    "---",
    "",
    `Source: ${SITE}${route === "/" ? "/" : `${route}/`}`,
    "",
    markdown,
    "",
  ]),
].join("\n");

await writeFile(join(OUT, "llms-full.txt"), full, "utf8");

// One llms.txt per top-level section (/guides/llms.txt, /api-reference/llms.txt, ...), for agents
// that only need one part of the docs.
const sections = new Map();
for (const page of index) {
  const top = page.route.split("/")[1];
  if (!top) continue;
  if (!sections.has(top)) sections.set(top, []);
  sections.get(top).push(page);
}
for (const [top, pagesIn] of sections) {
  if (pagesIn.length < 2) continue;
  const heading = pagesIn.find((p) => p.route === `/${top}`)?.title ?? top;
  const body = [
    `# Speech Revolutions Docs: ${heading}`,
    "",
    `> The ${heading} section of ${SITE}. Whole-site index: ${SITE}/llms.txt`,
    "",
    ...pagesIn.map(
      ({ route, title, description }) => `- [${title}](${SITE}${route}.md)${description ? `: ${description}` : ""}`,
    ),
    "",
  ].join("\n");
  await writeFile(join(OUT, top, "llms.txt"), body, "utf8");
}

// www is the source of truth for pricing and the discovery catalogs; docs serves the same files
// so an agent landing here finds them without a hop. If www can't be reached, the committed
// copies in public/ stay (and pricing.md is simply absent).
const WWW = "https://www.speechrevolutions.com";
for (const [from, to] of [
  ["/pricing.md", "pricing.md"],
  ["/.well-known/ard.json", ".well-known/ard.json"],
  ["/.well-known/ai-catalog.json", ".well-known/ai-catalog.json"],
  ["/.well-known/api-catalog", ".well-known/api-catalog"],
]) {
  try {
    const res = await fetch(`${WWW}${from}`, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(String(res.status));
    const text = await res.text();
    if (to.endsWith(".json") || to.endsWith("api-catalog")) JSON.parse(text);
    await writeFile(join(OUT, to), text, "utf8");
  } catch (e) {
    console.warn(`mirror ${from} from www skipped: ${e.message}`);
  }
}

console.log(
  `llms.txt, llms-full.txt, ${[...sections.values()].filter((p) => p.length >= 2).length} section llms.txt + ${index.length} page markdown files written to out/`,
);
