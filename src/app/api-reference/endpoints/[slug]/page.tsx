import { EndpointPage } from "@/components/api/EndpointPage";
import { ENDPOINTS, endpointBySlug } from "@/lib/openapi";
import { docMeta } from "@/lib/metadata";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

/* One page per operation in public/openapi.json, generated at build time. */

export const dynamicParams = false;

export function generateStaticParams() {
  return ENDPOINTS.map((e) => ({ slug: e.slug }));
}

// The layout's title template appends this.
const TEMPLATE_SUFFIX = " · Speech Revolutions Docs";

type Props = { params: Promise<{ slug: string }> };

/** Cut to what a results page shows (about 155 characters): at a sentence end if one fits, else a word. */
function fitSnippet(text: string, max = 155): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const sentence = cut.lastIndexOf(". ");
  if (sentence >= 100) return cut.slice(0, sentence + 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:]$/, "")}…`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = endpointBySlug((await params).slug);
  if (!e) return {};
  // Fall back to the summary so every page has a meta description.
  const lead = e.description.split("\n")[0].trim() || e.summary;
  /*
   * The method and path are what a developer searches for, but with the summary and the
   * brand template they ran to 65-98 characters, and a result shows about 60. Keep them when
   * the whole title fits; otherwise the summary alone, which the page's own H1 repeats.
   */
  const full = `${e.summary} — ${e.method} ${e.path}`;
  const title =
    `${full}${TEMPLATE_SUFFIX}`.length <= 65
      ? full
      : `${e.summary}${TEMPLATE_SUFFIX}`.length <= 65
        ? e.summary
        : { absolute: e.summary };
  // A lead like "Rate limit: 30 requests per minute." says nothing about the endpoint, so
  // short ones are prefixed with what the operation is.
  const description =
    lead.length < 110 ? `${e.summary}: ${e.method} ${e.path}. ${lead}` : lead;
  return docMeta({
    title,
    description: fitSnippet(description.replace(/`/g, "")),
  });
}

export default async function Page({ params }: Props) {
  const e = endpointBySlug((await params).slug);
  if (!e) notFound();
  return <EndpointPage endpoint={e} />;
}
