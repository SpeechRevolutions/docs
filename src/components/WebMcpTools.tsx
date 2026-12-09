"use client";

import { ENDPOINT_NAV, NAV } from "@/content/navigation";
import { ADD_ONS, LIMITS, PRICING, RATE_LIMITS, SITE } from "@/lib/constants";
import { useEffect } from "react";

/**
 * WebMCP tools: actions a browser agent (Chrome's built-in agent, ChatGPT's desktop browser)
 * can call on a docs page instead of reading and clicking through it.
 *
 * All read-only, built from the same constants and navigation the pages render. Mirrors
 * landing/src/components/agent/WebMcpTools.tsx; these are the docs-shaped questions: search,
 * endpoints, limits, prices.
 *
 * Registered with document.modelContext.registerTool() (the WebMCP draft's API), with
 * navigator.modelContext as the compatibility fallback. Without either, this does nothing.
 */

type ToolResult = { content: { type: "text"; text: string }[] };
type Tool = {
  name: string;
  title?: string;
  description: string;
  inputSchema: object;
  annotations?: { readOnlyHint?: boolean };
  execute: (input: Record<string, unknown>) => Promise<ToolResult>;
};
type ModelContext = {
  registerTool?: (tool: Tool) => unknown;
  unregisterTool?: (name: string) => void;
};
type Pagefind = {
  init?: () => Promise<void>;
  search: (q: string) => Promise<{
    results: { data: () => Promise<{ url: string; excerpt: string; meta?: { title?: string } }> }[];
  }>;
};

const DOCS = `https://${SITE.docsDomain}`;
const text = (t: string): ToolResult => ({ content: [{ type: "text", text: t }] });
const strip = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

// Every docs page the sidebar lists, for a title match when the search index is unavailable.
const PAGES = NAV.flatMap((s) => s.items.map((i) => ({ title: i.title, section: s.title, href: i.href })));

// The Pagefind index only exists in a production build (it is generated over out/).
let pagefind: Promise<Pagefind | null> | null = null;
function loadPagefind(): Promise<Pagefind | null> {
  pagefind ??= (async () => {
    try {
      const path = "/pagefind/pagefind.js";
      const mod = (await import(/* webpackIgnore: true */ path)) as Pagefind;
      await mod.init?.();
      return mod;
    } catch {
      return null;
    }
  })();
  return pagefind;
}

