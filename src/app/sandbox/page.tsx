import { CodeBlock } from "@/components/CodeBlock";
import { docMeta } from "@/lib/metadata";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = docMeta({
  title: "Sandbox (test mode) for the speech-to-text API",
  description:
    "The sandbox (test mode): production's endpoints at test-api.speechrevolutions.com, a public test key, no account and no cost. It returns example transcripts.",
});

const TEST = "https://test-api.speechrevolutions.com";
const KEY = "stt_test_example";
const SAMPLE = "https://docs.speechrevolutions.com/samples/diamond-necklace.mp3";

/*
 * /sandbox is where agents and scanners look for a sandbox. The full guide is /test-api; this page
 * says what the sandbox is and how to make a first call. Both commands were run against it.
 */
export default function SandboxPage() {
  return (
    <>
      <h1>Sandbox</h1>
      <p>
        Try every endpoint without an account. The sandbox (test mode) at <code>{TEST}</code> has
        the same endpoints and response shapes as production, takes the public key{" "}
        <code>{KEY}</code>, and costs nothing. It does not process your audio: every job returns
        the same example transcript, in the format you ask for.
      </p>

      <h2>First call</h2>
      <p>From the command line, with nothing to install but Node:</p>
      <CodeBlock language="bash" code={`npx speechrevolutions transcribe ${SAMPLE} --sandbox`} />
      <p>Or with curl:</p>
      <CodeBlock
        language="bash"
        code={`curl -s ${TEST}/api/v1/upload \\
  -H "X-API-Key: ${KEY}" \\
  -H "Content-Type: application/json" \\
  -d '{"audio_url": "${SAMPLE}", "output_type": "json"}'`}
      />

      <h2>Switch an SDK to the sandbox</h2>
      <CodeBlock
        language="bash"
        code={`export SPEECHREVOLUTIONS_BASE_URL="${TEST}"
export SPEECHREVOLUTIONS_API_KEY="${KEY}"`}
      />
      <p>
        Any key starting with <code>stt_test_</code> works there, and live keys are refused, so a
        production key never ends up in test traffic.
      </p>

      <h2>Next steps</h2>
      <ul>
        <li>
          <Link href="/test-api">Test API guide</Link>: what matches production, what differs, and
          how to test failures.
        </li>
        <li>
          <Link href="/getting-started">Quickstart</Link>: your first real transcript.
        </li>
        <li>
          <Link href="/authentication">Authentication</Link>: get a production key.
        </li>
      </ul>
    </>
  );
}
