import { CodeBlock } from "@/components/CodeBlock";
import {
  DER_COMPONENTS,
  DER_RECORDINGS,
  LIVE_BEST_FINAL,
  LIVE_NEXT_PARTIAL,
  LIVE_OTHERS_WORD,
  LIVE_OURS,
  LIVE_SETS as LIVE_SET_DATA,
  NumberWord,
  RUN_ON,
  SHORT,
  SHORT_NEXT,
  SHORT_OURS,
  SPGI_NEXT,
  STREAMING,
  SUITE_BY_POOLED,
  SWITCHING as SWITCHING_DATA,
  SWITCH_LABELLED_OTHERS,
  SWITCH_OURS,
  TIMESTAMPS as TIMESTAMP_DATA,
  TS_OURS,
  VOX_NEXT_BY_COLLAR,
  VOX_OURS,
  VOX_RECORDINGS,
  VOX_ROWS,
  WER,
  WER_BEST_OTHER,
  WER_OURS,
  bestOtherOn,
  interval,
  ms,
  pct2,
  sec2,
  speedName,
  switchLabel,
  voxName,
} from "@/content/benchmarks";
import { Callout } from "@/components/DocsUI";
import { SITE } from "@/lib/constants";
import { docMeta } from "@/lib/metadata";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = docMeta({
  title: "Speech-to-text benchmarks and methodology",
  description:
    "Zephyr's diarization error rate, word error rate, timestamps, language switching and streaming latency on public datasets, with run dates and the harness.",
});

/*
 * Every figure on this page comes from content/benchmark-results.json, a byte-identical copy of
 * landing/src/content/benchmark-results.json (scripts/check-claims.mjs compares them before
 * every build), so this page and the landing site's benchmarks page cannot disagree.
 *
 * Our rows are the production API; the other providers' rows are older and each table says so.
 * A figure is about a model, not a company, so every row names the model tested. Wording is as
 * strong as the data allows and no stronger: "lowest" only where we are lowest outright, "level
 * with the best" where the confidence intervals overlap or the figures tie. The check script
 * fails the build if a sentence below stops being true of the JSON.
 */
const RUN_DATES = {
  ours: RUN_ON.ours,
  batchOthers: RUN_ON.batchOthers,
  streamingOthers: RUN_ON.streamingOthers,
} as const;

const BATCH_DATED = `Ours: production API, ${RUN_DATES.ours}. Others: their public APIs, ${RUN_DATES.batchOthers}.`;
const LIVE_DATED = `Ours: production API, ${RUN_DATES.ours}. Others: their public APIs, ${RUN_DATES.streamingOthers}.`;

/** DER at the 0.25 s collar, percent: AMI headset, AMI-SDM, NOTSOFAR-1, DiPCo, pooled. */
const DER: [string, number, number, number, number, number][] = SUITE_BY_POOLED.map((r) => [
  `${r.provider} ${r.model}`,
  r.amiHeadset,
  r.ami,
  r.notsofar,
  r.dipco,
  r.pooled,
]);
const [DER_OURS, DER_NEXT] = SUITE_BY_POOLED;
const DER_NEXT_NAME = `${DER_NEXT.provider} ${DER_NEXT.model}`;
const AMI_NEXT = bestOtherOn("ami");

/**
 * VoxConverse dev, all recordings scored for every model: DER at the strict 0 s collar and at
 * 0.25 s, percent, best first by strict.
 */
const VOXCONVERSE_DATES = { ours: RUN_ON.voxconverseOurs, others: RUN_ON.voxconverseOthers } as const;
const VOXCONVERSE: [string, number, number][] = VOX_ROWS.map((r) => [voxName(r), r.strict, r.collar]);
const [VOX_US, VOX_2] = VOX_ROWS;

/** English WER: overall, 95% interval, LibriSpeech clean / other, Earnings21, SPGISpeech. */
const ENGLISH: string[][] = WER.rows.map((r) => [r.name, r.overall.toFixed(2), interval(r.ci), ...r.sets.map((v) => v.toFixed(2))]);

