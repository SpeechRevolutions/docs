import { DER_MODELS_WORD, RUN_ON, SUITE_BY_POOLED, pct1 } from "@/content/benchmarks";
import { CodeTabs } from "@/components/CodeTabs";
import { Callout } from "@/components/DocsUI";
import { LIMITS, SITE } from "@/lib/constants";
import { docMeta } from "@/lib/metadata";
import type { Metadata } from "next";
import Link from "next/link";

const [DER_OURS, DER_NEXT] = SUITE_BY_POOLED;


export const metadata: Metadata = docMeta({
  /*
   * Absolute, and not just "Introduction".
   *
   * The root layout's `title.template` applies to CHILD segments, not to the root segment's
   * own page — so while every other page rendered "API overview · Speech Revolutions Docs",
   * the docs home shipped a bare <title>Introduction</title>. That is the single most
   * valuable string on the most-linked page of the site, and it named neither the product
   * nor what it does.
   */
  title: {
    absolute: "Speech Revolutions Docs: speech-to-text API, SDKs and reference",
  },
  description:
    "Production speech-to-text for developers. Transcribe audio with speaker labels, word timestamps, and multiple output formats, via SDK or one terminal command.",
});

export default function DocsHomePage() {
  return (
    <>
      <h1>Speech Revolutions Docs</h1>
      <p>
        Production speech-to-text for developers. Transcribe audio with speaker
        labels, word timestamps, and multiple output formats — via SDK or a
        single terminal command.
      </p>

      <p>
        New here? Start with the{" "}
        <Link href="/getting-started">Quickstart</Link> to get your first
        transcript in under a minute, or pick your language:
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {[
          {
            href: "/sdks/python",
            title: "Python",
            body: "Sync and async clients, one-line transcribe.",
            install: "pip install speechrevolutions",
          },
          {
            href: "/sdks/javascript",
            title: "JavaScript",
            body: "TypeScript types, Node runtime.",
            install: "npm install speechrevolutions",
          },
          {
            href: "/sdks/go",
            title: "Go (Golang)",
            body: "Context-aware, cancellable on every call.",
            install: "go get github.com/speechrevolutions/speechrevolutions-go",
          },
          {
            href: "/sdks/csharp",
            title: "C#",
            body: "Async-first client targeting net8.0.",
            install: "dotnet add package SpeechRevolutions",
          },
        ].map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="flex min-w-0 flex-col rounded-lg border border-hairline/10 bg-surface-900 p-4 no-underline transition-colors hover:border-hairline/25 hover:no-underline"
          >
            <p className="!mt-0 text-[15px] font-medium text-fg">{card.title}</p>
            <p className="!mt-1 flex-1 text-sm !leading-6 text-zinc-400">{card.body}</p>
            <code className="mt-3 block truncate rounded bg-surface-950 px-2 py-1.5 font-mono text-xs text-zinc-400">
              {card.install}
            </code>
          </Link>
        ))}
      </div>

      <h2>Choose your path</h2>
      <p>
        Use an <strong>SDK</strong> for anything you build: apps, pipelines, batch jobs. The{" "}
        <strong>terminal</strong> path is for trying the API without installing anything.
      </p>

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Use case</th>
              <th>How</th>
              <th>Best for</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Apps, pipelines, batch</td>
              <td>
                <Link href="/sdks/python">SDK</Link> <code>transcribe()</code>
              </td>
              <td>Files up to {LIMITS.sdkUploadMax}, upload progress, retries, resumable wait</td>
            </tr>
            <tr>
              <td>Quick tests</td>
              <td>
                <code>curl</code> to <code>POST /api/v1/transcribe</code>
              </td>
              <td>Trying the API from a shell; up to {LIMITS.apiUploadMax} per file</td>
            </tr>
          </tbody>
        </table>
      </div>

      <Callout title="Base URL" tone="info">
        <p>
          All API requests go to <code>{SITE.apiBase}</code>. Authenticate with
          the <code>X-API-Key</code> header.
        </p>
      </Callout>

      <h2>Quick example</h2>
      <CodeTabs
        tabs={[
          {
            label: "Python",
            language: "python",
            code: `from speechrevolutions import SpeechRevolutions

client = SpeechRevolutions()  # SPEECHREVOLUTIONS_API_KEY
result = client.transcribe("meeting.mp3", speaker_labels=True)
print(result.text)`,
          },
          {
            label: "JavaScript",
            language: "ts",
            code: `import { SpeechRevolutions } from "speechrevolutions";

const client = new SpeechRevolutions();
const result = await client.transcribe("meeting.mp3", {
  speakerLabels: true,
});
console.log(result.text);`,
          },
          {
            label: "Go",
            language: "go",
            code: `client, _ := stt.NewClient("") // SPEECHREVOLUTIONS_API_KEY
sl := true
result, err := client.Transcribe(context.Background(), "meeting.mp3", stt.TranscribeOptions{
    SpeakerLabels: &sl,
}, nil)
if err != nil {
    log.Fatal(err)
}
fmt.Println(result.Text())`,
          },
          {
            label: "C#",
            language: "csharp",
            code: `using SpeechRevolutions;

using var client = new SpeechRevolutionsClient(); // SPEECHREVOLUTIONS_API_KEY
var result = await client.TranscribeAsync("meeting.mp3", new TranscribeOptions
{
    SpeakerLabels = true,
});
Console.WriteLine(result.Text);`,
          },
          {
            label: "cURL",
            language: "bash",
            code: `curl -N -X POST \\
  "${SITE.apiBase}/api/v1/transcribe?output_type=json&speaker_labels=true" \\
  -H "X-API-Key: $SPEECHREVOLUTIONS_API_KEY" \\
  --data-binary @meeting.mp3`,
          },
        ]}
      />

      <h2>What you get</h2>
      <ul>
        <li>
          <strong>Zephyr</strong>, our speech-to-text engine, with the{" "}
          <Link href="/benchmarks">lowest pooled diarization error rate</Link> of the{" "}
          {DER_MODELS_WORD} models in our benchmark suite ({pct1(DER_OURS.pooled)} against{" "}
          {pct1(DER_NEXT.pooled)} for the next best, at a 0.25 s collar; production, {RUN_ON.ours})
        </li>
        <li>Speaker diarization and word-level timestamps</li>
        <li>
          Output formats: <code>txt</code>, <code>json</code>, <code>srt</code>,{" "}
          <code>vtt</code>, <code>docx</code>, <code>pdf</code>
        </li>
        <li>Custom vocabulary / keyterm prompting</li>
        <li>
          <Link href="/streaming">Real-time streaming</Link> over WebSocket, with Zephyr Realtime
        </li>
        <li>
          <strong>Live progress</strong> — real-time upload and transcription
          percentage via SDK console bars or callbacks (AssemblyAI and Deepgram
          expose no percentage for pre-recorded audio)
        </li>
      </ul>

      <h2>Stability</h2>
      <p>
        The API is versioned in the path (<code>/api/v1/</code>), and <code>v1</code> gets no
        breaking changes. Anything deprecated keeps working for at least 12 months, announced with{" "}
        <code>Deprecation</code> and <code>Sunset</code> response headers and by email. See the{" "}
        <Link href="/versioning">versioning and deprecation policy</Link>.
      </p>

      <p>
        Next: <Link href="/getting-started">Quickstart →</Link>
      </p>
    </>
  );
}
