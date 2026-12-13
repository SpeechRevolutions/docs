import { CodeBlock } from "@/components/CodeBlock";
import { Callout } from "@/components/DocsUI";
import { docMeta } from "@/lib/metadata";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = docMeta({
  title: "Go speech-to-text SDK",
  description:
    "Install the official Go SDK for the Speech Revolutions speech-to-text API: transcribe files and URLs, add speaker labels, and follow job progress.",
});

export default function GoSdkPage() {
  return (
    <>
      <h1>Go SDK</h1>
      <p>The official Go client for the Speech Revolutions STT API.</p>

      <p>
        Source on{" "}
        <a href="https://github.com/SpeechRevolutions/speechrevolutions-go">GitHub</a> &middot;{" "}
        <a href="https://github.com/SpeechRevolutions/speechrevolutions-go/issues">
          report an issue
        </a>{" "}
        &middot; <a href="https://pkg.go.dev/github.com/speechrevolutions/speechrevolutions-go">pkg.go.dev</a>
      </p>

      <h2>Install</h2>
      <CodeBlock
        language="bash"
        code={`go get github.com/speechrevolutions/speechrevolutions-go`}
      />
      <h2>Quickstart</h2>
      <p>
        <code>Transcribe</code> accepts a local file path, an{" "}
        <code>http(s)</code> URL, or raw bytes (<code>TranscribeBytes</code>).
        The last argument is an optional transcription-progress callback
        (<code>nil</code> for none). Bool and tier options are pointers, so an
        unset field is distinct from <code>false</code>. Leave them{" "}
        <code>nil</code> to use the default.
      </p>
      <CodeBlock
        language="go"
        filename="main.go"
        code={`package main

import (
    "context"
    "fmt"
    "log"

    stt "github.com/speechrevolutions/speechrevolutions-go"
)

func main() {
    ctx := context.Background()

    client, err := stt.NewClient("") // SPEECHREVOLUTIONS_API_KEY
    if err != nil {
        log.Fatal(err)
    }

    result, err := client.Transcribe(ctx, "meeting.mp3", stt.TranscribeOptions{
        SpeakerLabels: stt.Bool(true),
    }, nil)
    if err != nil {
        log.Fatal(err)
    }

    fmt.Println(result.Text())
    for _, u := range result.Utterances {
        fmt.Printf("%s: %s\\n", u.Speaker, u.Text)
    }
}`}
      />

      <h2>From a URL or file</h2>
      <CodeBlock
        language="go"
        code={`// explicit alias
result, err := client.TranscribeURL(ctx, "https://example.com/audio.mp3", stt.TranscribeOptions{}, nil)

// or, since Transcribe detects http(s):
result, err = client.Transcribe(ctx, "https://example.com/audio.mp3", stt.TranscribeOptions{}, nil)

// TranscribeFile is the same for a local path; TranscribeBytes for in-memory audio.`}
      />

      <h2>Options</h2>
      <p>
        Set fields on <code>TranscribeOptions</code>. An empty{" "}
        <code>TranscribeOptions{"{}"}</code> uses every default.
      </p>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Field</th>
              <th>Type</th>
              <th>Default</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>OutputType</code>
              </td>
              <td>
                <code>OutputType</code>
              </td>
              <td>
                <code>OutputJSON</code>
              </td>
              <td>
                <code>txt | json | srt | vtt | docx | pdf</code>
              </td>
            </tr>
            <tr>
              <td>
                <code>WordTimestamps</code>
              </td>
              <td>
                <code>*bool</code>
              </td>
              <td>
                <code>true</code>
              </td>
              <td>Per-word start/end times</td>
            </tr>
            <tr>
              <td>
                <code>SpeakerLabels</code>
              </td>
              <td>
                <code>*bool</code>
              </td>
              <td>
                <code>false</code>
              </td>
              <td>Speaker diarization. Add-on, +$0.02/hr</td>
            </tr>
            <tr>
              <td>
                <code>Diarize</code>
              </td>
              <td>
                <code>*bool</code>
              </td>
              <td>—</td>
              <td>
                Alias for <code>SpeakerLabels</code>
              </td>
            </tr>
            <tr>
              <td>
                <code>NLTK</code>
              </td>
              <td>
                <code>*bool</code>
              </td>
              <td>
                <code>true</code>
              </td>
              <td>Restore punctuation &amp; capitalization</td>
            </tr>
            <tr>
              <td>
                <code>Tier</code>
              </td>
              <td>
                <code>*ProcessingTier</code>
              </td>
              <td>
                <code>TierStandard</code>
              </td>
              <td>
                <code>TierStandard</code> — the only tier currently available
              </td>
            </tr>
            <tr>
              <td>
                <code>CustomVocabulary</code>
              </td>
              <td>
                <code>[]string</code>
              </td>
              <td>
                <code>nil</code>
              </td>
              <td>Domain terms to bias toward</td>
            </tr>
            <tr>
              <td>
                <code>Language</code>
              </td>
              <td>
                <code>string</code>
              </td>
              <td>
                <code>&quot;&quot;</code>
              </td>
              <td>
                ISO 639-1 code (e.g. <code>&quot;en&quot;</code>) to skip detection;
                empty detects the language automatically.{" "}
                <Link href="/cookbook#pin-language">When to pin</Link>
              </td>
            </tr>
            <tr>
              <td>
                <code>OnUploadProgress</code>
              </td>
              <td>
                <code>ProgressFunc</code>
              </td>
              <td>
                <code>nil</code>
              </td>
              <td>Upload byte-progress callback</td>
            </tr>
            <tr>
              <td>
                <code>Progress</code>
              </td>
              <td>
                <code>bool</code>
              </td>
              <td>
                <code>false</code>
              </td>
              <td>Render live console bars</td>
            </tr>
                      <tr>
              <td>
                <code>Summarize</code>
              </td>
              <td>
                <code>bool</code>
              </td>
              <td>
                <code>false</code>
              </td>
              <td>Add-on, +$0.02/hr: <code>result.Summary</code> (<code>Text</code>, <code>Bullets</code>)</td>
            </tr>
            <tr>
              <td>
                <code>FilterProfanity</code>
              </td>
              <td>
                <code>bool</code>
              </td>
              <td>
                <code>false</code>
              </td>
              <td>Free: strong profanity masked (<code>s***</code>)</td>
            </tr>
            <tr>
              <td>
                <code>AutoChapters</code>
              </td>
              <td>
                <code>bool</code>
              </td>
              <td>
                <code>false</code>
              </td>
              <td><code>result.Chapters</code>: sections covering the whole recording. Billed with <code>Summarize</code>, once</td>
            </tr>
            <tr>
              <td>
                <code>KnownSpeakers</code>
              </td>
              <td>
                <code>[]string</code>
              </td>
              <td>
                <code>nil</code>
              </td>
              <td>Add-on, +$0.02/hr: speaker identification; <code>result.SpeakerNames</code> maps each speaker to one of these names or roles, or leaves it unnamed. Needs <code>SpeakerLabels</code></td>
            </tr>
            <tr>
              <td>
                <code>RedactPII</code>
              </td>
              <td>
                <code>bool</code>
              </td>
              <td>
                <code>false</code>
              </td>
              <td>Add-on, +$0.04/hr: names, organisations, places, addresses, dates and identifying numbers replaced in every format</td>
            </tr>
            <tr>
              <td>
                <code>RedactPIIPolicies</code>
              </td>
              <td>
                <code>[]string</code>
              </td>
              <td>
                <code>nil</code>
              </td>
              <td>Types to redact (<code>PIIPolicies</code>); default all</td>
            </tr>
            <tr>
              <td>
                <code>RedactPIISub</code>
              </td>
              <td>
                <code>string</code>
              </td>
              <td>
                <code>&quot;&quot;</code>
              </td>
              <td><code>&quot;entity_name&quot;</code> (<code>[PERSON_NAME]</code>, default) or <code>&quot;hash&quot;</code> (<code>####</code>)</td>
            </tr>
            <tr>
              <td>
                <code>EntityDetection</code>
              </td>
              <td>
                <code>bool</code>
              </td>
              <td>
                <code>false</code>
              </td>
              <td>Add-on, +$0.04/hr: <code>result.Entities</code> (type, text, start, end)</td>
            </tr>
            <tr>
              <td>
                <code>Paragraphs</code>
              </td>
              <td>
                <code>bool</code>
              </td>
              <td>
                <code>false</code>
              </td>
              <td><code>result.Paragraphs</code>: speaker-aware, with sentences and times. Free</td>
            </tr>
            <tr>
              <td>
                <code>Verbatim</code>
              </td>
              <td>
                <code>*bool</code>
              </td>
              <td>
                <code>nil</code>
              </td>
              <td>Keep or drop fillers and false starts; <code>nil</code> uses the server default</td>
            </tr>
            <tr>
              <td>
                <code>Extra</code>
              </td>
              <td>
                <code>map[string]any</code>
              </td>
              <td>
                <code>nil</code>
              </td>
              <td>Any other API option, sent as given</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Live progress</h2>
      <p>
        The SDK reports progress for <strong>both</strong> the file upload and
        the transcription, as a console bar, callbacks, or both. When you
        enable both, the bars render <em>and</em> your callbacks fire for every
        event. AssemblyAI and Deepgram expose no percentage for pre-recorded audio.
      </p>
      <p>
        Files under about 3 MiB may report no transcription progress before
        they complete. Expect the bar to jump from the end of the upload to
        done.
      </p>
      <CodeBlock
        language="go"
        code={`// 1. Console bars — a single stderr line, updated in place. Shows an
//    "Uploading" byte bar, then a "Transcribing" bar. Off by default.
result, _ := client.Transcribe(ctx, "meeting.mp3", stt.TranscribeOptions{
    SpeakerLabels: stt.Bool(true),
    Progress:      true,
}, nil)

// 2. Programmatic — Percent() returns (float64, bool); the bool is false when
//    the total is unknown, so treat that as "unknown".
onProgress := func(e stt.ProgressEvent) { // transcription
    if pct, ok := e.Percent(); ok {
        fmt.Printf("%.0f%% %s\\n", pct, e.Step) // e.g. 42 "transcribe"
    }
}
onUpload := func(e stt.ProgressEvent) { // upload (e.Step == "upload")
    if pct, ok := e.Percent(); ok {
        fmt.Printf("upload %.0f%%\\n", pct)
    }
}

result, _ = client.Transcribe(ctx, "meeting.mp3", stt.TranscribeOptions{
    OnUploadProgress: onUpload,
    Progress:         true, // bars AND callbacks together
}, onProgress)`}
      />
      <p>
        For a web UI, see{" "}
        <Link href="/guides/live-progress">Live progress for web apps</Link>.
        It combines both callbacks into a single 0–100 bar for your frontend.
      </p>

      <h2>Result shape</h2>
      <p>
        With <code>OutputJSON</code>, the SDK parses the response into a
        result object:
      </p>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Access</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>result.Text()</code>
              </td>
              <td>Full transcript text</td>
            </tr>
            <tr>
              <td>
                <code>result.TranscriptText()</code>
              </td>
              <td>Alias for <code>result.Text()</code></td>
            </tr>
            <tr>
              <td>
                <code>result.Words</code>
              </td>
              <td>Words with start, end, and speaker</td>
            </tr>
            <tr>
              <td>
                <code>result.Utterances</code>
              </td>
              <td>Speaker turns</td>
            </tr>
            <tr>
              <td>
                <code>result.ToDeepgram()</code>
              </td>
              <td>Deepgram-shaped map, for migrations</td>
            </tr>
            <tr>
              <td>
                <code>result.ToDict()</code>
              </td>
              <td>Normalized map</td>
            </tr>
            <tr>
              <td>
                <code>result.Content</code> / <code>result.Save(path)</code>
              </td>
              <td>Raw bytes / write the output to disk</td>
            </tr>
          </tbody>
        </table>
      </div>
      <CodeBlock
        language="go"
        code={`// Save writes output.<output_type> when the path has no extension.
out, err := result.Save("output") // -> "output.json"
if err != nil {
    log.Fatal(err)
}
fmt.Println("saved to", out)`}
      />

      <h2>Webhooks</h2>
      <p>
        Set <code>CallbackURL</code> to get notified when a job finishes
        instead of holding the call open. When the job completes or fails
        permanently, Speech Revolutions sends a signed JSON <code>POST</code>{" "}
        to your URL. The body is{" "}
        <code>
          {`{job_id, status: "completed"|"failed", download_url?, step?, reason?}`}
        </code>
        . It is signed with HMAC-SHA256 over the raw body, in the{" "}
        <code>X-SR-Signature: sha256=&lt;hex&gt;</code> header. The request
        also carries <code>X-SR-Event</code> (the status) and a unique{" "}
        <code>X-SR-Delivery</code> ID. Verify the signature against the raw
        request bytes with <code>crypto/hmac</code> and{" "}
        <code>crypto/subtle.ConstantTimeCompare</code>. Copy your signing
        secret from the console (
        <strong>API Keys → Webhook signing secret</strong>) into{" "}
        <code>SPEECHREVOLUTIONS_WEBHOOK_SECRET</code>. The{" "}
        <Link href="/guides/webhooks">webhooks guide</Link> covers the payload,
        retries, and secret rotation.
      </p>
      <CodeBlock
        language="go"
        code={`jobID, err := client.Submit(ctx, "meeting.mp3", stt.TranscribeOptions{
    CallbackURL: "https://you.example.com/hook",
})
if err != nil {
    log.Fatal(err)
}
fmt.Println("submitted", jobID) // the hook fires when it finishes`}
      />

      <h2>Retrieve results later</h2>
      <p>
        Fetch a job by ID at any time, for example after a webhook arrives or
        after your service restarts. The download URL is generated on each
        request, so you can fetch results long after the original upload.
      </p>
      <CodeBlock
        language="go"
        filename="retrieve.go"
        code={`// List the most-recent jobs (newest first), cursor-paginated.
page, err := client.ListJobs(ctx, 10, "") // (limit, before)
if err != nil {
    log.Fatal(err)
}
fmt.Printf("%d job(s); next_before=%q\\n", len(page.Jobs), page.NextBefore)
for _, j := range page.Jobs {
    fmt.Printf("  %s  (%s)\\n", j.JobID, j.CreatedAt)
}

// Poll a job by id, then fetch its transcript.
status, err := client.GetJobStatus(ctx, jobID)
if err != nil {
    log.Fatal(err)
}
fmt.Println("status:", status.Status)
if status.IsCompleted() {
    result, err := client.GetTranscript(ctx, jobID, stt.OutputJSON)
    if err != nil {
        log.Fatal(err)
    }
    fmt.Println(result.Text())
} else if status.IsFailed() {
    fmt.Println(status.FailedStage, status.Reason)
}`}
      />

      <h2>Real-time streaming</h2>
      <p>
        <code>client.Stream()</code> and <code>client.StreamFile()</code> open a live transcription session: send PCM16 mono 16 kHz audio as it is
        produced and get partials and finals back. Dropped connections are resumed for you. See 
        <Link href="/streaming">Real-time streaming</Link> for the events and options.
      </p>

      <h2>Authentication</h2>
      <p>The SDK reads your API key from the environment, or you can pass it directly:</p>
      <CodeBlock
        language="bash"
        code={`export SPEECHREVOLUTIONS_API_KEY=stt_...`}
      />
      <CodeBlock
        language="go"
        code={`client, _ := stt.NewClient("")           // reads the variable above
explicit, _ := stt.NewClient("stt_...")  // or pass it directly`}
      />

      <Callout title="Under the hood" tone="info">
        <p>
          The SDK uploads the file in parts, retrying any part that fails. It
          then listens on the{" "}
          <Link href="/api-reference/jobs">SSE job stream</Link> and converts
          the <code>completed</code> and <code>total</code> counts into{" "}
          <code>Percent()</code>.
        </p>
      </Callout>
    </>
  );
}
