import { DER_MODELS_WORD, DER_RECORDINGS, RUN_ON, SUITE_BY_POOLED, derRow, pct1 } from "@/content/benchmarks";
import { CodeBlock } from "@/components/CodeBlock";
import { Callout } from "@/components/DocsUI";
import { MigrationCompare } from "@/components/MigrationCompare";
import { LIMITS, SITE } from "@/lib/constants";
import { docMeta } from "@/lib/metadata";
import type { Metadata } from "next";
import Link from "next/link";

const [DER_OURS, DER_NEXT] = SUITE_BY_POOLED;

export const metadata: Metadata = docMeta({
  // Already names the brand; the layout template would add it a second time.
  title: { absolute: "Migrating from Deepgram to Speech Revolutions" },
  description:
    "Move a Deepgram Nova-3 integration to Speech Revolutions: auth, endpoint mapping, response shapes, and the to_deepgram() escape hatch.",
});

export default function MigrateDeepgramPage() {
  return (
    <>
      <h1>Migrating from Deepgram to Speech Revolutions</h1>
      <p>
        Deepgram&apos;s pre-recorded API is a single synchronous{" "}
        <code>POST</code>: you send raw audio bytes to{" "}
        <code>/v1/listen</code> and get the full transcript back in one
        response. Speech Revolutions uses an upload-then-wait flow, and the SDK wraps it in
        one <code>transcribe()</code> call, so most of the migration is renaming. This guide
        maps each part of the API, including the <code>to_deepgram()</code> helper, which
        returns Deepgram-shaped JSON so your existing response parsing keeps working.
      </p>

      <Callout title="The one-line version" tone="tip">
        <p>
          Speech Revolutions accepts Deepgram&apos;s <code>diarize=true</code> as an alias
          for <code>speaker_labels</code>. <code>result.to_deepgram()</code> returns the
          output in the <code>results.channels[0].alternatives[0]</code> structure you
          already parse.
        </p>
      </Callout>

      <h2>Authentication</h2>
      <p>
        Deepgram authenticates with an <code>Authorization: Token &lt;key&gt;</code>{" "}
        header. Speech Revolutions uses an <code>X-API-Key</code> header. The SDKs read the
        key from the environment.
      </p>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Deepgram</th>
              <th>Speech Revolutions</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>Authorization: Token DEEPGRAM_API_KEY</code>
              </td>
              <td>
                <code>X-API-Key: SPEECHREVOLUTIONS_API_KEY</code>
              </td>
            </tr>
            <tr>
              <td>
                <code>DEEPGRAM_API_KEY</code> env var
              </td>
              <td>
                <code>SPEECHREVOLUTIONS_API_KEY</code>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <CodeBlock
        language="bash"
        code={`# was
export DEEPGRAM_API_KEY=...
# now
export SPEECHREVOLUTIONS_API_KEY=stt_...`}
      />

      <h2>Endpoint &amp; method mapping</h2>
      <p>
        Deepgram uses one synchronous endpoint. Speech Revolutions separates job creation
        and retrieval. The SDK&apos;s <code>transcribe()</code> runs the whole flow and
        blocks until the transcript is ready, which is the closest equivalent to a single
        Deepgram call.
      </p>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Deepgram</th>
              <th>Speech Revolutions REST</th>
              <th>Speech Revolutions SDK</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>POST /v1/listen</code> (sync)
              </td>
              <td>
                <code>POST /api/v1/transcribe</code> (raw bytes in, transcript streamed back;
                up to {LIMITS.apiUploadMax})
              </td>
              <td>
                <code>transcribe()</code> (blocks) or <code>submit()</code>{" "}
                (non-blocking)
              </td>
            </tr>
            <tr>
              <td>— (response is inline)</td>
              <td>
                <code>GET /api/v1/jobs/{`{id}`}/stream</code> (SSE progress)
              </td>
              <td>
                <code>on_progress</code> callback
              </td>
            </tr>
            <tr>
              <td>— (response is inline)</td>
              <td>
                <code>GET /api/v1/jobs/{`{id}`}</code>
              </td>
              <td>
                <code>get_job_status()</code> / <code>get_transcript()</code>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Upload differences</h2>
      <p>
        Deepgram takes raw audio bytes directly in the request body with a{" "}
        <code>Content-Type</code> that matches the file. With Speech Revolutions, you pass a
        path, URL, bytes, or file object to the SDK&apos;s <code>transcribe()</code>, which
        uploads large files to object storage in parts. Speech Revolutions also reports{" "}
        <code>upload</code> and <code>transcribe</code> progress; Deepgram exposes no
        percentage for pre-recorded audio.
      </p>

      <h2>Response shape</h2>
      <p>
        Deepgram nests everything under{" "}
        <code>results.channels[0].alternatives[0]</code>, with word-level
        speakers as integers. Speech Revolutions returns a flat transcript object. The
        fields map as follows:
      </p>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Deepgram field</th>
              <th>Speech Revolutions</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>...alternatives[0].transcript</code>
              </td>
              <td>
                <code>result.text</code> (or <code>result.transcript</code>)
              </td>
            </tr>
            <tr>
              <td>
                <code>...alternatives[0].words[]</code> (<code>word</code>,{" "}
                <code>start</code>, <code>end</code>)
              </td>
              <td>
                <code>result.words</code> (<code>text</code>, <code>start</code>,{" "}
                <code>end</code>)
              </td>
            </tr>
            <tr>
              <td>
                per-word <code>speaker</code> (integer, e.g. <code>0</code>)
              </td>
              <td>
                per-word <code>speaker</code> (string, e.g.{" "}
                <code>SPEAKER_1</code>) plus <code>result.utterances</code>{" "}
                (grouped speaker turns)
              </td>
            </tr>
            <tr>
              <td>
                <code>results.channels[0].detected_language</code>
              </td>
              <td>
                <code>result.languages</code>
              </td>
            </tr>
            <tr>
              <td>the whole Deepgram JSON</td>
              <td>
                <code>result.to_deepgram()</code> reproduces it
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <Callout title="Drop-in for existing parsers" tone="info">
        <p>
          If your code already reads{" "}
          <code>results.channels[0].alternatives[0]</code>, call{" "}
          <code>result.to_deepgram()</code> and pass the result to your existing code
          unchanged.
        </p>
      </Callout>
      <CodeBlock
        language="python"
        code={`dg = result.to_deepgram()
print(dg["results"]["channels"][0]["alternatives"][0]["transcript"])`}
      />

      <h2>Diarization</h2>
      <p>
        Deepgram diarizes with <code>diarize=true</code>, tagging each word with
        an integer speaker. Speech Revolutions accepts the same <code>diarize</code> flag (an
        alias for <code>speaker_labels</code>) and also groups words into{" "}
        <code>result.utterances</code>, so you don&apos;t need to rebuild speaker turns
        from per-word labels. Zephyr has the lowest pooled diarization error rate of the {DER_MODELS_WORD} models in our benchmark suite: {pct1(DER_OURS.pooled)} against {pct1(DER_NEXT.pooled)} for the next best, {DER_NEXT.provider} {DER_NEXT.model} ({DER_RECORDINGS} meeting recordings, 0.25 s collar; our production API on {RUN_ON.ours}). Deepgram Nova-3 was at {pct1(derRow("Deepgram", "Nova-3").pooled)}. See the{" "}
        <Link href="/benchmarks">benchmarks</Link> and the{" "}
        <a href={SITE.landingUrl}>comparison table</a>.
      </p>

      <h2>Timestamps</h2>
      <p>
        Both return per-word start and end times in <strong>seconds</strong>. Speech
        Revolutions enables word timestamps by default (<code>word_timestamps=true</code>)
        and returns them on <code>result.words</code>.
      </p>

      <h2>Language selection</h2>
      <p>
        Deepgram takes a BCP-47 <code>language</code> query param, or{" "}
        <code>detect_language=true</code> to auto-detect. Speech Revolutions auto-detects by
        default, so remove <code>detect_language</code> from your request. Detection runs
        per segment, not per request: <code>result.languages</code> returns language spans,
        so a bilingual recording is labeled with both languages. To set a fixed language,
        pass <code>language</code> with an ISO 639-1 code, so <code>en-US</code> becomes{" "}
        <code>en</code>. This skips detection for the whole file; see{" "}
        <Link href="/cookbook#pin-language">pinning the language</Link>.
      </p>

      <h2>Live streaming</h2>
      <p>
        Everything above is pre-recorded audio. For Deepgram&apos;s live WebSocket API, the
        migration is a URL change: <code>wss://api.speechrevolutions.com/v1/listen</code> speaks
        Deepgram&apos;s streaming protocol. The Deepgram Python, JavaScript and Go SDKs, LiveKit&apos;s{" "}
        <code>deepgram.STT</code> (Python) and Pipecat&apos;s <code>DeepgramSTTService</code> were
        tested against it with a Speech Revolutions key; some clients, including the Deepgram .NET
        SDK, do not connect yet. See the tested clients and limits in{" "}
        <Link href="/api-reference/deepgram-compatible">Deepgram-compatible streaming</Link>, or{" "}
        <Link href="/streaming">real-time streaming</Link> for our own protocol and SDKs.
      </p>

      <h2>Side by side</h2>
      <p>
        Diarized transcription, before and after. The &quot;before&quot; examples use{" "}
        <code>deepgram-sdk</code> v3 for Python (v4 has the same shape),{" "}
        <code>@deepgram/sdk</code> v4 for JavaScript, <code>deepgram-go-sdk</code> v3 for
        Go, and the <code>Deepgram</code> 7.x package for .NET. The Python and JavaScript
        v5 clients are different, so if you use v5 or newer, your existing code differs
        from this example. The Speech Revolutions code is the same either way.
      </p>
      <MigrationCompare
        from="Deepgram"
        before={[
          {
            label: "Python",
            language: "python",
            filename: "deepgram_transcribe.py",
            code: `from deepgram import DeepgramClient, PrerecordedOptions

dg = DeepgramClient()  # DEEPGRAM_API_KEY

with open("meeting.mp3", "rb") as f:
    source = {"buffer": f.read(), "mimetype": "audio/mp3"}

options = PrerecordedOptions(model="nova-3", diarize=True, smart_format=True)
resp = dg.listen.rest.v("1").transcribe_file(source, options)

alt = resp["results"]["channels"][0]["alternatives"][0]
print(alt["transcript"])
for w in alt["words"]:
    print(w["speaker"], w["word"], w["start"], w["end"])`,
          },
          {
            label: "JavaScript",
            language: "ts",
            filename: "deepgram-transcribe.ts",
            code: `import { createClient } from "@deepgram/sdk";
import { readFileSync } from "node:fs";

const deepgram = createClient(process.env.DEEPGRAM_API_KEY);

const { result, error } = await deepgram.listen.prerecorded.transcribeFile(
  readFileSync("meeting.mp3"),
  { model: "nova-3", diarize: true, smart_format: true },
);
if (error) throw error;

const alt = result.results.channels[0].alternatives[0];
console.log(alt.transcript);
for (const w of alt.words) {
  console.log(w.speaker, w.word, w.start, w.end);
}`,
          },
          {
            label: "Go",
            language: "go",
            filename: "deepgram_transcribe.go",
            code: `package main

import (
	"context"
	"fmt"
	"log"

	api "github.com/deepgram/deepgram-go-sdk/v3/pkg/api/listen/v1/rest"
	interfaces "github.com/deepgram/deepgram-go-sdk/v3/pkg/client/interfaces"
	client "github.com/deepgram/deepgram-go-sdk/v3/pkg/client/listen"
)

func main() {
	ctx := context.Background()
	client.InitWithDefault()

	dg := api.New(client.NewRESTWithDefaults()) // DEEPGRAM_API_KEY
	options := &interfaces.PreRecordedTranscriptionOptions{
		Model:       "nova-3",
		Diarize:     true,
		SmartFormat: true,
	}

	resp, err := dg.FromFile(ctx, "meeting.mp3", options)
	if err != nil {
		log.Fatal(err)
	}

	alt := resp.Results.Channels[0].Alternatives[0]
	fmt.Println(alt.Transcript)
	for _, w := range alt.Words {
		fmt.Println(*w.Speaker, w.Word, w.Start, w.End)
	}
}`,
          },
          {
            label: "C#",
            language: "csharp",
            filename: "Program.cs",
            code: `using Deepgram;
using Deepgram.Models.Listen.v1.REST;

Library.Initialize();
var dg = ClientFactory.CreateListenRESTClient(); // DEEPGRAM_API_KEY

var response = await dg.TranscribeFile(
    await File.ReadAllBytesAsync("meeting.mp3"),
    new PreRecordedSchema { Model = "nova-3", Diarize = true, SmartFormat = true });

var alt = response.Results!.Channels![0].Alternatives![0];
Console.WriteLine(alt.Transcript);
foreach (var w in alt.Words!)
    Console.WriteLine($"{w.Speaker} {w.HeardWord} {w.Start} {w.End}");
Library.Terminate();`,
          },
        ]}
        after={[
          {
            label: "Python",
            language: "python",
            filename: "stt_transcribe.py",
            code: `from speechrevolutions import SpeechRevolutions

client = SpeechRevolutions()  # SPEECHREVOLUTIONS_API_KEY
result = client.transcribe("meeting.mp3", diarize=True)  # same flag name

print(result.text)
for w in result.words:
    print(w.speaker, w.text, w.start, w.end)

# grouped speaker turns, no reconstruction needed
for u in result.utterances:
    print(f"{u.speaker}: {u.text}")

# keep your Deepgram parser working:
dg = result.to_deepgram()
print(dg["results"]["channels"][0]["alternatives"][0]["transcript"])`,
          },
          {
            label: "JavaScript",
            language: "ts",
            filename: "stt-transcribe.ts",
            code: `import { SpeechRevolutions } from "speechrevolutions";

const client = new SpeechRevolutions(); // SPEECHREVOLUTIONS_API_KEY
const result = await client.transcribe("meeting.mp3", { diarize: true }); // same flag name

console.log(result.text);
for (const w of result.words) {
  console.log(w.speaker, w.text, w.start, w.end);
}

// grouped speaker turns, no reconstruction needed
for (const u of result.utterances) {
  console.log(\`\${u.speaker}: \${u.text}\`);
}

// keep your Deepgram parser working:
const dg = result.toDeepgram();
console.log(dg.results.channels[0].alternatives[0].transcript);`,
          },
          {
            label: "Go",
            language: "go",
            filename: "stt_transcribe.go",
            code: `package main

import (
	"context"
	"encoding/json"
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
		Diarize: stt.Bool(true), // same flag name
	}, nil)
	if err != nil {
		log.Fatal(err)
	}

	fmt.Println(result.Text())
	for _, w := range result.Words {
		if w.Start != nil && w.End != nil {
			fmt.Println(w.Speaker, w.Word, *w.Start, *w.End)
		}
	}

	// grouped speaker turns, no reconstruction needed
	for _, u := range result.Utterances {
		fmt.Printf("%s: %s\\n", u.Speaker, u.Text)
	}

	// keep your Deepgram parser working: unmarshal this into the struct it reads
	dg, err := json.Marshal(result.ToDeepgram())
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(string(dg))
}`,
          },
          {
            label: "C#",
            language: "csharp",
            filename: "Program.cs",
            code: `using System.Text.Json;
using SpeechRevolutions;

using var client = new SpeechRevolutionsClient(); // SPEECHREVOLUTIONS_API_KEY
var result = await client.TranscribeAsync(
    "meeting.mp3",
    new TranscribeOptions { Diarize = true }); // same flag name

Console.WriteLine(result.Text);
foreach (var w in result.Words)
    Console.WriteLine($"{w.Speaker} {w.Text} {w.Start} {w.End}");

// grouped speaker turns, no reconstruction needed
foreach (var u in result.Utterances)
    Console.WriteLine($"{u.Speaker}: {u.Text}");

// keep your Deepgram parser working: feed it this JSON
Console.WriteLine(JsonSerializer.Serialize(result.ToDeepgram()));`,
          },
        ]}
      />

      <h2>Common pitfalls</h2>
      <ul>
        <li>
          <strong>Auth header.</strong> Use <code>X-API-Key</code>, not{" "}
          <code>Authorization: Token</code>. The SDK sets it for you; update any direct
          HTTP calls.
        </li>
        <li>
          <strong>Speaker type.</strong> Speech Revolutions speakers are strings
          (<code>SPEAKER_1</code>), not integers. Use{" "}
          <code>result.utterances</code> instead of grouping words yourself, or
          call <code>to_deepgram()</code> for the integer form.
        </li>
        <li>
          <strong>No inline response.</strong> Each request creates a job that you wait on.{" "}
          <code>transcribe()</code> handles this. If you call the REST API directly, follow
          the upload → complete → poll or stream flow.
        </li>
        <li>
          <strong>Keyword biasing.</strong> Deepgram&apos;s repeatable{" "}
          <code>keyterm</code> maps to the <code>custom_vocabulary</code> list.
        </li>
      </ul>

      <Callout title="Next steps" tone="info">
        <p>
          See the <Link href="/migrate/playbook">migration playbook</Link> for cutover,
          and the <Link href="/benchmarks">benchmarks</Link> for accuracy and diarization
          comparisons.
        </p>
      </Callout>
    </>
  );
}
