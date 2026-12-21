import RESULTS from "@/content/benchmark-results.json";

/**
 * Every published benchmark number, read from one file: content/benchmark-results.json.
 *
 * Pages, llms.txt, the MCP endpoints and the blog render from the exports below. Nothing that
 * a re-run can change (a figure, a count, a rank word, the name of the next best model, a run
 * date) is typed into prose anywhere else. Sentences whose wording is itself a claim ("lowest",
 * "less than half", "level with the best") keep their wording; scripts/check-claims.mjs checks
 * each of them against the JSON before every build and names the sentence if it stops holding.
 *
 * docs/ keeps a byte-identical copy of the JSON (docs/src/content/benchmark-results.json).
 */

export { RESULTS };

export const RUN_ON = RESULTS.runDates;

/* ------------------------------------------------------------------ formatting */

const WORDS = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty",
];
const ORDINALS = ["zeroth", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"];

/** 6 -> "six". Numbers past twenty stay as digits. */
export function numberWord(n: number): string {
  return WORDS[n] ?? String(n);
}

/** 6 -> "Six". */
export function NumberWord(n: number): string {
  const w = numberWord(n);
  return w.charAt(0).toUpperCase() + w.slice(1);
}

/** 3 -> "third". */
export function ordinal(n: number): string {
  return ORDINALS[n] ?? `${n}th`;
}

/** One decimal and a percent sign: 12.34 -> "12.3%". */
export const pct1 = (n: number) => `${n.toFixed(1)}%`;
/** Two decimals and a percent sign: 1.5 -> "1.50%". */
export const pct2 = (n: number) => `${n.toFixed(2)}%`;
/** Seconds to two decimals: 0.5 -> "0.50 s". */
export const sec2 = (n: number) => `${n.toFixed(2)} s`;
/** Milliseconds: 12 -> "12 ms". */
export const ms = (n: number) => `${n} ms`;
/** A 95% interval: [1.2, 3.456] -> "1.20 to 3.46". */
export const interval = ([lo, hi]: number[], digits = 2) => `${lo.toFixed(digits)} to ${hi.toFixed(digits)}`;

/* ------------------------------------------------------------------ diarization */

export const DIARIZATION = RESULTS.diarization;
export const DER_RECORDINGS = DIARIZATION.recordings;
/** Number of models in the meeting suite, and the same as a word. */
export const DER_MODELS = DIARIZATION.suite.length;
export const DER_MODELS_WORD = numberWord(DER_MODELS);
/** The models other than ours, as a word. */
export const DER_OTHERS_WORD = numberWord(DER_MODELS - 1);

type SuiteRow = (typeof DIARIZATION.suite)[number];
const suiteName = (r: SuiteRow) => `${r.provider} ${r.model}`;

/** Suite rows sorted by pooled DER at 0.25 s, best first. */
export const SUITE_BY_POOLED = [...DIARIZATION.suite].sort((a, b) => a.pooled - b.pooled);

/** One model's suite row, e.g. derRow("Deepgram", "Nova-3"). */
export function derRow(provider: string, model: string): SuiteRow {
  const r = DIARIZATION.suite.find((x) => x.provider === provider && x.model === model);
  if (!r) throw new Error(`No suite row for ${provider} ${model}`);
  return r;
}

/** 1-based rank of a model on pooled DER (0.25 s), e.g. 2 for the next best after ours. */
export function derRank(provider: string, model: string): number {
  const i = SUITE_BY_POOLED.findIndex((r) => r.provider === provider && r.model === model);
  if (i < 0) throw new Error(`No suite row for ${provider} ${model}`);
  return i + 1;
}
/** The same rank as a word ("second"). */
export const derRankWord = (provider: string, model: string) => ordinal(derRank(provider, model));

const derOthers = DIARIZATION.suite.filter((r) => !("ours" in r && r.ours));
/** Lowest and highest pooled DER among the other models. */
export const DER_OTHERS_POOLED_RANGE = [
  Math.min(...derOthers.map((r) => r.pooled)),
  Math.max(...derOthers.map((r) => r.pooled)),
] as const;

/** The other model with the lowest DER on one subset at 0.25 s. */
export function bestOtherOn(key: "amiHeadset" | "ami" | "notsofar" | "dipco"): SuiteRow {
  return [...derOthers].sort((a, b) => a[key] - b[key])[0];
}
/** Lowest and highest DER among the other models on one subset at 0.25 s. */
export function othersRangeOn(key: "amiHeadset" | "ami" | "notsofar" | "dipco"): [number, number] {
  const v = derOthers.map((r) => r[key]);
  return [Math.min(...v), Math.max(...v)];
}

type VoxRaw = (typeof DIARIZATION.voxconverse.rows)[number];
export const VOX_RECORDINGS = DIARIZATION.voxconverse.recordings;
/** VoxConverse rows, sorted best first by strict DER, at the stored two decimals. */
export const VOX_ROWS = [...DIARIZATION.voxconverse.rows].sort((a, b) => a.strict - b.strict);
export const voxName = (r: VoxRaw) => `${r.provider} ${r.model}`;
/** Our VoxConverse row and the next best at the 0.25 s collar (the chart's comparison). */
export const VOX_OURS = VOX_ROWS.find((r) => "ours" in r && r.ours)!;
export const VOX_NEXT_BY_COLLAR = [...VOX_ROWS].filter((r) => r !== VOX_OURS).sort((a, b) => a.collar - b.collar)[0];

export const DER_COMPONENTS = DIARIZATION.components;

/* ------------------------------------------------------------------ English WER */

export const WER = RESULTS.englishWer;
export const WER_ROWS = WER.rows;
export const WER_OURS = WER_ROWS.find((r) => "ours" in r && r.ours)!;
/** The other model with the lowest overall WER. */
export const WER_BEST_OTHER = [...WER_ROWS].filter((r) => r !== WER_OURS).sort((a, b) => a.overall - b.overall)[0];
export const werByName = (name: string) => {
  const r = WER_ROWS.find((x) => x.name === name);
  if (!r) throw new Error(`No WER row for ${name}`);
  return r;
};
/** SPGISpeech is the fourth per-set column. */
export const SPGI = 3;
/** The value shared by the next models on SPGISpeech after ours ("the next two models, at X%"). */
export const SPGI_NEXT = Math.min(...WER_ROWS.filter((r) => r !== WER_OURS).map((r) => r.sets[SPGI]));

/* ------------------------------------------------------------------ timestamps */

export const TIMESTAMPS = RESULTS.timestamps;
export const TS_OURS = TIMESTAMPS.rows.find((r) => "ours" in r && r.ours)!;
export const tsByName = (name: string) => {
  const r = TIMESTAMPS.rows.find((x) => x.name === name);
  if (!r) throw new Error(`No timestamp row for ${name}`);
  return r;
};

/* ------------------------------------------------------------------ language switching */

export const SWITCHING = RESULTS.languageSwitching;
type SwitchRow = (typeof SWITCHING.rows)[number];
/** Row label as the tables print it: name, mode, then its own run date if it has one. */
export const switchLabel = (r: SwitchRow) =>
  `${r.name}${"mode" in r && r.mode ? `, ${r.mode}` : ""}${"runOn" in r && r.runOn ? ` (run ${r.runOn})` : ""}`;
export const SWITCH_OURS = SWITCHING.rows.find((r) => "ours" in r && r.ours)!;
/** Other providers that return language labels, best WER first. */
export const SWITCH_LABELLED_OTHERS = SWITCHING.rows
  .filter((r) => r !== SWITCH_OURS && r.labels.startsWith("Yes"))
  .sort((a, b) => a.wer - b.wer);
export const switchByName = (name: string) => {
  const r = SWITCHING.rows.find((x) => x.name === name);
  if (!r) throw new Error(`No language-switching row for ${name}`);
  return r;
};

/* ------------------------------------------------------------------ streaming */

export const STREAMING = RESULTS.streaming;
type SpeedRow = (typeof STREAMING.speed)[number];
export const speedName = (r: SpeedRow) => `${r.provider} ${r.model}`;
export const LIVE_OURS = STREAMING.speed.find((r) => "ours" in r && r.ours)!;
const liveOthers = STREAMING.speed.filter((r) => r !== LIVE_OURS);
/** The other streaming providers, as a word. */
export const LIVE_OTHERS_WORD = numberWord(liveOthers.length);
/** Next soonest live text after ours. */
export const LIVE_NEXT_PARTIAL = [...liveOthers].sort((a, b) => a.partialS - b.partialS)[0];
/** Fastest final among the others. */
export const LIVE_BEST_FINAL = [...liveOthers].sort((a, b) => a.finalS - b.finalS)[0];
/** Our rank on finals, as a word ("second"). */
export const LIVE_FINAL_RANK_WORD = ordinal([...STREAMING.speed].sort((a, b) => a.finalS - b.finalS).indexOf(LIVE_OURS) + 1);
/** The three fastest finals among the others, fastest first. */
export const LIVE_FASTEST_OTHER_FINALS = [...liveOthers].sort((a, b) => a.finalS - b.finalS).slice(0, 3);
export const speedByProvider = (provider: string) => {
  const r = STREAMING.speed.find((x) => x.provider === provider);
  if (!r) throw new Error(`No streaming row for ${provider}`);
  return r;
};

export const LIVE_SETS = STREAMING.sets;
/** Column index of a provider in the Japanese/Russian table, by its full name. */
export const liveSetColumn = (name: string) => {
  const i = LIVE_SETS.columns.indexOf(name);
  if (i < 0) throw new Error(`No Japanese/Russian column for ${name}`);
  return i;
};

export const SHORT = STREAMING.shortUtterances;
export const SHORT_OURS = SHORT.rows.find((r) => "ours" in r && r.ours)!;
export const SHORT_NEXT = [...SHORT.rows].filter((r) => r !== SHORT_OURS).sort((a, b) => b.exact - a.exact)[0];
export const shortByName = (name: string) => {
  const r = SHORT.rows.find((x) => x.name === name);
  if (!r) throw new Error(`No short-utterance row for ${name}`);
  return r;
};

/* ------------------------------------------------------------------ prices, production */

export const COMPETITOR_PRICES = RESULTS.competitorPrices;
export const PRODUCTION = RESULTS.production;