/** Word timestamps: median start error, share of starts within 100 ms, median end error. */
const TIMESTAMPS: string[][] = TIMESTAMP_DATA.rows.map((r) => [r.name, ms(r.startMs), `${r.within100}%`, ms(r.endMs)]);
/** The other models at or below our median word-start error. */
const TS_LEVEL = TIMESTAMP_DATA.rows.filter((r) => !r.ours && r.startMs <= TS_OURS.startMs);

/** Language switching. The ElevenLabs rows are here on purpose: lowest WER, no labels. */
const SWITCHING: string[][] = SWITCHING_DATA.rows.map((r) => [
  switchLabel(r),
  `${r.wer.toFixed(1)}%`,
  r.labels,
  r.detection === null ? "n/a" : `${r.detection.toFixed(1)}%`,
  r.latencyS === null ? "n/a" : sec2(r.latencyS),
]);
const SWITCH_NEXT = SWITCH_LABELLED_OTHERS[0];

/** Streaming, long English streams: median seconds to live text and to the final. */
const LIVE_SPEED: string[][] = STREAMING.speed.map((r) => [speedName(r), sec2(r.partialS), sec2(r.finalS)]);

/** Streaming error, percent: Zephyr Realtime, AssemblyAI, Soniox, ElevenLabs, OpenAI. */
const LIVE_SETS: [string, ...number[]][] = LIVE_SET_DATA.rows.map((r) => [`${r.language}: ${r.set}`, ...r.values]);

