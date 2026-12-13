import { CodeBlock } from "@/components/CodeBlock";
import { CodeTabs } from "@/components/CodeTabs";
import { Callout } from "@/components/DocsUI";
import { docMeta } from "@/lib/metadata";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = docMeta({
  title: "Word-level timestamps",
  description:
    "Word-level start and end times in Speech Revolutions transcripts: where they live in .words, the JSON shape, and how each SDK parses them.",
});

export default function TimestampsGuidePage() {
  return (
    <>
      <h1>Timestamps</h1>
      <p>
        Speech Revolutions returns a start and end time for every word, in seconds from the
        beginning of the audio. Word timestamps are on by default
        (<code>word_timestamps=true</code>). Use them for{" "}
        <a href="#subtitles">subtitle cues</a>,{" "}
        <Link href="/guides/diarization">speaker turns</Link>, clip extraction,
        and karaoke-style highlighting.
      </p>

      <h2 id="words">Read timestamps from .words</h2>
      <p>
        With the default <code>output_type="json"</code>, the SDK parses the
        response into a transcript object. Each entry in <code>result.words</code>{" "}
        has the word text, its <code>start</code> and <code>end</code>{" "}
        (floats, in seconds), and a <code>speaker</code> when{" "}
        <Link href="/guides/diarization">speaker labels</Link> are on.
      </p>
      <CodeTabs
        tabs={[
          {
            label: "Python",
            language: "python",
            code: `result = client.transcribe("meeting.mp3")  # word_timestamps=True by default

for w in result.words[:5]:
    print(f"{w.start:6.2f}–{w.end:6.2f}  {w.word}")
# 0.48–  0.71  Hello
# 0.71–  1.02  everyone`,
          },
          {
            label: "JavaScript",
            language: "ts",
            code: `const result = await client.transcribe("meeting.mp3"); // wordTimestamps: true by default

for (const w of result.words.slice(0, 5)) {
  console.log(\`\${w.start.toFixed(2)}–\${w.end.toFixed(2)}  \${w.word}\`);
}
// 0.48–0.71  Hello
// 0.71–1.02  everyone`,
          },
          {
            label: "Go",
            language: "go",
            code: `// WordTimestamps defaults to on.
result, err := client.Transcribe(ctx, "meeting.mp3", stt.TranscribeOptions{}, nil)
if err != nil {
	log.Fatal(err)
}

for _, w := range result.Words[:5] {
	if w.Start == nil || w.End == nil {
		continue // only nil when WordTimestamps is off
	}
	fmt.Printf("%6.2f–%6.2f  %s\\n", *w.Start, *w.End, w.Word)
}
// 0.48–  0.71  Hello
// 0.71–  1.02  everyone`,
          },
          {
            label: "C#",
            language: "csharp",
            code: `// WordTimestamps defaults to true.
var result = await client.TranscribeAsync("meeting.mp3");

foreach (var w in result.Words.Take(5))
    Console.WriteLine($"{w.Start:F2}–{w.End:F2}  {w.Text}");
// 0.48–0.71  Hello
// 0.71–1.02  everyone`,
          },
        ]}
      />

      <h2 id="fields">Per-word fields</h2>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Field</th>
              <th>Type</th>
              <th>Meaning</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>word</code>
              </td>
              <td>
                <code>string</code>
              </td>
              <td>
                The token. <code>.text</code> is an AssemblyAI-compatible alias.
              </td>
            </tr>
            <tr>
              <td>
                <code>start</code>
              </td>
              <td>
                <code>float</code>
              </td>
              <td>Seconds from the start of the audio to the word onset.</td>
            </tr>
            <tr>
              <td>
                <code>end</code>
              </td>
              <td>
                <code>float</code>
              </td>
              <td>Seconds from the start of the audio to the word offset.</td>
            </tr>
            <tr>
              <td>
                <code>speaker</code>
              </td>
              <td>
                <code>string | null</code>
              </td>
              <td>
                Set when <code>speaker_labels</code> is on; otherwise absent.
              </td>
            </tr>
            <tr>
              <td>
                <code>confidence</code>
              </td>
              <td>
                <code>float | null</code>
              </td>
              <td>Per-word confidence when the model reports it.</td>
            </tr>
            <tr>
              <td>
                <code>language</code>
              </td>
              <td>
                <code>string | null</code>
              </td>
              <td>
                The detected language of this word. See{" "}
                <Link href="/migrate/deepgram">language detection</Link> for
                the transcript-level <code>result.languages</code> segments.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 id="json">The JSON shape</h2>
      <p>
        The <code>json</code> output is a document with a <code>words</code>{" "}
        array. The SDK parses it into <code>result.words</code> and derives{" "}
        <code>result.text</code> and <code>result.utterances</code> from it. The
        raw document is available as <code>result.raw</code>.
      </p>
      <CodeBlock
        language="json"
        filename="json output (abridged)"
        code={`{
  "words": [
    { "word": "Hello",    "start": 0.48, "end": 0.71, "speaker": "SPEAKER_1" },
    { "word": "everyone", "start": 0.71, "end": 1.02, "speaker": "SPEAKER_1" }
  ]
}`}
      />
      <p>
        Use <code>result.to_dict()</code> for a normalized, provider-neutral
        dict, or <code>result.to_deepgram()</code> for a Deepgram-shaped
        response. Both keep the per-word <code>start</code>/<code>end</code>.
      </p>
      <CodeBlock
        language="python"
        code={`normalized = result.to_dict()      # {"id", "text", "words": [...], "utterances": [...]}
first = normalized["words"][0]
print(first["start"], first["end"], first["word"])`}
      />

      <Callout title="Timestamps without JSON" tone="info">
        <p>
          <code>srt</code> and <code>vtt</code> return timestamps already
          formatted as subtitle cues; <code>docx</code> and <code>pdf</code>{" "}
          return formatted documents. To work with timings in code, use the default{" "}
          <code>json</code> output and read <code>.words</code>. See{" "}
          <Link href="/guides/output-formats">output formats &amp; subtitles</Link>.
        </p>
      </Callout>

      <h2 id="subtitles">Turning timestamps into cues</h2>
      <p>
        To get timed subtitles, request <code>output_type="srt"</code> or{" "}
        <code>"vtt"</code>. Use <code>.words</code> when you need custom
        windows, such as fixed-length caption lines or a clip between two
        timestamps.
      </p>

      <h2 id="accuracy">Accuracy</h2>
      <p>
        Timestamp accuracy is measured in the public benchmark suite, alongside
        word error rate and diarization. See the{" "}
        <Link href="/benchmarks">benchmarks page</Link> for current numbers and
        methodology.
      </p>

      <Callout title="Related" tone="tip">
        <p>
          <Link href="/guides/diarization">Speaker diarization</Link> adds a{" "}
          <code>speaker</code> to each word and groups them into turns.{" "}
          <Link href="/cookbook#subtitles">The cookbook</Link> has copy-paste
          subtitle recipes.
        </p>
      </Callout>
    </>
  );
}
