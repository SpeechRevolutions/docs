import { CodeBlock } from "@/components/CodeBlock";
import { CodeTabs } from "@/components/CodeTabs";
import { LIMITS, SITE } from "@/lib/constants";
import { docMeta } from "@/lib/metadata";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = docMeta({
  title: "Uploading files",
  description: "Pass a file path or a URL to an SDK and it uploads the audio for you, up to 10 GB per file, or run the three-step upload flow yourself with cURL.",
});

/*
 * How audio gets in, by size and source. The page leads with the SDKs. The single-shot upload
 * routes (create, presigned PUT, progress, complete) are in the API reference for callers without
 * an SDK; multipart stays SDK-only. Every curl block on this page was run against production.
 */
export default function UploadingFilesPage() {
  return (
    <>
      <h1>Uploading files</h1>
      <p>
        Pass a file path or a URL to an SDK and it uploads the audio for you, up to{" "}
        {LIMITS.sdkUploadMax} per file.
      </p>

      <h2>Upload a file</h2>
      <p>
        Pass a path and the SDK uploads the file in parts, retries any part that fails, reports
        upload progress, and waits for the result. The limit is {LIMITS.sdkUploadMax} per file.
      </p>
      <CodeTabs
        tabs={[
          {
            label: "Python",
            language: "python",
            code: `from speechrevolutions import SpeechRevolutions

client = SpeechRevolutions()  # reads SPEECHREVOLUTIONS_API_KEY
result = client.transcribe("board-meeting.mp4", speaker_labels=True)
print(result.text)`,
          },
          {
            label: "JavaScript",
            language: "ts",
            code: `import { SpeechRevolutions } from "speechrevolutions";

const client = new SpeechRevolutions(); // reads SPEECHREVOLUTIONS_API_KEY
const result = await client.transcribe("board-meeting.mp4", { speakerLabels: true });
console.log(result.text);`,
          },
          {
            label: "Go",
            language: "go",
            code: `client, err := stt.NewClient("") // reads SPEECHREVOLUTIONS_API_KEY
if err != nil {
	log.Fatal(err)
}
sl := true
result, err := client.Transcribe(context.Background(), "board-meeting.mp4",
	stt.TranscribeOptions{SpeakerLabels: &sl}, nil)
if err != nil {
	log.Fatal(err)
}
fmt.Println(result.Text())`,
          },
          {
            label: "C#",
            language: "csharp",
            code: `using SpeechRevolutions;

using var client = new SpeechRevolutionsClient(); // reads SPEECHREVOLUTIONS_API_KEY
var result = await client.TranscribeAsync("board-meeting.mp4",
    new TranscribeOptions { SpeakerLabels = true });
Console.WriteLine(result.Text);`,
          },
        ]}
      />

      <h2>Transcribe audio from a URL</h2>
      <p>
        Pass an <code>https</code> URL instead of a path and the API fetches the audio for you.
        The URL must be reachable from the public internet. For a private bucket, pass a signed
        URL that stays valid until the job finishes (see{" "}
        <Link href="/integrations/s3">Amazon S3</Link> and{" "}
        <Link href="/integrations/supabase">Supabase</Link>).
      </p>
      <CodeTabs
        tabs={[
          {
            label: "Python",
            language: "python",
            code: `result = client.transcribe("https://example.com/audio.mp3")`,
          },
          {
            label: "JavaScript",
            language: "ts",
            code: `const result = await client.transcribe("https://example.com/audio.mp3");`,
          },
          {
            label: "Go",
            language: "go",
            code: `result, err := client.TranscribeURL(ctx, "https://example.com/audio.mp3", stt.TranscribeOptions{}, nil)`,
          },
          {
            label: "C#",
            language: "csharp",
            code: `var result = await client.TranscribeAsync("https://example.com/audio.mp3");`,
          },
        ]}
      />

      <h2>Get notified when a job finishes</h2>
      <p>
        For batches and background work, pass a <code>callback_url</code>{" "}
        and the API sends a signed POST to it when each job finishes. The{" "}
        <Link href="/guides/webhooks">webhooks guide</Link> covers the payload, verifying the
        signature, and retries.
      </p>

      <h2>Test from a terminal</h2>
      <p>
        <Link href="/api-reference/endpoints/transcribe">
          <code>POST /api/v1/transcribe</code>
        </Link>{" "}
        takes up to {LIMITS.apiUploadMax} as the request body and streams the transcript back
        on the same connection. Use it to try the API from a shell. In applications, use an
        SDK.
      </p>
      <CodeBlock
        language="bash"
        code={`curl -N -X POST "${SITE.apiBase}/api/v1/transcribe?output_type=json&speaker_labels=true" \\
  -H "X-API-Key: $SPEECHREVOLUTIONS_API_KEY" \\
  --data-binary @meeting.mp3`}
      />
      <p>
        The <Link href="/api-reference/transcribe">one-request transcription</Link> guide covers
        the stream, its events, and how to resume if the connection drops.
      </p>

      <h2>Without an SDK</h2>
      <p>
        <Link href="/api-reference/endpoints/create-upload-job">
          <code>POST /api/v1/upload</code>
        </Link>{" "}
        creates the job. With <code>audio_url</code> that is the only call: the job is queued at
        once, and the <code>Location</code> header points at its status. Send an{" "}
        <code>Idempotency-Key</code> so a retry after a network error returns the same job instead
        of a second one. These examples use <code>jq</code>.
      </p>
      <CodeBlock
        language="bash"
        code={`curl -s -X POST "${SITE.apiBase}/api/v1/upload" \\
  -H "X-API-Key: $SPEECHREVOLUTIONS_API_KEY" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: $(uuidgen)" \\
  -d '{"audio_url": "https://docs.speechrevolutions.com/samples/diamond-necklace.mp3"}' | jq .job_id`}
      />
      <p>
        For a local file, send <code>file_size</code>, PUT the bytes to the returned{" "}
        <code>upload_url</code> with the returned <code>content_type</code>, then call{" "}
        <Link href="/api-reference/endpoints/complete-upload">
          <code>POST /api/v1/upload/complete</code>
        </Link>
        . If the PUT takes longer than a minute, call{" "}
        <Link href="/api-reference/endpoints/report-upload-progress">
          <code>POST /api/v1/upload/progress</code>
        </Link>{" "}
        at least every 60 seconds while it runs, or the pending upload is dropped.
      </p>
      <CodeBlock
        language="bash"
        code={`FILE=meeting.mp3
JOB=$(curl -s -X POST "${SITE.apiBase}/api/v1/upload" \\
  -H "X-API-Key: $SPEECHREVOLUTIONS_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d "{\\"file_size\\": $(wc -c < "$FILE" | tr -d ' ')}")
JOB_ID=$(echo "$JOB" | jq -r .job_id)

curl -s -X PUT "$(echo "$JOB" | jq -r .upload_url)" \\
  -H "Content-Type: $(echo "$JOB" | jq -r .content_type)" \\
  --upload-file "$FILE"

curl -s -X POST "${SITE.apiBase}/api/v1/upload/complete" \\
  -H "X-API-Key: $SPEECHREVOLUTIONS_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d "{\\"job_id\\": \\"$JOB_ID\\"}"

# Then poll the job until it is complete
curl -s "${SITE.apiBase}/api/v1/jobs/$JOB_ID" -H "X-API-Key: $SPEECHREVOLUTIONS_API_KEY"`}
      />
      <p>
        Both calls that queue a job (<code>upload</code> with <code>audio_url</code>, and{" "}
        <code>upload/complete</code>) answer <code>200</code> with a <code>Location</code> header.
        Send <code>Prefer: respond-async</code> to get <code>202 Accepted</code> instead, with{" "}
        <code>Preference-Applied: respond-async</code>. The body is the same either way. The SDKs
        don&apos;t send it, so they keep getting 200.
      </p>

      <h2>Formats and limits</h2>
      <p>
        Common audio and video formats are accepted, and any file that can be decoded is
        transcoded for you. The{" "}
        <Link href="/api-reference/overview">API overview</Link> lists the formats, size limits,
        rate limits, and error codes.
      </p>

      <h2>Next steps</h2>
      <ul>
        <li>
          <Link href="/api-reference/transcribe">One-request transcription</Link>: the stream,
          events and resuming.
        </li>
        <li>
          <Link href="/sdks/python">SDKs</Link>: upload progress, retries and every option.
        </li>
        <li>
          <Link href="/api-reference/jobs">Job lifecycle</Link>: list, fetch and cancel jobs.
        </li>
      </ul>
    </>
  );
}
