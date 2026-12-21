#!/usr/bin/env node
/**
 * Benchmark claims check. Runs before every build (`prebuild`) and as `npm run check:claims`.
 *
 * Identical file in landing/scripts/ and docs/scripts/. It does two things:
 *
 *   1. The benchmark data must be one file. landing/src/content/benchmark-results.json is the
 *      one to edit; docs/src/content/benchmark-results.json is a byte-identical copy (docs is
 *      a separate app and cannot import from landing). When both repos are checked out side
 *      by side, the two copies must match byte for byte, and so must the two copies of this
 *      script and of src/content/benchmarks.ts (the typed helpers both apps read the JSON with).
 *      In a build where the other repo is absent (the Docker image), that part is skipped.
 *
 *   2. Every sentence on the sites whose WORDING is a claim ("lowest", "less than half",
 *      "level with the best", "soonest", "second to", "highest") stays fixed in the code, and
 *      this checks the claim against the numbers. On deploy day, change the numbers in the JSON
 *      and build: either every page renders true text, or this fails and names the sentence
 *      to rewrite (and the files it is in). Counts, ranks and "next best" names are derived
 *      from the data in code, so they need no check here.
 *
 * Plain Node, no dependencies, so it runs anywhere `npm run build` does.
 */
import { readFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = resolve(here, "..");
const dataPath = join(app, "src/content/benchmark-results.json");
const R = JSON.parse(readFileSync(dataPath, "utf8"));

const failures = [];
const notes = [];

/* ----------------------------------------------------------- 1. one file, two copies */

const repoRoot = resolve(app, "..");
for (const [what, rel] of [
  ["benchmark data", "src/content/benchmark-results.json"],
  ["claims check script", "scripts/check-claims.mjs"],
  ["benchmark helpers", "src/content/benchmarks.ts"],
]) {
  const mine = readFileSync(join(app, rel));
  for (const sibling of ["landing", "docs"]) {
    const other = join(repoRoot, sibling, rel);
    if (resolve(other) === resolve(join(app, rel))) continue;
    if (!existsSync(other)) {
      notes.push(`${sibling}/${rel} not found next to this repo; skipped the copy comparison for the ${what}.`);
      continue;
    }
    if (!mine.equals(readFileSync(other))) {
      failures.push(
        `The ${what} differs between landing and docs (${rel}). Edit landing's copy, then copy it over:\n` +
          `    cp landing/${rel} docs/${rel}`,
      );
    }
  }
}

/* ----------------------------------------------------------- helpers */

/** claim(condition, sentence, where, detail) */
function claim(ok, sentence, where, detail) {
  if (!ok) failures.push(`Claim no longer true: "${sentence}"\n    in: ${where.join("; ")}\n    because: ${detail}`);
}
const min = (xs) => Math.min(...xs);
const max = (xs) => Math.max(...xs);
const name = (r) => r.name ?? `${r.provider} ${r.model}`;
const ours = (rows) => {
  const o = rows.filter((r) => r.ours);
  if (o.length !== 1) throw new Error(`expected exactly one row marked "ours", found ${o.length}`);
  return o[0];
};
const others = (rows) => rows.filter((r) => !r.ours);
const byName = (rows, n) => {
  const r = rows.find((x) => name(x) === n);
  if (!r) throw new Error(`no row named "${n}" (a sentence on the site names it)`);
  return r;
};

/* ----------------------------------------------------------- 2. claims: diarization */

const D = R.diarization;
const suite = D.suite;
const us = ours(suite);
const them = others(suite);
const sorted = [...suite].sort((a, b) => a.pooled - b.pooled);
/** The best of the other models (the "next best" the pages name). */
const runnerUp = sorted.find((r) => !r.ours);
const SUBSETS = ["amiHeadset", "ami", "notsofar", "dipco"];
const LABEL = { amiHeadset: "AMI headset", ami: "AMI-SDM", notsofar: "NOTSOFAR-1", dipco: "DiPCo" };

const POOLED_LEAD = [
  "landing: HeroSection, FeatureGrid, about, faqs.ts (FAQ + JSON-LD + llms.txt), benchmarks page lede, homepage chart badge 'Lowest pooled DER' and title (BenchmarkChart.tsx), lib/benchmarks/data.ts, llms.txt, mcp/route.ts, alternatives.ts (strengths and answers), use-cases.ts (podcast 'where we measure best', meeting), posts.ts (meetings post), best-speaker-diarization-api, /vs pages",
  "docs: home page, guides/diarization, migrate/* (all five), benchmarks summary 'Lowest pooled DER', scripts/generate-llms.mjs",
];
claim(
  us.pooled < min(them.map((r) => r.pooled)),
  "Zephyr has the lowest (pooled) diarization error rate of the N models tested",
  POOLED_LEAD,
  `ours ${us.pooled} is not below every other model (lowest other: ${name(sorted.find((r) => !r.ours))} ${min(them.map((r) => r.pooled))})`,
);
claim(
  us.pooledStrict < min(them.map((r) => r.pooledStrict)),
  "lowest pooled DER at both collars (strict pooled figure quoted as the lowest)",
  ["landing: benchmarks page, best-speaker-diarization-api, llms.txt", "docs: benchmarks page"],
  `strict pooled ours ${us.pooledStrict}, lowest other ${min(them.map((r) => r.pooledStrict))}`,
);
claim(
  us.pooledStrictCi && runnerUp.pooledStrictCi && us.pooledStrictCi[1] < runnerUp.pooledStrictCi[0],
  "The intervals do not overlap (strict pooled 95% intervals, ours vs the next best)",
  ["landing: benchmarks page, best-speaker-diarization-api", "docs: benchmarks page"],
  `ours ${JSON.stringify(us.pooledStrictCi)} vs ${name(runnerUp)} ${JSON.stringify(runnerUp.pooledStrictCi)}`,
);
claim(
  them.every((r) => us.ami * 2 < r.ami),
  "On AMI-SDM its error is less than half of every other model's",
  ["landing: HeroSection, about, lib/benchmarks/data.ts (chart summary), benchmarks page, best-speaker-diarization-api", "docs: benchmarks page"],
  `ours ${us.ami} x 2 = ${us.ami * 2}; lowest other on AMI-SDM ${min(them.map((r) => r.ami))}`,
);
claim(
  bestOther("ami") === runnerUp && bestOther("notsofar") === runnerUp,
  "On AMI-SDM ... against X for the next best (the pooled runner-up is quoted as the next best on AMI-SDM and NOTSOFAR-1)",
  ["landing: best-speaker-diarization-api lede, llms.txt ('best other model')", "docs: migrate/assemblyai"],
  `pooled runner-up ${name(runnerUp)}; best other on AMI-SDM ${name(bestOther("ami"))}, on NOTSOFAR-1 ${name(bestOther("notsofar"))}`,
);
function bestOther(key) {
  return [...them].sort((a, b) => a[key] - b[key])[0];
}
for (const key of ["amiHeadset", "dipco"]) {
  claim(
    bestOther(key) === runnerUp && us[key] > runnerUp[key] && us[key] - runnerUp[key] <= 0.5,
    `On AMI headset and DiPCo the best models are within half a point of each other at this collar, and ${name(runnerUp)} has the lowest figure on both`,
    ["landing: benchmarks page, best-speaker-diarization-api", "docs: benchmarks page; migrate/assemblyai ('On AMI headset the two are level')"],
    `${LABEL[key]}: ours ${us[key]}, ${name(runnerUp)} ${runnerUp[key]}, lowest other ${name(bestOther(key))} ${bestOther(key)[key]}`,
  );
}
{
  const gaps = SUBSETS.map((k) => [k, bestOther(k)[k] - us[k]]).sort((a, b) => b[1] - a[1]);
  const top2 = gaps.slice(0, 2).map((g) => g[0]).sort().join(",");
  claim(
    top2 === "ami,notsofar",
    "The lead is widest on AMI-SDM and NOTSOFAR-1",
    ["landing: best-speaker-diarization-api"],
    `widest leads are on ${gaps.slice(0, 2).map((g) => LABEL[g[0]]).join(" and ")}`,
  );
}
{
  const withStrict = them.filter((r) => r.strict);
  const notLowest = SUBSETS.filter((k) => !withStrict.every((r) => us.strict[k] < r.strict[k]));
  claim(
    notLowest.length === 0,
    "At the strict 0 s collar Zephyr is lowest on all four datasets",
    ["landing: benchmarks page, best-speaker-diarization-api, llms.txt, posts.ts (meetings post), /vs pages ('lower on all four datasets')", "docs: benchmarks page"],
    `not lowest at 0 s on ${notLowest.map((k) => LABEL[k]).join(", ")}`,
  );
}
{
  const last = sorted[sorted.length - 1];
  const dg = byName(suite, "Deepgram Nova-3");
  const worstDipco = [...suite].sort((a, b) => b.dipco - a.dipco)[0];
  claim(
    last === dg && worstDipco === dg,
    "Deepgram Nova-3 had the highest pooled diarization error ... and was weakest on DiPCo's overlapping speech / had the highest error on DiPCo",
    ["landing: alternatives.ts (DEEPGRAM option, Deepgram page reasons)"],
    `highest pooled: ${name(last)}; highest on DiPCo: ${name(worstDipco)}`,
  );
}

/* VoxConverse */
const vox = D.voxconverse.rows;
const vUs = ours(vox);
const vThem = others(vox);
claim(
  vUs.strict < min(vThem.map((r) => r.strict)) && vUs.collar < min(vThem.map((r) => r.collar)),
  "VoxConverse: Zephyr lowest ('Lowest' in the docs summary; '..., the next lowest' on the diarization pages)",
  ["landing: best-speaker-diarization-api, llms.txt, chart summary, use-cases.ts", "docs: benchmarks page summary and VoxConverse section"],
  `ours strict ${vUs.strict} / collar ${vUs.collar}; lowest other ${min(vThem.map((r) => r.strict))} / ${min(vThem.map((r) => r.collar))}`,
);
claim(
  vThem.every((r) => vUs.strict * 2 < r.strict && vUs.collar * 2 < r.collar),
  "On VoxConverse interview audio it measured less than half the diarization error rate of each of the N other models",
  ["landing: use-cases.ts (interview-transcription summary)"],
  `ours ${vUs.strict} strict / ${vUs.collar} collar vs lowest other ${min(vThem.map((r) => r.strict))} / ${min(vThem.map((r) => r.collar))}`,
);
claim(
  vUs.strict < 5 && min(vThem.map((r) => r.strict)) >= 9 && max(vThem.map((r) => r.strict)) <= 11.05,
  "the lowest figure we measured is under 5% with no collar, and the other models are between 9% and 11%",
  ["landing: best-speaker-diarization-api FAQ (page and FAQ JSON-LD)"],
  `ours ${vUs.strict}; others ${min(vThem.map((r) => r.strict))} to ${max(vThem.map((r) => r.strict))} (11% means it prints as 11.0% or less)`,
);

/* Components */
{
  const c = D.components;
  const lo = c.othersMissedSpeech[0] / c.ours.missedSpeech;
  const hi = c.othersMissedSpeech[1] / c.ours.missedSpeech;
  claim(
    lo >= 4 && hi < 6,
    "misses four to five times less speech than the other models",
    ["landing: best-speaker-diarization-api", "docs: benchmarks page"],
    `ratios ${lo.toFixed(2)} to ${hi.toFixed(2)}`,
  );
  claim(
    c.ours.falseAlarm * 2 < c.othersFalseAlarm[0],
    "marks less than half as much silence or noise as someone talking",
    ["landing: best-speaker-diarization-api", "docs: benchmarks page"],
    `ours ${c.ours.falseAlarm} x 2 vs lowest other ${c.othersFalseAlarm[0]}`,
  );
  claim(
    c.ours.missedSpeech <= c.othersMissedSpeech[0] && c.ours.falseAlarm <= c.othersFalseAlarm[0],
    "Zephyr misses the least speech and raises the fewest false alarms of the models tested",
    ["landing: lib/benchmarks/data.ts (diarization whyZephyr)"],
    `missed ${c.ours.missedSpeech} vs ${c.othersMissedSpeech[0]}; false alarm ${c.ours.falseAlarm} vs ${c.othersFalseAlarm[0]}`,
  );
}

/* ----------------------------------------------------------- claims: English WER */

const W = R.englishWer.rows;
const wUs = ours(W);
const wThem = others(W);
const wBest = [...wThem].sort((a, b) => a.overall - b.overall)[0];
const overlap = (a, b) => a.ci[0] <= b.ci[1] && b.ci[0] <= a.ci[1];
claim(
  wUs.overall <= wBest.overall,
  "Zephyr's WER is the lowest figure in the table",
  ["landing: benchmarks page", "docs: benchmarks page"],
  `ours ${wUs.overall}, ${wBest.name} ${wBest.overall}`,
);
claim(
  overlap(wUs, wBest),
  "English accuracy level with the best ('Level with the best' badge; 'the 95% intervals overlap, so ... a tie at the top')",
  ["landing: benchmarks page lede and WER section, chart badge and title, data.ts, llms.txt", "docs: benchmarks page summary and WER section"],
  `ours ${JSON.stringify(wUs.ci)} does not overlap ${wBest.name} ${JSON.stringify(wBest.ci)}`,
);
for (const n of ["AssemblyAI STT-3.7", "Gladia Solaria-3", "Deepgram Nova-3"]) {
  const r = byName(W, n);
  claim(
    wUs.overall < r.overall,
    `Zephyr's WER is ... ahead of AssemblyAI STT-3.7, Gladia Solaria-3 and Deepgram Nova-3 (point estimate)`,
    ["landing: lib/benchmarks/data.ts (English WER summary)"],
    `ours ${wUs.overall}, ${n} ${r.overall}`,
  );
}
for (const [i, set] of [[2, "Earnings21"], [3, "SPGISpeech"]]) {
  claim(
    wThem.every((r) => wUs.sets[i] < r.sets[i]),
    "Zephyr has the lowest figure on Earnings21 ... and on SPGISpeech",
    ["landing: benchmarks page", "docs: benchmarks page"],
    `${set}: ours ${wUs.sets[i]}, lowest other ${min(wThem.map((r) => r.sets[i]))}`,
  );
}
{
  const next = min(wThem.map((r) => r.sets[3]));
  const atNext = wThem.filter((r) => r.sets[3] === next).length;
  claim(
    atNext === 2,
    "On SPGISpeech the next two models, at X%, are within its interval",
    ["landing: benchmarks page", "docs: benchmarks page"],
    `${atNext} models share the next SPGISpeech figure (${next})`,
  );
}

/* ----------------------------------------------------------- claims: timestamps */

const T = R.timestamps.rows;
const tUs = ours(T);
const tThem = others(T);
claim(
  tUs.startMs - min(tThem.map((r) => r.startMs)) <= 1 && tThem.some((r) => r.startMs <= tUs.startMs),
  "Word timestamps level with the best on the start of the word (within 1 ms of the lowest other median)",
  ["landing: benchmarks page, FeatureGrid, use-cases.ts (subtitles), chart badge, data.ts, llms.txt", "docs: benchmarks page summary"],
  `ours ${tUs.startMs} ms, lowest other ${min(tThem.map((r) => r.startMs))} ms`,
);
claim(
  tUs.endMs <= min(tThem.map((r) => r.endMs)) && tThem.some((r) => r.endMs === tUs.endMs),
  "Its median word-end error is the joint lowest",
  ["landing: benchmarks page, data.ts, llms.txt", "docs: benchmarks page"],
  `ours ${tUs.endMs} ms, lowest other ${min(tThem.map((r) => r.endMs))} ms`,
);
claim(
  tUs.within100 >= max(tThem.map((r) => r.within100)) && tThem.some((r) => r.within100 === tUs.within100),
  "X% of Zephyr's word starts are within 100 ms, level with <model> and the highest measured",
  ["landing: lib/benchmarks/data.ts (timestamps note)"],
  `ours ${tUs.within100}%, highest other ${max(tThem.map((r) => r.within100))}%`,
);
for (const n of ["ElevenLabs Scribe v3", "Deepgram Nova-3", "ElevenLabs Scribe v2"]) {
  claim(
    tUs.startMs < byName(T, n).startMs,
    "ahead of ElevenLabs Scribe v3 and Deepgram Nova-3 (word-start error); 40 ms against 58 ms for Scribe v3 and 60 ms for Scribe v2",
    ["landing: use-cases.ts (subtitles evidence)", "docs: migrate/elevenlabs"],
    `ours ${tUs.startMs} ms, ${n} ${byName(T, n).startMs} ms`,
  );
}

/* ----------------------------------------------------------- claims: language switching */

const S = R.languageSwitching.rows;
const sUs = ours(S);
const labelled = others(S).filter((r) => r.labels.startsWith("Yes"));
claim(
  labelled.every((r) => sUs.wer * 2 < r.wer),
  "Among the providers that label the language, Zephyr has the lowest word error rate, at less than half of the next ('Lowest WER with language labels')",
  ["landing: benchmarks page, llms.txt", "docs: benchmarks page summary and section"],
  `ours ${sUs.wer} x 2 vs lowest labelled other ${min(labelled.map((r) => r.wer))}`,
);
{
  const lowest = [...S].sort((a, b) => a.wer - b.wer)[0];
  claim(
    lowest.name.startsWith("ElevenLabs Scribe") && lowest.labels === "No",
    "ElevenLabs Scribe has the lowest word error rate on these files and returns no language labels",
    ["landing: benchmarks page, llms.txt", "docs: benchmarks page"],
    `lowest WER: ${lowest.name} (labels: ${lowest.labels})`,
  );
  const gladia = byName(S, "Gladia Solaria-1");
  claim(
    Math.abs(sUs.detection - gladia.detection) < 2 && sUs.detection >= max(labelled.map((r) => r.detection ?? 0)),
    "On switch detection Zephyr and Gladia Solaria-1 are level",
    ["landing: benchmarks page", "docs: benchmarks page"],
    `ours ${sUs.detection}%, Gladia Solaria-1 ${gladia.detection}% (level = under 2 points apart, ours not below)`,
  );
}

/* ----------------------------------------------------------- claims: streaming */

const L = R.streaming.speed;
const lUs = ours(L);
const lThem = others(L);
claim(
  lUs.partialS < min(lThem.map((r) => r.partialS)),
  "Soonest live text: a word is on screen sooner than on the N other providers measured",
  ["landing: benchmarks page lede and streaming section, chart badge, data.ts, llms.txt, /vs pages", "docs: benchmarks page summary and streaming section"],
  `ours ${lUs.partialS} s, soonest other ${min(lThem.map((r) => r.partialS))} s`,
);
{
  const faster = lThem.filter((r) => r.finalS < lUs.finalS);
  claim(
    faster.length === 1,
    "the final result arrives ..., faster than all but <one provider> / second to <provider>",
    ["landing: benchmarks page, data.ts, llms.txt", "docs: benchmarks page"],
    `${faster.length} providers have a faster median final (${faster.map(name).join(", ") || "none"})`,
  );
}
{
  const sets = R.streaming.sets.rows;
  const isMin = (r) => r.values[0] < min(r.values.slice(1));
  const ja = sets.filter((r) => r.language === "Japanese");
  const golos = sets.filter((r) => r.set.startsWith("GOLOS"));
  const jaWon = ja.filter(isMin).map((r) => r.set);
  const winner = (lang, set) => {
    const r = sets.find((x) => x.language === lang && x.set === set);
    return R.streaming.sets.columns[r.values.indexOf(min(r.values))];
  };
  claim(
    ja.length === 4 && jaWon.length === 3 && !jaWon.includes("FLEURS") && golos.length === 2 && golos.every(isMin),
    "lowest error on three of the four Japanese sets (ReazonSpeech, JSUT, Common Voice) and on both GOLOS sets",
    ["landing: benchmarks page, llms.txt", "docs: benchmarks page"],
    `Japanese sets won: ${jaWon.join(", ") || "none"} of ${ja.length}; GOLOS won: ${golos.filter(isMin).length} of ${golos.length}`,
  );
  claim(
    winner("Japanese", "FLEURS") === "Soniox stt-rt-v6" &&
      winner("Russian", "Common Voice") === "OpenAI gpt-transcribe" &&
      winner("Russian", "FLEURS") === "ElevenLabs Scribe v2 Realtime",
    "Soniox stt-rt-v6 is lower on FLEURS Japanese, OpenAI gpt-transcribe on Common Voice Russian and ElevenLabs Scribe v2 Realtime on FLEURS Russian",
    ["landing: benchmarks page, llms.txt (Soniox on FLEURS)", "docs: benchmarks page"],
    `lowest on FLEURS Japanese: ${winner("Japanese", "FLEURS")}; Common Voice Russian: ${winner("Russian", "Common Voice")}; FLEURS Russian: ${winner("Russian", "FLEURS")}`,
  );
}
{
  const sh = R.streaming.shortUtterances.rows;
  const shUs = ours(sh);
  claim(
    shUs.exact > max(others(sh).map((r) => r.exact)),
    "the most exact transcripts of the providers tested (short English utterances)",
    ["landing: benchmarks page, llms.txt", "docs: benchmarks page"],
    `ours ${shUs.exact}%, best other ${max(others(sh).map((r) => r.exact))}%`,
  );
}

/* ----------------------------------------------------------- claims: price */

{
  const constants = readFileSync(join(app, "src/lib/constants.ts"), "utf8");
  const m = constants.match(/standardPerHour:\s*([\d.]+)/);
  if (!m) failures.push("Could not read PRICING.standardPerHour from src/lib/constants.ts for the price claim.");
  else {
    const ourPrice = Number(m[1]);
    claim(
      R.competitorPrices.every((r) => ourPrice < r.perHour),
      "The lowest price ('Lowest cost' badge on the homepage pricing chart; chart title)",
      ["landing: lib/benchmarks/data.ts, components/marketing/BenchmarkChart.tsx"],
      `ours $${ourPrice}/h, cheapest other $${min(R.competitorPrices.map((r) => r.perHour))}/h`,
    );
  }
}

/* ----------------------------------------------------------- result */

for (const n of notes) console.log(`check-claims: note: ${n}`);
if (failures.length) {
  console.error(`\ncheck-claims: ${failures.length} problem(s) with ${dataPath}:\n`);
  for (const f of failures) console.error(`  - ${f}\n`);
  console.error("Rewrite or remove each sentence named above (public pages say only what the data supports), or fix the data.\n");
  process.exit(1);
}
console.log("check-claims: benchmark data and every lead claim check out.");
