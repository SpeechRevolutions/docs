import { docMeta } from "@/lib/metadata";
import { LIMITS, PRICING, SITE } from "@/lib/constants";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = docMeta({
  title: "Developer hub",
  description:
    "Everything to build on the Speech Revolutions API in one place: get an API key, the quickstart, API reference and OpenAPI spec, SDKs, the MCP server and the versioning policy.",
});

/*
 * One page that answers "where do I start, and where is everything": self-serve keys,
 * first call, reference, SDKs, agent surfaces. Every row links to a page that already
 * exists, so this page has nothing of its own to keep in step.
 */
const SECTIONS: { title: string; rows: { label: string; href: string; body: string }[] }[] = [
  {
    title: "Start",
    rows: [
      {
        label: "Create an account and API key",
        href: `${SITE.consoleUrl}/signup`,
        body: `Self-serve, no sales call. $${PRICING.signupCredit} of free credit, no card. Keys are created and revoked in the console.`,
      },
      { label: "Quickstart", href: "/getting-started/", body: "Your first transcript in under a minute, from Python, JavaScript, Go, C# or cURL." },
      { label: "Authentication", href: "/authentication/", body: "Send your key in the X-API-Key header." },
    ],
  },
  {
    title: "Reference",
    rows: [
      { label: "API reference", href: "/api-reference/overview/", body: "Base URL, limits, errors and every endpoint." },
      { label: "OpenAPI 3.1 spec", href: "/openapi.json", body: "The machine-readable description the reference pages are generated from." },
      { label: "Job lifecycle", href: "/api-reference/jobs/", body: "Submit, follow progress, fetch the result, cancel." },
      { label: "Uploading files", href: "/api-reference/upload/", body: `Up to ${LIMITS.apiUploadMax} in one request, up to ${LIMITS.sdkUploadMax} through an SDK.` },
      { label: "Versioning and deprecation", href: "/versioning/", body: "How the API is versioned and the notice you get before anything is removed." },
    ],
  },
  {
    title: "Build",
    rows: [
      { label: "SDKs", href: "/sdks/", body: "Python, JavaScript/TypeScript, Go and C#." },
      { label: "Terminal and cURL", href: "/guides/terminal/", body: "Transcribe from a shell with no SDK." },
      { label: "Webhooks", href: "/guides/webhooks/", body: "Get a POST when a job finishes instead of waiting on it." },
      { label: "Streaming", href: "/streaming/", body: "Real-time transcription over a WebSocket." },
    ],
  },
  {
    title: "For AI agents",
    rows: [
      { label: "MCP server", href: "/mcp/", body: "Connect Claude, Cursor or any MCP client to these docs." },
      { label: "llms.txt", href: "/llms.txt", body: "A plain-text index of every page. Append .md to any page URL for its Markdown." },
    ],
  },
];

export default function DevelopersPage() {
  return (
    <>
      <h1>Developer hub</h1>
      <p>
        Everything you need to build on the Speech Revolutions speech-to-text API. Sign up, create a
        key and make your first call yourself; nothing here needs a sales conversation.
      </p>
      {SECTIONS.map((s) => (
        <section key={s.title}>
          <h2>{s.title}</h2>
          <ul>
            {s.rows.map((r) => (
              <li key={r.href}>
                {r.href.startsWith("/") && !r.href.includes(".") ? (
                  <Link href={r.href}>{r.label}</Link>
                ) : (
                  <a href={r.href}>{r.label}</a>
                )}
                {" — "}
                {r.body}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
