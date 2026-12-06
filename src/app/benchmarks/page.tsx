import { CodeBlock } from "@/components/CodeBlock";
import { Callout } from "@/components/DocsUI";
import { SITE } from "@/lib/constants";
import { docMeta } from "@/lib/metadata";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = docMeta({
  title: "Benchmarks & methodology",
  description:
    "Zephyr benchmark results and methodology: diarization error rate, English word error rate, word timestamps, language switching and streaming latency on public datasets, with run dates, model versions and instructions to run the suite yourself.",
});

/*
 * Every figure on this page must agree, number for number, with the landing site's benchmarks
 * page (landing/src/lib/benchmarks/data.ts, landing/src/content/diarization.ts and
 * landing/src/app/benchmarks/page.tsx). Change them together.
 *
 * Our rows are the production API on 2026-12-05. The other providers' rows are older and each
 * table says so. A figure is about a model, not a company, so every row names the model tested.
 * Wording is as strong as the data allows and no stronger: "lowest" only where we are lowest
 * outright, "level with the best" where the confidence intervals overlap or the figures tie.
 */
const RUN_DATES = {
  ours: "2026-12-05",
  batchOthers: "2026-11-29 and 2026-12-04",
  streamingOthers: "2026-11-04 and 2026-11-05",
} as const;

const BATCH_DATED = `Ours: production API, ${RUN_DATES.ours}. Others: their public APIs, ${RUN_DATES.batchOthers}.`;
const LIVE_DATED = `Ours: production API, ${RUN_DATES.ours}. Others: their public APIs, ${RUN_DATES.streamingOthers}.`;

/** DER at the 0.25 s collar, percent: AMI headset, AMI-SDM, NOTSOFAR-1, DiPCo, pooled. */
const DER: [string, number, number, number, number, number][] = [
  ["Speech Revolutions Zephyr", 21.0, 10.6, 12.1, 26.9, 17.1],
  ["AssemblyAI STT-3.7", 20.6, 25.0, 19.5, 26.6, 22.7],
  ["ElevenLabs Scribe v3", 22.7, 26.7, 21.6, 27.7, 24.6],
  ["Gladia Solaria-3", 22.4, 27.2, 24.2, 29.6, 25.2],
  ["ElevenLabs Scribe v2", 25.6, 30.8, 24.7, 30.5, 27.9],
  ["Deepgram Nova-3", 21.0, 29.0, 28.5, 60.9, 29.7],
];

/**
 * VoxConverse dev, 20 recordings, all 20 scored for every model: DER at the strict 0 s collar
 * and at 0.25 s, percent. The same rows as landing/src/content/diarization.ts (VOXCONVERSE_DER).
 */
const VOXCONVERSE_DATES = { ours: "2026-12-06", others: "2026-12-06" } as const;
const VOXCONVERSE: [string, number, number][] = [
  ["Speech Revolutions Zephyr", 3.6, 2.0],
  ["AssemblyAI STT-3.7", 9.0, 6.6],
  ["Gladia Solaria-3", 10.3, 7.9],
  ["Deepgram Nova-3", 10.5, 8.1],
  ["ElevenLabs Scribe v2", 10.6, 8.1],
  ["ElevenLabs Scribe v3", 11.0, 8.5],
];

/** English WER, 344 files: overall, 95% interval, LibriSpeech clean / other, Earnings21, SPGISpeech. */
const ENGLISH: [string, string, string, string, string, string, string][] = [
  ["Speech Revolutions Zephyr", "7.22", "6.37 to 8.09", "1.39", "3.45", "7.31", "2.69"],
  ["ElevenLabs Scribe v3", "7.30", "6.37 to 8.25", "1.34", "3.22", "7.38", "3.19"],
  ["AssemblyAI STT-3.7", "7.70", "6.83 to 8.63", "1.54", "2.69", "7.80", "2.94"],
  ["ElevenLabs Scribe v2", "7.78", "6.84 to 8.76", "1.20", "3.22", "7.87", "2.77"],
  ["Gladia Solaria-3", "7.80", "6.91 to 8.74", "1.20", "3.57", "7.89", "2.77"],
  ["Deepgram Nova-3", "9.74", "8.38 to 11.42", "2.40", "6.85", "9.84", "3.19"],
];

