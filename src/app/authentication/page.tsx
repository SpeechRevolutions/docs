import { CodeBlock } from "@/components/CodeBlock";
import { CodeTabs } from "@/components/CodeTabs";
import { Callout } from "@/components/DocsUI";
import { SITE } from "@/lib/constants";
import { docMeta } from "@/lib/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = docMeta({
  title: "API keys and authentication",
  description:
    "Create an API key in the console and set SPEECHREVOLUTIONS_API_KEY; the SDKs read it automatically. Send it as X-API-Key or a Bearer token over HTTP.",
});

export default function AuthPage() {
  return (
    <>
      <h1>Authentication</h1>
      <p>
        Create an API key in the{" "}
        <a href={`${SITE.consoleUrl}/api-keys`} target="_blank" rel="noopener noreferrer">
          console
        </a>{" "}
        and set it as <code>SPEECHREVOLUTIONS_API_KEY</code>. The SDKs read it automatically.
      </p>

      <CodeBlock language="bash" code={`export SPEECHREVOLUTIONS_API_KEY="stt_…"`} />

      <p>
        Every SDK reads the key from the environment, or you can pass it explicitly:
      </p>
      <CodeTabs
        tabs={[
          {
            label: "Python",
            language: "python",
            code: `from speechrevolutions import SpeechRevolutions

client = SpeechRevolutions()                   # reads SPEECHREVOLUTIONS_API_KEY
client = SpeechRevolutions(api_key="stt_…")   # or pass it`,
          },
          {
            label: "JavaScript",
            language: "ts",
            code: `import { SpeechRevolutions } from "speechrevolutions";

const client = new SpeechRevolutions();                     // reads SPEECHREVOLUTIONS_API_KEY
const other = new SpeechRevolutions({ apiKey: "stt_…" });   // or pass it`,
          },
          {
            label: "Go",
            language: "go",
            code: `client, err := stt.NewClient("")       // reads SPEECHREVOLUTIONS_API_KEY
client, err = stt.NewClient("stt_…")    // or pass it`,
          },
          {
            label: "C#",
            language: "csharp",
            code: `using var client = new SpeechRevolutionsClient();          // reads SPEECHREVOLUTIONS_API_KEY
using var other = new SpeechRevolutionsClient("stt_…");    // or pass it`,
          },
        ]}
      />
      <p>
        To point a client at a different host, such as staging, set{" "}
        <code>SPEECHREVOLUTIONS_BASE_URL</code>.
      </p>

      <h2>Call the API directly</h2>
      <p>
        Without an SDK, send the key in the <code>X-API-Key</code> header:
      </p>
      <CodeBlock
        language="bash"
        code={`curl -N -X POST "${SITE.apiBase}/api/v1/transcribe" \\
  -H "X-API-Key: $SPEECHREVOLUTIONS_API_KEY" \\
  --data-binary @sample.mp3`}
      />

      <h2>Errors</h2>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Status</th>
              <th>Meaning</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>401</code>
              </td>
              <td>Invalid or revoked API key</td>
            </tr>
            <tr>
              <td>
                <code>422</code>
              </td>
              <td>
                The <code>X-API-Key</code> header is missing entirely
              </td>
            </tr>
            <tr>
              <td>
                <code>429</code>
              </td>
              <td>Rate limit exceeded</td>
            </tr>
            <tr>
              <td>
                <code>403</code> with an HTML body
              </td>
              <td>
                Refused at the edge before the key was read. This is not a bad key (that is{" "}
                <code>401</code>). The usual causes are too many requests from one IP address
                (more than 2,000 in 5 minutes, across all keys and endpoints; wait a few minutes),
                a missing <code>User-Agent</code> header, or a <code>callback_url</code> or audio
                URL that is not a public address. A request with no <code>User-Agent</code> is
                accepted on five routes only (<code>/api/v1/transcribe</code>,{" "}
                <code>/api/v1/stream</code>, <code>/v1/audio/transcriptions</code>,{" "}
                <code>/v1/listen</code> and <code>/v1/vapi</code>) and refused on every other.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <Callout title="Keep keys server-side" tone="warn">
        <p>
          Never ship API keys in browser or mobile clients. Proxy through your
          backend, or use the console demo flows for public demos.
        </p>
      </Callout>
    </>
  );
}
