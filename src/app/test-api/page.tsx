import { CodeBlock } from "@/components/CodeBlock";
import { CodeTabs } from "@/components/CodeTabs";
import { Callout } from "@/components/DocsUI";
import { SITE } from "@/lib/constants";
import { docMeta } from "@/lib/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = docMeta({
  title: "Test API: build without an account",
  description:
    "Build and test an integration without an account: the same endpoints as production, a public test key, and example transcripts. It does not process your audio.",
});

const TEST = "https://test-api.speechrevolutions.com";
const KEY = "stt_test_example";
const SAMPLE = "https://docs.speechrevolutions.com/samples/diamond-necklace.mp3";

export default function TestApiPage() {
  return (
    <>
      <h1>Test API</h1>
      <p>
        Build and test your integration before you have an account: the test API has the same
        endpoints and response shapes as production, takes a public key, and costs nothing.
      </p>

      <Callout tone="info" title="It returns example transcripts">
        The test API does not process your audio. Every job finishes with the same example: the
        real transcript of a 46-second public-domain reading (
        <a href={SAMPLE}>diamond-necklace.mp3</a>), in the output format you ask for. Use{" "}
        <a href={SITE.apiBase}>{SITE.apiBase}</a> for real transcripts.
      </Callout>

      <h2>Switch to test mode</h2>
      <p>
        Point the SDK at the test API with two environment variables. Nothing else in your code
        changes.
      </p>
      <CodeBlock
        language="bash"
        code={`export SPEECHREVOLUTIONS_BASE_URL="${TEST}"
export SPEECHREVOLUTIONS_API_KEY="${KEY}"`}
      />
      <p>
        Any key that starts with <code>stt_test_</code> works. Live keys are refused, so a
        production key can never end up in test traffic. Send the key as <code>X-API-Key</code>{" "}
        or <code>Authorization: Bearer</code>.
      </p>
      <CodeTabs
        tabs={[
          {
            label: "Python",
            language: "python",
            code: `from speechrevolutions import SpeechRevolutions

client = SpeechRevolutions()  # reads both variables
transcript = client.transcribe_url("${SAMPLE}")
print(transcript.text)`,
          },
          {
            label: "JavaScript",
            language: "javascript",
            code: `import { SpeechRevolutions } from "speechrevolutions";

const client = new SpeechRevolutions(); // reads both variables
const transcript = await client.transcribeUrl("${SAMPLE}");
console.log(transcript.text);`,
          },
          {
            label: "cURL",
            language: "bash",
            code: `curl -s ${TEST}/api/v1/upload \\
  -H "X-API-Key: ${KEY}" \\
  -H "Content-Type: application/json" \\
  -d '{"audio_url": "${SAMPLE}", "output_type": "json"}'`,
          },
        ]}
      />
      <p>The job is <code>processing</code> for 6 seconds, then <code>completed</code>:</p>
      <CodeBlock
        language="json"
        code={`{
  "job_id": "6b1b07b6-0010-8e0a-bbdf-2fff28b321e6",
  "status": "completed",
  "download_url": "${TEST}/api/v1/example-files/result/6b1b07b6-0010-8e0a-bbdf-2fff28b321e6.json",
  "llm_download_url": null,
  "failed_stage": null,
  "reason": null
}`}
      />

      <h2>What behaves like production</h2>
      <ul>
        <li>
          Creating jobs from a URL (<code>audio_url</code>) or by upload: the presigned{" "}
          <code>upload_url</code>, <code>/upload/complete</code>, and multipart create,
          complete and abort.
        </li>
        <li>
          Job status, <a href="/api-reference/jobs">progress streaming</a> (SSE, including{" "}
          <code>Last-Event-ID</code> resume), cancel, check-failed and delete.
        </li>
        <li>
          <a href="/api-reference/transcribe">
            <code>POST /api/v1/transcribe</code>
          </a>
          : send the bytes, get <code>accepted</code>, <code>progress</code>,{" "}
          <code>completed</code> and <code>transcript</code> events back.
        </li>
        <li>
          Every <code>output_type</code> (json, txt, srt, vtt, docx, pdf), with{" "}
          <code>speaker_labels</code> and <code>word_timestamps</code>, rendered by the same
          formatters as production.
        </li>
        <li>Error responses: 400 for invalid options, 401 for a missing key, 404 for an unknown job.</li>
      </ul>

      <h2>What differs</h2>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Behaviour</th>
              <th>Test API</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Transcript</td>
              <td>Always the example. Uploaded bytes are read and discarded.</td>
            </tr>
            <tr>
              <td>Timing</td>
              <td>Every job completes 6 seconds after it is created.</td>
            </tr>
            <tr>
              <td>History</td>
              <td>
                Nothing is stored. <code>GET /api/v1/jobs</code> lists three fixed example jobs;
                cancel and delete are acknowledged but do not change the job.
              </td>
            </tr>
            <tr>
              <td>Webhooks</td>
              <td>
                <code>callback_url</code> is accepted, but no webhook is sent.
              </td>
            </tr>
            <tr>
              <td>Billing</td>
              <td>None. Responses carry <code>X-Example-Transcript: true</code>.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Test your failure handling</h2>
      <p>
        Send <code>X-Example-Outcome: failed</code> when you create a job. It reports{" "}
        <code>processing</code>, then <code>failed</code> with a <code>failed_stage</code> and{" "}
        <code>reason</code>, and its progress stream ends with a <code>failed</code> event.
      </p>
      <CodeBlock
        language="bash"
        code={`curl -s ${TEST}/api/v1/upload \\
  -H "X-API-Key: ${KEY}" \\
  -H "X-Example-Outcome: failed" \\
  -H "Content-Type: application/json" \\
  -d '{"audio_url": "${SAMPLE}"}'`}
      />

      <h2>Next steps</h2>
      <ul>
        <li>
          <a href="/authentication">Create a live API key</a> and unset{" "}
          <code>SPEECHREVOLUTIONS_BASE_URL</code> for real transcripts.
        </li>
        <li>
          <a href="/getting-started">Quickstart</a>: the same calls against production.
        </li>
        <li>
          <a href="/api-reference">API reference</a>: every endpoint and field.
        </li>
      </ul>
    </>
  );
}