/** Word timestamps: median start error, share of starts within 100 ms, median end error. */
const TIMESTAMPS: [string, string, string, string][] = [
  ["Speech Revolutions Zephyr", "40 ms", "88%", "20 ms"],
  ["Gladia Solaria-3", "39 ms", "88%", "27 ms"],
  ["AssemblyAI STT-3.7", "40 ms", "85%", "46 ms"],
  ["ElevenLabs Scribe v3", "58 ms", "84%", "20 ms"],
  ["ElevenLabs Scribe v2", "60 ms", "83%", "20 ms"],
  ["Deepgram Nova-3", "65 ms", "71%", "70 ms"],
];

/** Language switching, 80 files. The ElevenLabs rows are here on purpose: lowest WER, no labels. */
const SWITCHING: [string, string, string, string, string][] = [
  ["Speech Revolutions Zephyr", "8.4%", "Yes, per word", "96.8%", "1.89 s"],
  ["Gladia Solaria-1, code switching on", "18.1%", "Yes, per utterance", "95.0%", "1.97 s"],
  ["Deepgram Nova-3, language=multi", "19.8%", "Yes, per word", "62.6%", "2.94 s"],
  ["AssemblyAI STT-3.7, language detection on (run 2026-11-29)", "18.9%", "Not measured", "n/a", "n/a"],
  ["ElevenLabs Scribe v3", "2.9%", "No", "n/a", "n/a"],
  ["ElevenLabs Scribe v2", "3.6%", "No", "n/a", "n/a"],
];

/** Streaming, 10 long English streams: median seconds to live text and to the final. */
const LIVE_SPEED: [string, string, string][] = [
  ["Speech Revolutions Zephyr Realtime", "0.07 s", "0.45 s"],
  ["Deepgram Nova-3", "0.40 s", "0.70 s"],
  ["AssemblyAI Universal-3.6 Pro", "0.74 s", "0.77 s"],
  ["Soniox stt-rt-v6", "0.77 s", "0.33 s"],
  ["ElevenLabs Scribe v2 Realtime", "0.84 s", "1.83 s"],
  ["OpenAI gpt-transcribe", "4.54 s", "1.26 s"],
];

/** Streaming error, percent: Zephyr Realtime, AssemblyAI, Soniox, ElevenLabs, OpenAI. */
const LIVE_SETS: [string, number, number, number, number, number][] = [
  ["Japanese: ReazonSpeech", 16.99, 21.46, 28.87, 26.95, 22.34],
  ["Japanese: JSUT", 5.88, 6.15, 6.38, 7.37, 7.96],
  ["Japanese: Common Voice", 12.52, 14.43, 16.94, 15.67, 14.05],
  ["Japanese: FLEURS", 4.42, 3.93, 3.41, 4.36, 4.95],
  ["Russian: GOLOS crowd", 5.82, 14.86, 18.67, 18.67, 10.64],
  ["Russian: GOLOS far-field", 11.3, 17.83, 19.78, 23.48, 16.74],
  ["Russian: Common Voice", 6.19, 11.57, 10.75, 11.45, 4.91],
  ["Russian: FLEURS", 5.8, 5.65, 4.73, 4.52, 5.29],
];

/** Streaming, 392 short English clips: share transcribed exactly. */
const LIVE_SHORT: [string, string][] = [
  ["Speech Revolutions Zephyr Realtime", "80.4%"],
  ["OpenAI gpt-transcribe", "78.1%"],
  ["Deepgram Nova-3", "78.1%"],
  ["AssemblyAI Universal-3.6 Pro", "77.3%"],
  ["Soniox stt-rt-v6", "75.5%"],
  ["ElevenLabs Scribe v2 Realtime", "75.5%"],
  ["Gladia Solaria-1", "70.2%"],
];

/** Exactly what was called, so a reader can reproduce or contest the run. */
const MODELS: [string, string][] = [
  ["Speech Revolutions", "Zephyr (model: zephyr) for batch and Zephyr Realtime for streaming, as served by the production API"],
  ["AssemblyAI", "STT-3.7"],
  ["ElevenLabs", "Scribe v3 and Scribe v2"],
  ["Gladia", "Solaria-3 (English, diarization, timestamps); Solaria-1 with code switching on (language switching)"],
  ["Deepgram", "Nova-3; language=multi for language switching"],
  ["Streaming", "Speech Revolutions Zephyr Realtime; AssemblyAI Universal-3.6 Pro; Deepgram Nova-3; ElevenLabs Scribe v2 Realtime; Gladia Solaria-1; OpenAI gpt-transcribe; Soniox stt-rt-v6"],
];

