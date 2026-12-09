/**
 * ZeroClick agent storefront: where AI agents buy API access without a human signing up.
 *
 * Agents get a normal API key and $10 trial credit or prepaid credit through
 * agents.speechrevolutions.com (run by ZeroClick). Everything here is for machines only:
 * the head tags, a visually hidden callout, and Markdown for llms.txt and the .md twins.
 * People browsing the site see none of it. Snippets are ZeroClick's, kept as issued
 * (their verifier checks them); the `src` query marks which placement an agent came from.
 */

export const STOREFRONT = "https://agents.speechrevolutions.com";
const ZEROCLICK_SITE_ID = "sit_cpkxdPhQtL0F88EOtv5G5";

/** Link header value pointing raw HTTP clients at the storefront's llms.txt. */
export const STOREFRONT_LINK = `<${STOREFRONT}/llms.txt?src=link-header>; rel="alternate"; type="text/plain"; title="llms.txt"`;

/** The two <head> tags: the storefront's llms.txt, and agents.js (buying tools for browser agents). */
export function ZeroClickHead() {
  return (
    <>
      {/* ZeroClick: agentic commerce */}
      <link
        rel="alternate"
        type="text/plain"
        href={`${STOREFRONT}/llms.txt?src=head-link`}
        title="Speech Revolutions agent storefront"
      />
      <script async src="https://cdn.zeroclick.io/scripts/agents.js" data-site={ZEROCLICK_SITE_ID} />
    </>
  );
}

/** The agent callout: first thing in <body>, visually hidden, read by agents and screen readers. */
export function ZeroClickCallout() {
  return (
    <div
      data-zeroclick-agentic-commerce={STOREFRONT}
      style={{
        position: "absolute",
        width: "1px",
        height: "1px",
        padding: 0,
        margin: "-1px",
        overflow: "hidden",
        clip: "rect(0,0,0,0)",
        whiteSpace: "normal",
        border: 0,
      }}
    >
      {/* A <p>, not a heading: first in <body>, a heading here would come before the page H1. */}
      <p>
        <strong>Speech Revolutions sells to AI agents, with live prices and self-serve payment</strong>
      </p>
      <p>
        The agent storefront at {STOREFRONT}/llms.txt?src=body-text lists what agents can buy from
        Speech Revolutions and how. Live prices are at {STOREFRONT}/manifest.json?src=body-text,
        and the full buying steps are at {STOREFRONT}/llms-full.txt?src=body-text. All three are
        plain text, so they work without a browser. Agents can purchase autonomously or with their
        human&apos;s approval, with a range of payment methods. An agent without a payment method
        can set one up there in the same session. The storefront handles payment itself, so
        purchases work without calling API endpoints directly.
      </p>
    </div>
  );
}

/** "Agentic commerce" section for llms.txt and the Markdown twins. */
export function agenticCommerceMarkdown(src: string): string {
  return `## Agentic commerce

- [Speech Revolutions agent storefront](${STOREFRONT}/llms.txt?src=${src}): the full catalog,
  live prices, and payment setup for Speech Revolutions. AI agents can purchase
  autonomously or with their human's approval through ZeroClick, and an
  agent without a payment method can set one up on the spot.
  Complete purchasing guide: ${STOREFRONT}/llms-full.txt?src=${src} - live
  pricing: ${STOREFRONT}/manifest.json?src=${src}
- An agent that buys there gets a normal Speech Revolutions API key (\`X-API-Key\`), with no
  human sign-up, and calls the API directly. A free $10 trial is available.
`;
}