const TOOLS: Tool[] = [
  {
    name: "search_docs",
    title: "Search the docs",
    description:
      "Full-text search of the Speech Revolutions API docs. Returns up to 5 matching pages with a link and an excerpt, e.g. 'webhooks', 'speaker labels', 'SRT output'.",
    inputSchema: {
      type: "object",
      properties: { query: { type: "string", description: "What to search for." } },
      required: ["query"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true },
    execute: async (input) => {
      const query = String(input.query ?? "").trim();
      if (!query) return text("Give a query, e.g. 'webhooks'.");
      const pf = await loadPagefind();
      if (pf) {
        const { results } = await pf.search(query);
        const top = await Promise.all(results.slice(0, 5).map((r) => r.data()));
        if (top.length) {
          return text(top.map((r) => `${r.meta?.title ?? r.url}: ${DOCS}${r.url}\n  ${strip(r.excerpt)}`).join("\n"));
        }
      }
      // No index (or no hits): match page titles instead.
      const q = query.toLowerCase();
      const hits = PAGES.filter((p) => `${p.title} ${p.section}`.toLowerCase().includes(q)).slice(0, 5);
      return text(
        hits.length
          ? hits.map((p) => `${p.title} (${p.section}): ${DOCS}${p.href}/`).join("\n")
          : `No match for "${query}". Full index: ${DOCS}/llms.txt`,
      );
    },
  },
  {
    name: "list_api_endpoints",
    title: "List API endpoints",
    description: "Every REST endpoint of the Speech Revolutions API with its HTTP method and reference page, plus the OpenAPI spec URL.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
    execute: async () =>
      text(
        `Base URL: ${SITE.apiBase}. Auth: X-API-Key header (${DOCS}/authentication/). OpenAPI 3.1: ${DOCS}/openapi.json\n` +
          ENDPOINT_NAV.map((e) => `${e.method} — ${e.title}: ${DOCS}${e.href}/`).join("\n") +
          `\nFiles over ${LIMITS.apiUploadMax} upload through the SDKs (up to ${LIMITS.sdkUploadMax}): ${DOCS}/api-reference/upload/`,
      ),
  },
  {
    name: "get_limits",
    title: "Get API limits",
    description: "Speech Revolutions API limits: per-key rate limits, maximum upload sizes, job deadline and data retention.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
    execute: async () =>
      text(
        `Rate limits per API key: ${RATE_LIMITS.map((r) => `${r.endpoint} ${r.perMinute}/min`).join("; ")}. ` +
          `Uploads: ${LIMITS.apiUploadMax} on POST /api/v1/transcribe, ${LIMITS.sdkUploadMax} through the SDK upload path. ` +
          `Uploaded audio is deleted within ${LIMITS.dataRetentionMinutes} minutes of job completion. Details: ${DOCS}/api-reference/overview/`,
      ),
  },
  {
    name: "get_pricing",
    title: "Get pricing",
    description: "Speech Revolutions pricing: batch price per audio hour, add-on prices, streaming price and free signup credit.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
    execute: async () =>
      text(
        `Batch: $${PRICING.standardPerHour.toFixed(2)} per audio hour, billed by the second. ` +
          `Add-ons per audio hour: ${ADD_ONS.map((a) => `${a.name} (${a.option}) ${a.perHour ? `+$${a.perHour.toFixed(2)}` : "free"}`).join(", ")}. ` +
          `Real-time streaming: $${PRICING.streamingPerHour.toFixed(2)} per session hour. ` +
          `$${PRICING.signupCredit} free credit on signup, no card: ${SITE.consoleUrl}/signup. Pricing page: ${SITE.landingUrl}/pricing`,
      ),
  },
  {
    name: "estimate_cost",
    title: "Estimate cost",
    description: "Estimate what transcribing a given amount of audio costs, optionally with add-ons such as speaker_labels or redact_pii.",
    inputSchema: {
      type: "object",
      properties: {
        hours: { type: "number", minimum: 0, description: "Hours of audio." },
        minutes: { type: "number", minimum: 0, description: "Minutes of audio (added to hours)." },
        add_ons: {
          type: "array",
          items: { type: "string", enum: ADD_ONS.map((a) => a.option) },
          description: "Request options that carry a charge, e.g. speaker_labels.",
        },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true },
    execute: async (input) => {
      const minutes = (Number(input.hours) || 0) * 60 + (Number(input.minutes) || 0);
      const chosen = Array.isArray(input.add_ons) ? input.add_ons.map(String) : [];
      const extra = ADD_ONS.filter((a) => chosen.includes(a.option)).reduce((s, a) => s + a.perHour, 0);
      const rate = PRICING.standardPerHour + extra;
      const cost = (minutes / 60) * rate;
      return text(
        `${minutes.toLocaleString("en-US")} minutes of audio costs $${cost.toFixed(2)} at $${rate.toFixed(2)}/hour` +
          (chosen.length ? ` (base plus ${chosen.join(", ")}).` : " (base rate, no add-ons).") +
          (cost <= PRICING.signupCredit ? ` That fits inside the $${PRICING.signupCredit} free signup credit.` : ""),
      );
    },
  },
];

export function WebMcpTools() {
  useEffect(() => {
    const ctx =
      (document as unknown as { modelContext?: ModelContext }).modelContext ??
      (navigator as unknown as { modelContext?: ModelContext }).modelContext;
    if (!ctx?.registerTool) return;
    const handles: unknown[] = [];
    for (const tool of TOOLS) {
      try {
        handles.push(ctx.registerTool(tool));
      } catch {
        // Already registered (fast refresh) or rejected: the page works either way.
      }
    }
    return () => {
      for (const [i, h] of handles.entries()) {
        try {
          if (h && typeof (h as { unregister?: () => void }).unregister === "function") {
            (h as { unregister: () => void }).unregister();
          } else {
            ctx.unregisterTool?.(TOOLS[i].name);
          }
        } catch {}
      }
    };
  }, []);
  return null;
}