const pct = (n: number) => `${n.toFixed(1)}%`;

/** A plain results table; the first row is ours and is set in bold. */
function Results({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row[0]}>
              {row.map((cell, j) => (
                <td key={j}>{i === 0 ? <strong>{cell}</strong> : cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function BenchmarksPage() {
  return (
    <>
      <h1>Benchmarks & methodology</h1>
      <p>
        Zephyr, the Speech Revolutions speech-to-text engine, is evaluated with a
        reproducible, provider-agnostic suite. Every benchmark is generated from{" "}
        <strong>public datasets</strong> with deterministic, seeded scripts and
        is scored the same way for every provider. The harness is public, so you
        can verify the numbers yourself.
      </p>
      <p>
        Measured by Speech Revolutions. Our figures are from the production API on{" "}
        <strong>{RUN_DATES.ours}</strong>. The other providers&apos; figures are from their
        public APIs on earlier dates: {RUN_DATES.batchOthers} for recorded audio, and{" "}
        {RUN_DATES.streamingOthers} for streaming. Their models may have changed since.
      </p>

      <h2 id="summary">Headline results</h2>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Benchmark</th>
              <th>Zephyr</th>
              <th>Best other model tested</th>
              <th>Standing</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Diarization error rate, AMI-SDM</td>
              <td>
                <strong>10.6%</strong>
              </td>
              <td>25.0% (AssemblyAI STT-3.7)</td>
              <td>Lowest</td>
            </tr>
            <tr>
              <td>Diarization error rate, VoxConverse (20 recordings)</td>
              <td>
                <strong>2.0%</strong>
              </td>
              <td>6.6% (AssemblyAI STT-3.7)</td>
              <td>Lowest</td>
            </tr>
            <tr>
              <td>Diarization error rate, pooled (61 meeting recordings)</td>
              <td>
                <strong>17.1%</strong>
              </td>
              <td>22.7% (AssemblyAI STT-3.7)</td>
              <td>Lowest pooled DER</td>
            </tr>
            <tr>
              <td>English word error rate (344 files)</td>
              <td>
                <strong>7.22%</strong>
              </td>
              <td>7.30% (ElevenLabs Scribe v3)</td>
              <td>Level with the best</td>
            </tr>
            <tr>
              <td>Word timestamps, median start error</td>
              <td>
                <strong>40 ms</strong>
              </td>
              <td>39 ms (Gladia Solaria-3), 40 ms (AssemblyAI STT-3.7)</td>
              <td>Level with the best</td>
            </tr>
            <tr>
              <td>Language switching, word error rate</td>
              <td>
                <strong>8.4%</strong>
              </td>
              <td>18.1% (Gladia Solaria-1), among models that label the language</td>
              <td>Lowest WER with language labels</td>
            </tr>
            <tr>
              <td>Streaming, live text after the word (median)</td>
              <td>
                <strong>0.07 s</strong> (Zephyr Realtime)
              </td>
              <td>0.40 s (Deepgram Nova-3)</td>
              <td>Soonest live text</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>Lower is better for every figure in this table.</p>

      <h2 id="diarization">Diarization error rate</h2>
      <p>
        DER measures who spoke when: missed speech, false alarms and speaker confusion, as a
        percentage of speaking time. Lower is better.{" "}
        <strong>These figures are overlap-aware and scored at a 0.25 s collar</strong>, the
        lenient, widely quoted condition and the one quoted throughout this site, on 61 meeting
        recordings from four public datasets. No speaker count was given to any provider.{" "}
        {BATCH_DATED}
      </p>
      <Results
        head={["Model", "AMI headset", "AMI-SDM", "NOTSOFAR-1", "DiPCo", "Pooled"]}
        rows={DER.map(([name, ...v]) => [name, ...v.map(pct)])}
      />
      <p>
        Pooled, Zephyr is at 17.1% against 22.7% for the next best, AssemblyAI STT-3.7. On
        AMI-SDM, meetings recorded on one distant microphone, its error is less than half of
        every other model&apos;s. On AMI headset and DiPCo the best models are within half a
        point of each other at this collar, and AssemblyAI STT-3.7 has the lowest figure on both.
      </p>
      <p>
        At the strict collar of 0 s, the condition most open-source diarization model cards report,
        Zephyr is lowest on all four datasets: 27.7% on AMI headset, 15.6% on AMI-SDM, 28.5% on
        NOTSOFAR-1 and 37.8% on DiPCo, and 24.9% pooled (95% interval 22.3 to 27.4) against
        32.9% (30.2 to 35.5) for AssemblyAI STT-3.7. The intervals do not overlap. The suite
        prints both collars on every run, overall and per dataset; when you compare against a
        published model card, use the strict figures.
      </p>

      <h3 id="voxconverse">Interviews and talk shows: VoxConverse</h3>
      <p>
        Twenty recordings from the VoxConverse dev set, with two to four speakers and three to
        twenty minutes each: closer to podcast and interview audio than the meeting sets. They
        are scored the same way and are not part of the pooled figure above. Ours: production
        API, <strong>{VOXCONVERSE_DATES.ours}</strong>. Others: their public APIs,{" "}
        {VOXCONVERSE_DATES.others}. Zephyr scored 3.6% at the strict collar and 2.0% at 0.25 s,
        against 9.0% and 6.6% for AssemblyAI STT-3.7, the next lowest. All 20 files were scored
        for every model.
      </p>
      <Results
        head={["Model", "DER, strict", "DER, 0.25 s collar"]}
        rows={VOXCONVERSE.map(([name, strict, collar]) => [name, pct(strict), pct(collar)])}
      />
      <p>
        Most of the difference is in missed speech and false alarms: Zephyr misses four to five
        times less speech than the other models (0.9% of speaking time against 3.8% to 4.6%),
        and marks less than half as much silence or noise as someone talking (1.9% against 4.7%
        to 5.2%). On speaker confusion AssemblyAI STT-3.7 is lowest, at 0.2% against our 0.9%.
      </p>

      <h2 id="wer">English word error rate</h2>
      <p>
        344 files from LibriSpeech, Earnings21 and SPGISpeech, with the same text normaliser for
        every provider and no language hint for anyone. Zephyr&apos;s 7.22% is the lowest figure
        in the table and <strong>level with ElevenLabs Scribe v3</strong> at 7.30%: the 95%
        intervals overlap, so this is a tie at the top, not a win. {BATCH_DATED}
      </p>
      <Results
        head={["Model", "All 344", "95% interval", "LibriSpeech clean", "LibriSpeech other", "Earnings21", "SPGISpeech"]}
        rows={ENGLISH.map(([name, overall, ci, ...sets]) => [name, `${overall}%`, ci, ...sets.map((s) => `${s}%`)])}
      />
      <p>
        Zephyr has the lowest figure on Earnings21, real earnings calls, and on SPGISpeech,
        financial speech with domain vocabulary. On SPGISpeech the next two models, at 2.77%, are
        within its interval.
      </p>

      <h2 id="timestamps">Word timestamps</h2>
      <p>
        How far each word&apos;s timestamp is from where the word really is in the audio, over
        20 files and more than 80,000 matched words. The figures are <strong>medians</strong>.
        Zephyr is <strong>level with the best</strong> on the start of the word, and joint lowest
        on the end. {BATCH_DATED}
      </p>
      <Results
        head={["Model", "Start error, median", "Starts within 100 ms", "End error, median"]}
        rows={TIMESTAMPS}
      />

      <h2 id="language-switching">Language switching</h2>
      <p>
        80 files in which the speaker changes language mid-file, across 14 languages, with no
        language hint and each provider in its documented code-switching mode. Among the
        providers that <strong>label the language</strong> of each word or segment, Zephyr has
        the lowest word error rate, at less than half of the next, and finds 96.8% of the
        switches. Ours: production API, {RUN_DATES.ours}. Others: their public APIs, 2026-12-04.
      </p>
      <Results
        head={["Model", "WER", "Language labels", "Switches detected", "Detection delay"]}
        rows={SWITCHING}
      />
      <p>
        ElevenLabs Scribe has the lowest word error rate on these files and returns no language
        labels. If you only need the words, that is the figure to look at; if you need to know
        which language each word is in, Zephyr&apos;s is. On switch detection Zephyr and Gladia
        Solaria-1 are level.
      </p>

      <h2 id="streaming">Streaming</h2>
      <p>
        <Link href="/streaming">Real-time streaming</Link> is served by{" "}
        <strong>Zephyr Realtime</strong>. Live transcription is measured on the same audio for
        every provider. On 10 long English streams, a word is on screen a{" "}
        <strong>median 0.07 s</strong> after it is spoken, sooner than on the five other
        providers measured, and the final result arrives a median 0.45 s after the utterance
        ends, faster than all but Soniox stt-rt-v6. Ours was measured over the internet while
        batch jobs shared the same GPUs. {LIVE_DATED}
      </p>
      <Results
        head={["Model", "Live text after the word, median", "Final after the utterance, median"]}
        rows={LIVE_SPEED}
      />

      <h3 id="streaming-ja-ru">Japanese and Russian</h3>
      <p>
        Error rate on public test sets, the first 100 utterances of each (99 on FLEURS Russian),
        one utterance per stream, with the language given: character error rate for Japanese,
        word error rate for Russian. Zephyr Realtime has the{" "}
        <strong>lowest error on three of the four Japanese sets and on both GOLOS sets</strong>.
        Soniox stt-rt-v6 is lower on FLEURS Japanese, OpenAI gpt-transcribe on Common Voice
        Russian and ElevenLabs Scribe v2 Realtime on FLEURS Russian. {LIVE_DATED}
      </p>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Set</th>
              <th>Zephyr Realtime</th>
              <th>AssemblyAI Universal-3.6 Pro</th>
              <th>Soniox stt-rt-v6</th>
              <th>ElevenLabs Scribe v2 Realtime</th>
              <th>OpenAI gpt-transcribe</th>
            </tr>
          </thead>
          <tbody>
            {LIVE_SETS.map(([set, ...values]) => {
              const best = Math.min(...values);
              return (
                <tr key={set}>
                  <td>{set}</td>
                  {values.map((v, i) => (
                    <td key={i}>{v === best ? <strong>{pct(v)}</strong> : pct(v)}</td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p>The lowest figure in each row is in bold, whoever it belongs to.</p>

      <h3 id="streaming-short">Short English utterances</h3>
      <p>
        392 short English clips in the style of voice-agent traffic, one clip per stream. In our
        test Zephyr Realtime returned the{" "}
        <strong>most exact transcripts of the providers tested</strong>, 80.4% against 78.1% for
        the next best, with the final a median 0.28 s after the audio ends. {LIVE_DATED}
      </p>
      <Results head={["Model", "Transcribed exactly"]} rows={LIVE_SHORT} />

      <h2 id="models">What was tested</h2>
      <p>
        Every provider was called through its own public API with the features the metric
        needs. Speech recognition moves quickly, so the exact models and the dates matter as
        much as the numbers.
      </p>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Provider</th>
              <th>Model</th>
            </tr>
          </thead>
          <tbody>
            {MODELS.map(([provider, model]) => (
              <tr key={provider}>
                <td>{provider}</td>
                <td>{model}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Soniox, OpenAI and Mistral are not in the recorded-audio tables because their runs could
        not be completed.
      </p>

      <Callout title="The same numbers, charted" tone="info">
        <p>
          The <a href={`${SITE.landingUrl}/benchmarks`}>benchmarks page on the main site</a>{" "}
          charts these results. The two pages carry the same figures; this one also explains{" "}
          <em>what</em> is measured and <em>how to reproduce it</em>.
        </p>
      </Callout>

      <h2 id="measured">What is measured</h2>
      <p>The suite has six recorded-audio benchmarks, each from public data:</p>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Benchmark</th>
              <th>Dataset(s)</th>
              <th>Measures</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>WER</td>
              <td>LibriSpeech clean/other, Earnings21, SPGISpeech</td>
              <td>Word error rate (accuracy), with a 95% interval</td>
            </tr>
            <tr>
              <td>Entity accuracy</td>
              <td>Earnings21 (spaCy NER)</td>
              <td>Precision / recall / F1 on named entities</td>
            </tr>
            <tr>
              <td>Diarization</td>
              <td>AMI-SDM, AMI Mix-Headset, NOTSOFAR-1, DiPCo (pooled); VoxConverse dev (reported separately)</td>
              <td>
                DER at the standard 0.25 s collar (the figure on this site), strict
                DER at collar 0, cpWER, speaker error, missed speech, false alarm —
                overall and per dataset, all overlap-aware
              </td>
            </tr>
            <tr>
              <td>Timestamps</td>
              <td>AMI (word-level refs)</td>
              <td>Word start/end error (median and mean), within-50/100/200 ms</td>
            </tr>
            <tr>
              <td>Multilingual</td>
              <td>FLEURS (14 languages)</td>
              <td>WER per language (CER for zh/ja)</td>
            </tr>
            <tr>
              <td>Language switching</td>
              <td>FLEURS (generated)</td>
              <td>WER, switch-boundary WER, switch detection, switch latency</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        The tables above cover the benchmarks where Zephyr leads or is level with the best.
        Multilingual and entity accuracy are measured by the same suite and are not charted: we
        do not lead on either. The streaming results use ReazonSpeech, JSUT, GOLOS, Common Voice
        and FLEURS, paced in real time.
      </p>

      <h2 id="reproduce">Reproduce it yourself</h2>
      <p>
        The suite is the{" "}
        <a href="https://github.com/SpeechRevolutions/benchmarks">
          SpeechRevolutions/benchmarks
        </a>{" "}
        repository. It calls the production API through the published{" "}
        <code>speechrevolutions</code> SDK, so there is nothing to host. To
        benchmark another provider, supply that provider&apos;s API key. Every
        provider&apos;s output is normalized to the same transcript shape, so
        scoring is identical.
      </p>
      <CodeBlock
        language="bash"
        code={`git clone https://github.com/SpeechRevolutions/benchmarks
cd benchmarks

pip install -r requirements.txt
python -m spacy download en_core_web_sm          # entity benchmark

# 1. Build the frozen datasets from public sources (deterministic).
#    The audio is not committed, so this step is required.
python -m benchmarks.datasets.prepare_all

# 2. Run one benchmark, or all of them, against our production API
export SPEECHREVOLUTIONS_API_KEY=stt_...
python -m benchmarks.cli run wer
python -m benchmarks.cli run all

# 3. Run against another provider (needs that provider's API key)
DEEPGRAM_API_KEY=... python -m benchmarks.cli run all --provider deepgram
ASSEMBLYAI_API_KEY=... python -m benchmarks.cli run all --provider assemblyai`}
      />
      <p>
        <code>python -m benchmarks.cli list</code> shows every benchmark and
        provider. Results are written as JSON, Markdown, and CSV. Run every
        command above from the repository root.
      </p>

      <h2 id="methodology">Methodology</h2>
      <ul>
        <li>
          WER uses the standard Whisper text normalizers, with no language hint for any
          provider. Diarization DER is overlap-aware and scored at the same 0.25 s collar for
          every provider, with strict collar-0 figures reported alongside.
        </li>
        <li>
          Confidence intervals are 95% bootstrap intervals. Where two models&apos; intervals
          overlap, this page calls them level.
        </li>
        <li>
          When a metric needs data a provider doesn&apos;t return (for example,
          per-word language labels for switch latency, or word timestamps from a
          text-only API), it is reported as <code>null</code>, never estimated.
        </li>
        <li>
          Custom-vocabulary glossaries, when used, are applied identically to
          every provider that supports keywords, through that provider&apos;s
          native parameter.
        </li>
        <li>
          Streaming delays are medians. Live-text delay runs from the end of a word to its first
          appearance in a partial result; final delay runs from the end of the utterance to its
          final result.
        </li>
      </ul>

      <Callout title="Test on your own audio" tone="tip">
        <p>
          The harness is public and deterministic. Clone it and run it on your
          own audio against the providers you care about. Your own data is the
          most relevant benchmark (see the{" "}
          <Link href="/migrate/playbook">migration playbook</Link>).
        </p>
      </Callout>
    </>
  );
}