/** Streaming, short English clips: share transcribed exactly. */
const LIVE_SHORT: string[][] = SHORT.rows.map((r) => [r.name, `${r.exact.toFixed(1)}%`]);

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
                <strong>{pct(DER_OURS.ami)}</strong>
              </td>
              <td>
                {pct(AMI_NEXT.ami)} ({AMI_NEXT.provider} {AMI_NEXT.model})
              </td>
              <td>Lowest</td>
            </tr>
            <tr>
              <td>Diarization error rate, VoxConverse ({VOX_RECORDINGS} recordings)</td>
              <td>
                <strong>{pct(VOX_OURS.collar)}</strong>
              </td>
              <td>
                {pct(VOX_NEXT_BY_COLLAR.collar)} ({voxName(VOX_NEXT_BY_COLLAR)})
              </td>
              <td>Lowest</td>
            </tr>
            <tr>
              <td>Diarization error rate, pooled ({DER_RECORDINGS} meeting recordings)</td>
              <td>
                <strong>{pct(DER_OURS.pooled)}</strong>
              </td>
              <td>
                {pct(DER_NEXT.pooled)} ({DER_NEXT_NAME})
              </td>
              <td>Lowest pooled DER</td>
            </tr>
            <tr>
              <td>English word error rate ({WER.files} files)</td>
              <td>
                <strong>{pct2(WER_OURS.overall)}</strong>
              </td>
              <td>
                {pct2(WER_BEST_OTHER.overall)} ({WER_BEST_OTHER.name})
              </td>
              <td>Level with the best</td>
            </tr>
            <tr>
              <td>Word timestamps, median start error</td>
              <td>
                <strong>{ms(TS_OURS.startMs)}</strong>
              </td>
              <td>{TS_LEVEL.map((r) => `${ms(r.startMs)} (${r.name})`).join(", ")}</td>
              <td>Level with the best</td>
            </tr>
            <tr>
              <td>Language switching, word error rate</td>
              <td>
                <strong>{pct(SWITCH_OURS.wer)}</strong>
              </td>
              <td>
                {pct(SWITCH_NEXT.wer)} ({SWITCH_NEXT.name}), among models that label the language
              </td>
              <td>Lowest WER with language labels</td>
            </tr>
            <tr>
              <td>Streaming, live text after the word (median)</td>
              <td>
                <strong>{sec2(LIVE_OURS.partialS)}</strong> ({LIVE_OURS.model})
              </td>
              <td>
                {sec2(LIVE_NEXT_PARTIAL.partialS)} ({speedName(LIVE_NEXT_PARTIAL)})
              </td>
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
        lenient, widely quoted condition and the one quoted throughout this site, on{" "}
        {DER_RECORDINGS} meeting recordings from four public datasets. No speaker count was given to any provider.{" "}
        {BATCH_DATED}
      </p>
      <Results
        head={["Model", "AMI headset", "AMI-SDM", "NOTSOFAR-1", "DiPCo", "Pooled"]}
        rows={DER.map(([name, ...v]) => [name, ...v.map(pct)])}
      />
      <p>
        Pooled, Zephyr is at {pct(DER_OURS.pooled)} against {pct(DER_NEXT.pooled)} for the next
        best, {DER_NEXT_NAME}. On AMI-SDM, meetings recorded on one distant microphone, its
        error is less than half of every other model&apos;s. On AMI headset and DiPCo the best
        models are within half a point of each other at this collar, and {DER_NEXT_NAME} has
        the lowest figure on both.
      </p>
      <p>
        At the strict collar of 0 s, the condition most open-source diarization model cards report,
        Zephyr is lowest on all four datasets: {pct(DER_OURS.strict!.amiHeadset)} on AMI headset,{" "}
        {pct(DER_OURS.strict!.ami)} on AMI-SDM, {pct(DER_OURS.strict!.notsofar)} on NOTSOFAR-1 and{" "}
        {pct(DER_OURS.strict!.dipco)} on DiPCo, and {pct(DER_OURS.pooledStrict)} pooled (95% interval{" "}
        {interval(DER_OURS.pooledStrictCi!, 1)}) against {pct(DER_NEXT.pooledStrict)} (
        {interval(DER_NEXT.pooledStrictCi!, 1)}) for {DER_NEXT_NAME}. The intervals do not overlap. The suite
        prints both collars on every run, overall and per dataset; when you compare against a
        published model card, use the strict figures.
      </p>

      <h3 id="voxconverse">Interviews and talk shows: VoxConverse</h3>
      <p>
        {NumberWord(VOX_RECORDINGS)} recordings from the VoxConverse dev set, with two to four speakers and three to
        twenty minutes each: closer to podcast and interview audio than the meeting sets. They
        are scored the same way and are not part of the pooled figure above. Ours: production
        API, <strong>{VOXCONVERSE_DATES.ours}</strong>. Others: their public APIs,{" "}
        {VOXCONVERSE_DATES.others}. Zephyr scored {pct(VOX_US.strict)} at the strict collar and{" "}
        {pct(VOX_US.collar)} at 0.25 s, against {pct(VOX_2.strict)} and {pct(VOX_2.collar)} for{" "}
        {voxName(VOX_2)}, the next lowest. All {VOX_RECORDINGS} files were scored for every model.
      </p>
      <Results
        head={["Model", "DER, strict", "DER, 0.25 s collar"]}
        rows={VOXCONVERSE.map(([name, strict, collar]) => [name, pct(strict), pct(collar)])}
      />
      <p>
        Most of the difference is in missed speech and false alarms: Zephyr misses four to five
        times less speech than the other models ({pct(DER_COMPONENTS.ours.missedSpeech)} of speaking
        time against {pct(DER_COMPONENTS.othersMissedSpeech[0])} to{" "}
        {pct(DER_COMPONENTS.othersMissedSpeech[1])}), and marks less than half as much silence or
        noise as someone talking ({pct(DER_COMPONENTS.ours.falseAlarm)} against{" "}
        {pct(DER_COMPONENTS.othersFalseAlarm[0])} to {pct(DER_COMPONENTS.othersFalseAlarm[1])}). On
        speaker confusion {DER_COMPONENTS.lowestConfusion.name} is lowest, at{" "}
        {pct(DER_COMPONENTS.lowestConfusion.value)} against our{" "}
        {pct(DER_COMPONENTS.ours.speakerConfusion)}.
      </p>

      <h2 id="wer">English word error rate</h2>
      <p>
        {WER.files} files from LibriSpeech, Earnings21 and SPGISpeech, with the same text
        normaliser for every provider and no language hint for anyone. Zephyr&apos;s{" "}
        {pct2(WER_OURS.overall)} is the lowest figure in the table and{" "}
        <strong>level with {WER_BEST_OTHER.name}</strong> at {pct2(WER_BEST_OTHER.overall)}: the
        95% intervals overlap, so this is a tie at the top, not a win. {BATCH_DATED}
      </p>
      <Results
        head={["Model", `All ${WER.files}`, "95% interval", "LibriSpeech clean", "LibriSpeech other", "Earnings21", "SPGISpeech"]}
        rows={ENGLISH.map(([name, overall, ci, ...sets]) => [name, `${overall}%`, ci, ...sets.map((s) => `${s}%`)])}
      />
      <p>
        Zephyr has the lowest figure on Earnings21, real earnings calls, and on SPGISpeech,
        financial speech with domain vocabulary. On SPGISpeech the next two models, at{" "}
        {pct2(SPGI_NEXT)}, are within its interval.
      </p>

      <h2 id="timestamps">Word timestamps</h2>
      <p>
        How far each word&apos;s timestamp is from where the word really is in the audio, over{" "}
        {TIMESTAMP_DATA.files} files and more than {TIMESTAMP_DATA.words} matched words. The figures are <strong>medians</strong>.
        Zephyr is <strong>level with the best</strong> on the start of the word, and joint lowest
        on the end. {BATCH_DATED}
      </p>
      <Results
        head={["Model", "Start error, median", "Starts within 100 ms", "End error, median"]}
        rows={TIMESTAMPS}
      />

      <h2 id="language-switching">Language switching</h2>
      <p>
        {SWITCHING_DATA.files} files in which the speaker changes language mid-file, across{" "}
        {SWITCHING_DATA.languages} languages, with no
        language hint and each provider in its documented code-switching mode. Among the
        providers that <strong>label the language</strong> of each word or segment, Zephyr has
        the lowest word error rate, at less than half of the next, and finds{" "}
        {SWITCH_OURS.detection!.toFixed(1)}% of the switches. Ours: production API,{" "}
        {RUN_DATES.ours}. Others: their public APIs, {RUN_ON.switchingOthers}.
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
        every provider. On {STREAMING.streams} long English streams, a word is on screen a{" "}
        <strong>median {sec2(LIVE_OURS.partialS)}</strong> after it is spoken, sooner than on
        the {LIVE_OTHERS_WORD} other providers measured, and the final result arrives a median{" "}
        {sec2(LIVE_OURS.finalS)} after the utterance ends, faster than all but{" "}
        {speedName(LIVE_BEST_FINAL)}. Ours was measured over the internet while batch jobs shared
        the same GPUs. {LIVE_DATED}
      </p>
      <Results
        head={["Model", "Live text after the word, median", "Final after the utterance, median"]}
        rows={LIVE_SPEED}
      />

      <h3 id="streaming-ja-ru">Japanese and Russian</h3>
      <p>
        Error rate on public test sets, the first {LIVE_SET_DATA.utterances} utterances of each (99 on FLEURS Russian),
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
        {SHORT.clips} short English clips in the style of voice-agent traffic, one clip per stream.
        In our test Zephyr Realtime returned the{" "}
        <strong>most exact transcripts of the providers tested</strong>,{" "}
        {SHORT_OURS.exact.toFixed(1)}% against {SHORT_NEXT.exact.toFixed(1)}% for the next best,
        with the final a median {sec2(SHORT.oursFinalMedianS)} after the audio ends. {LIVE_DATED}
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
