import { DER_MODELS_WORD, DER_RECORDINGS, RUN_ON, SUITE_BY_POOLED, pct1 } from "@/content/benchmarks";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeTabs } from "@/components/CodeTabs";
import { Callout } from "@/components/DocsUI";
import { docMeta } from "@/lib/metadata";
import { SITE } from "@/lib/constants";
import type { Metadata } from "next";
import Link from "next/link";

const [DER_OURS, DER_NEXT] = SUITE_BY_POOLED;


export const metadata: Metadata = docMeta({
  title: "Speaker diarization: label who said what",
  description:
    "Turn on speaker_labels to label who spoke each segment: per-word speaker tags, speaker turns in .utterances, and how to render them in your app.",
});

export default function DiarizationGuidePage() {
  return (
    <>
      <h1>Speaker diarization</h1>
      <p>
        Diarization answers &quot;who spoke when.&quot; Speech Revolutions labels
        the speaker of each segment and of every word, so you can render a
        transcript as a conversation.
      </p>

      <Callout title="Benchmark results" tone="tip">
        <p>
          In our public benchmark suite, Zephyr has the{" "}
          <strong>lowest pooled diarization error rate (DER)</strong> of the {DER_MODELS_WORD} models
          tested: {pct1(DER_OURS.pooled)} against {pct1(DER_NEXT.pooled)} for {DER_NEXT.provider}{" "}
          {DER_NEXT.model}, on {DER_RECORDINGS} meeting recordings at a 0.25 s collar (our production
          API on {RUN_ON.ours}). Some providers don&apos;t support diarization at all,
          including OpenAI&apos;s <code>gpt-4o-transcribe</code> (as of July
          2026). See the{" "}
          <Link href="/benchmarks">benchmarks page</Link> for the full
          provider-by-provider numbers and methodology, and{" "}
          <a href={`${SITE.landingUrl}/best-speaker-diarization-api`}>
            speaker diarization measured across {DER_MODELS_WORD} models
          </a>{" "}
          for interview and meeting audio side by side.
        </p>
      </Callout>

      <h2 id="enable">Turn it on</h2>
      <p>
        Set <code>speaker_labels=true</code>. Diarization is an add-on, $0.02 per audio hour on
        top of the base rate. <code>diarize</code> is a Deepgram-compatible alias for the same
        option, so code ported from Deepgram works unchanged.
      </p>
      <CodeTabs
        tabs={[
          {
            label: "Python",
            language: "python",
            code: `# speaker_labels turns diarization on (+$0.02 per audio hour).
result = client.transcribe("meeting.mp3", speaker_labels=True)

# diarize is a Deepgram-compatible alias for speaker_labels
result = client.transcribe("meeting.mp3", diarize=True)`,
          },
          {
            label: "JavaScript",
            language: "ts",
            code: `// speakerLabels turns diarization on (+$0.02 per audio hour).
const result = await client.transcribe("meeting.mp3", { speakerLabels: true });

// diarize is a Deepgram-compatible alias for speakerLabels
const r2 = await client.transcribe("meeting.mp3", { diarize: true });`,
          },
          {
            label: "Go",
            language: "go",
            code: `// SpeakerLabels turns diarization on (+$0.02 per audio hour).
result, err := client.Transcribe(ctx, "meeting.mp3", stt.TranscribeOptions{
	SpeakerLabels: stt.Bool(true),
}, nil)

// Diarize is a Deepgram-compatible alias for SpeakerLabels
result, err = client.Transcribe(ctx, "meeting.mp3", stt.TranscribeOptions{
	Diarize: stt.Bool(true),
}, nil)`,
          },
          {
            label: "C#",
            language: "csharp",
            code: `// SpeakerLabels turns diarization on (+$0.02 per audio hour).
var result = await client.TranscribeAsync("meeting.mp3",
    new TranscribeOptions { SpeakerLabels = true });

// Diarize is a Deepgram-compatible alias for SpeakerLabels
result = await client.TranscribeAsync("meeting.mp3",
    new TranscribeOptions { Diarize = true });`,
          },
        ]}
      />

      <h2 id="utterances">Speaker turns: .utterances</h2>
      <p>
        <code>result.utterances</code> is an AssemblyAI-style list of
        contiguous speaker turns. Each utterance has a <code>speaker</code>,{" "}
        <code>text</code>, the <code>start</code>/<code>end</code> of the turn,
        and the <code>words</code> in it.
      </p>
      <CodeTabs
        tabs={[
          {
            label: "Python",
            language: "python",
            code: `result = client.transcribe("meeting.mp3", speaker_labels=True)

for u in result.utterances:
    print(f"[{u.start:.1f}s] {u.speaker}: {u.text}")
# [0.5s] SPEAKER_1: Hi, thanks for joining.
# [3.2s] SPEAKER_2: Happy to be here.`,
          },
          {
            label: "JavaScript",
            language: "ts",
            code: `const result = await client.transcribe("meeting.mp3", { speakerLabels: true });

for (const u of result.utterances) {
  console.log(\`[\${u.start.toFixed(1)}s] \${u.speaker}: \${u.text}\`);
}
// [0.5s] SPEAKER_1: Hi, thanks for joining.
// [3.2s] SPEAKER_2: Happy to be here.`,
          },
          {
            label: "Go",
            language: "go",
            code: `result, err := client.Transcribe(ctx, "meeting.mp3", stt.TranscribeOptions{
	SpeakerLabels: stt.Bool(true),
}, nil)
if err != nil {
	log.Fatal(err)
}

for _, u := range result.Utterances {
	start := 0.0
	if u.Start != nil {
		start = *u.Start
	}
	fmt.Printf("[%.1fs] %s: %s\\n", start, u.Speaker, u.Text)
}
// [0.5s] SPEAKER_1: Hi, thanks for joining.
// [3.2s] SPEAKER_2: Happy to be here.`,
          },
          {
            label: "C#",
            language: "csharp",
            code: `var result = await client.TranscribeAsync("meeting.mp3",
    new TranscribeOptions { SpeakerLabels = true });

foreach (var u in result.Utterances)
    Console.WriteLine($"[{u.Start:F1}s] {u.Speaker}: {u.Text}");
// [0.5s] SPEAKER_1: Hi, thanks for joining.
// [3.2s] SPEAKER_2: Happy to be here.`,
          },
        ]}
      />

      <h2 id="per-word">Per-word speakers: .words</h2>
      <p>
        Every entry in <code>result.words</code> also has a{" "}
        <code>speaker</code> alongside its{" "}
        <Link href="/guides/timestamps">timestamps</Link>. Utterances are runs
        of consecutive words with the same speaker. Use the per-word labels for
        finer control, such as highlighting the current speaker word by word.
      </p>
      <CodeBlock
        language="python"
        code={`for w in result.words[:4]:
    print(w.speaker, w.word, w.start, w.end)
# SPEAKER_1 Hi 0.50 0.68
# SPEAKER_1 thanks 0.68 0.99`}
      />

      <h2 id="render">Render speaker turns</h2>
      <p>
        To display a conversation, iterate over <code>utterances</code>. Each
        one is already a single turn, so print one block per utterance,
        optionally mapping labels like <code>SPEAKER_1</code> to display
        names.
      </p>
      <CodeTabs
        tabs={[
          {
            label: "Python",
            language: "python",
            code: `NAMES = {"SPEAKER_1": "Host", "SPEAKER_2": "Guest"}

def format_ts(seconds: float) -> str:
    m, s = divmod(int(seconds), 60)
    return f"{m:02d}:{s:02d}"

for u in result.utterances:
    name = NAMES.get(u.speaker, u.speaker)
    print(f"{format_ts(u.start)}  {name}\\n  {u.text}\\n")`,
          },
          {
            label: "JavaScript",
            language: "ts",
            code: `const NAMES = { SPEAKER_1: "Host", SPEAKER_2: "Guest" };

const formatTs = (s) => {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return \`\${String(m).padStart(2, "0")}:\${String(sec).padStart(2, "0")}\`;
};

for (const u of result.utterances) {
  const name = NAMES[u.speaker] ?? u.speaker;
  console.log(\`\${formatTs(u.start)}  \${name}\\n  \${u.text}\\n\`);
}`,
          },
          {
            label: "Go",
            language: "go",
            code: `var names = map[string]string{"SPEAKER_1": "Host", "SPEAKER_2": "Guest"}

formatTs := func(seconds float64) string {
	d := int(seconds)
	return fmt.Sprintf("%02d:%02d", d/60, d%60)
}

for _, u := range result.Utterances {
	name, ok := names[u.Speaker]
	if !ok {
		name = u.Speaker
	}
	start := 0.0
	if u.Start != nil {
		start = *u.Start
	}
	fmt.Printf("%s  %s\\n  %s\\n\\n", formatTs(start), name, u.Text)
}`,
          },
          {
            label: "C#",
            language: "csharp",
            code: `var names = new Dictionary<string, string>
{
    ["SPEAKER_1"] = "Host",
    ["SPEAKER_2"] = "Guest",
};

static string FormatTs(double seconds) =>
    TimeSpan.FromSeconds(seconds).ToString(@"mm\\:ss");

foreach (var u in result.Utterances)
{
    var name = names.TryGetValue(u.Speaker ?? "", out var n) ? n : u.Speaker;
    Console.WriteLine($"{FormatTs(u.Start ?? 0)}  {name}\\n  {u.Text}\\n");
}`,
          },
        ]}
      />

      <Callout title="Speaker label format" tone="info">
        <p>
          Speaker labels are string IDs that are stable within a job (for example,{" "}
          <code>SPEAKER_1</code>, <code>SPEAKER_2</code>). If you export a
          Deepgram-shaped response with <code>result.to_deepgram()</code>, those
          IDs become integer speaker indices to match Deepgram&apos;s schema.
        </p>
      </Callout>

      <h2 id="migrating">Migrating from Deepgram</h2>
      <p>
        Besides the <code>diarize</code> alias, <code>result.to_deepgram()</code>{" "}
        returns Deepgram&apos;s pre-recorded response shape, including{" "}
        <code>results.utterances</code> with integer <code>speaker</code>{" "}
        indices, so your existing parsing code keeps working. See the{" "}
        <Link href="/migrate/playbook">migration playbook</Link>.
      </p>

      <Callout title="Related" tone="tip">
        <p>
          <Link href="/guides/timestamps">Timestamps</Link> covers the per-word{" "}
          <code>start</code>/<code>end</code> that diarization builds on.{" "}
          <Link href="/cookbook#speakers">The cookbook</Link> has a copy-paste
          speaker-labels recipe.
        </p>
      </Callout>
    </>
  );
}
