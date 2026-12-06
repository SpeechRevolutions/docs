import { CodeBlock } from "@/components/CodeBlock";
import { CodeTabs } from "@/components/CodeTabs";
import { docMeta } from "@/lib/metadata";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = docMeta({
  title: "OpenAI-compatible endpoint",
  description:
    "POST /v1/audio/transcriptions in OpenAI's shape: the SDKs, frameworks, gateways and apps tested against it, the setting each needs, and what is not supported.",
});

const BASE = "https://api.speechrevolutions.com/v1";

// Run against production on 2026-12-05/06: the real client sent the request and its own parser
// returned the transcript. [client, version tested, notes]
const TESTED: [string, string, string][] = [
  ["OpenAI Python SDK", "openai 3.65.0", ""],
  ["OpenAI Node SDK", "openai 6.49.0 on Node 22", "On Node 18 only fs.createReadStream works; toFile needs Node 20 or newer."],
  ["OpenAI Go SDK", "openai-go/v3 3.111.0", "json and verbose_json. text, srt and vtt fail to decode inside the SDK."],
  ["OpenAI .NET SDK", "OpenAI 2.15.0", ""],
  ["OpenAI Java SDK", "openai-java 4.119.0", ""],
  ["Vercel AI SDK", "ai 7.1.1, @ai-sdk/openai 4.0.130", "With model whisper-1 the SDK asks for verbose_json. gpt-4o-transcribe-diarize fails (diarized_json)."],
  ["LangChain (Python), OpenAIWhisperParser", "langchain-community 0.4.2", ""],
  ["LangChain (JS), OpenAIWhisperAudio", "@langchain/community 1.1.29", ""],
  ["LlamaIndex WhisperReader", "llama-index-readers-whisper 0.5.0", "Base URL goes in client_kwargs. The reader sends language=en by default; pass language=None to detect."],
  ["Haystack RemoteWhisperTranscriber", "haystack-ai 3.5.0, whisper-haystack 2.0.0", ""],
  ["Semantic Kernel (Python), OpenAIAudioToText", "semantic-kernel 1.47.0", "Base URL goes in an AsyncOpenAI client passed as async_client. Leave response_format unset."],
  ["Mastra OpenAIVoice.listen()", "@mastra/voice-openai 0.13.5", ""],
  ["Genkit", "@genkit-ai/compat-oai 1.44.0", ""],
  ["Spring AI", "Spring AI 2.1.0", ""],
  ["LangChain4j", "langchain4j-open-ai 1.24.1", ""],
  ["LiveKit Agents (Python), openai.STT", "livekit-agents 1.9.1, livekit-plugins-openai 1.9.1", "Batch recognize() with use_realtime=False only; stream() fails. With model whisper-1 the plugin asks for verbose_json."],
  ["Pipecat OpenAISTTService", "pipecat-ai 1.18.0", ""],
  ["LiteLLM SDK and proxy", "litellm 1.112.2", "LiteLLM asks for verbose_json unless you set response_format; pass response_format=\"json\" for the base rate."],
  ["OpenAI Agents SDK (voice)", "openai-agents 0.26.2", "Static AudioInput only; StreamedAudioInput fails. Tested with OPENAI_AGENTS_DISABLE_TRACING=1."],
  ["Portkey AI Gateway (self-hosted)", "1.15.2", "json and verbose_json. The gateway rewrites text, srt and vtt responses."],
  ["Bifrost gateway", "2.8.0", "base_url is the host without /v1. json and verbose_json; the gateway drops the speaker field."],
  ["Kong Gateway OSS, ai-proxy", "3.9.5", "route_type: preserve only."],
  ["Open WebUI", "0.13.5", ""],
  ["AnythingLLM", "1.20.0", "generic-openai provider: chat microphone, and MP3 and WAV documents."],
  ["n8n, OpenAI node (Transcribe a Recording)", "3.4.4", "The credential test shows Not Found (no /v1/models); the credential still works in workflows."],
  ["Dify, OpenAI-API-compatible provider", "Dify 1.20.0, plugin 0.0.87", "Each save of the model form transcribes Dify's 10.9 s test clip, billed."],
  ["Home Assistant, Whisper Cloud integration", "HA 2026.12.0, integration 3.1.1", ""],
  ["Wyoming bridge (wyoming_openai)", "wyoming-openai 0.10.0", "List the model under STT_MODELS, not STT_STREAMING_MODELS."],
  ["Nextcloud, OpenAI and LocalAI integration", "Nextcloud 34.0.6, integration_openai 4.5.2", "Only through the dedicated Speech-to-text Service URL field. Always asks for verbose_json."],
];

// The app was not run: the request its source builds was replayed and the response checked.
const REPLAYED: [string, string, string][] = [
  ["Hugging Face speech-to-speech", "commit 358dbfe", ""],
  ["WhisperSubs (Jellyfin)", "4.8.0.0", "Endpoint is the host without /v1. Transcription and language detection; translation targets do not work."],
  ["pyVideoTrans", "4.20", ""],
  ["Anysub", "commit db6ed6e", "Tick \"this server has no model list\" and add the model by ID. Always asks for verbose_json."],
  ["Buzz", "1.4.6", "With whisper-1 it asks for verbose_json."],
  ["Subs AI", "1.6.2", ""],
  ["Vexa", "0.13.4", "Host without /v1. Text only: Vexa reads no timings from our response. Always asks for verbose_json."],
  ["Attendee", "commit 8e05ada", ""],
  ["VoiceInk", "2.27", "Full endpoint URL. Its Test Connection button reports HTTP 502; the model can still be saved."],
  ["Speakr", "0.11.12", "Set TRANSCRIPTION_MODEL=whisper-1; its example default gpt-4o-transcribe-diarize fails."],
  ["whisper-writer", "commit 370333b", ""],
  ["TypeWhisper", "plugin 1.2.0", "Host without /v1. Always asks for verbose_json."],
  ["OpenWhispr", "1.12.3", ""],
  ["gp.nvim", "commit c37f154", "Full endpoint URL."],
  ["whisper.el", "0.4.9", "Host only."],
  ["xiaozhi-esp32-server", "commit 4095993", "Full endpoint URL."],
  ["Dictate (Android)", "commit eb28249", ""],
  ["Whisper To Input (Android)", "0.4", "Full endpoint URL."],
];

function ClientTable({ rows }: { rows: [string, string, string][] }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Client</th>
            <th>Version tested</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([client, version, notes]) => (
            <tr key={client}>
              <td>{client}</td>
              <td>{version}</td>
              <td>{notes}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function OpenAICompatiblePage() {
  return (
    <>
      <h1>OpenAI-compatible endpoint</h1>
      <p>
        <code>POST https://api.speechrevolutions.com/v1/audio/transcriptions</code> takes the same
        request as OpenAI&apos;s transcription endpoint and returns the same shapes. It covers
        transcription only, not the rest of OpenAI&apos;s API: see the{" "}
        <a href="#tested">clients tested</a> against it and <a href="#not-supported">what is not
        supported</a>.
      </p>
      <CodeTabs
        tabs={[
          {
            label: "Python",
            language: "python",
            code: `# pip install openai
import os
from openai import OpenAI

client = OpenAI(
    base_url="https://api.speechrevolutions.com/v1",
    api_key=os.environ["SPEECHREVOLUTIONS_API_KEY"],
)
with open("meeting.mp3", "rb") as f:
    result = client.audio.transcriptions.create(model="whisper-1", file=f)
print(result.text)`,
          },
          {
            label: "JavaScript",
            language: "ts",
            code: `// npm install openai   (tested: openai 6.49.0 on Node 22; toFile needs Node 20 or newer)
import fs from "node:fs";
import OpenAI, { toFile } from "openai";

const client = new OpenAI({
  baseURL: "https://api.speechrevolutions.com/v1",
  apiKey: process.env.SPEECHREVOLUTIONS_API_KEY,
});
const result = await client.audio.transcriptions.create({
  model: "whisper-1",
  file: await toFile(fs.readFileSync("meeting.mp3"), "meeting.mp3"),
});
console.log(result.text);`,
          },
        ]}
      />
      <CodeBlock
        language="bash"
        code={`curl https://api.speechrevolutions.com/v1/audio/transcriptions \\
  -H "Authorization: Bearer $SPEECHREVOLUTIONS_API_KEY" \\
  -F file=@meeting.mp3 -F model=whisper-1 -F response_format=srt`}
      />

      <h2 id="fields">Request fields</h2>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Field</th>
              <th>What happens</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>file</code></td>
              <td>
                The audio, up to 200 MB (OpenAI&apos;s limit is 25 MB). The request stays open until the
                transcript is ready: 12 minutes of audio took 68 to 119 s in testing, and some of those
                requests were cut off with a 504. Above about ten minutes of audio, or for larger files,
                use <Link href="/api-reference/upload">upload</Link>.
              </td>
            </tr>
            <tr>
              <td><code>model</code></td>
              <td>
                Accepted and ignored, and may be left out: every request gets our best model. Some
                clients change their own request by model name (see the notes under{" "}
                <a href="#tested">tested clients</a>).
              </td>
            </tr>
            <tr>
              <td><code>language</code></td>
              <td>
                An ISO 639-1 code; <code>en-US</code> is accepted and read as <code>en</code>. Leave it
                out (or send <code>auto</code>) to detect the language. A language name such as{" "}
                <code>english</code> is rejected with 422.
              </td>
            </tr>
            <tr>
              <td><code>prompt</code></td>
              <td>
                Every capitalised word longer than two letters in it, including the first word of a
                sentence, is used as a <Link href="/guides/features">keyterm</Link>, and a request with
                keyterms is billed the keyterms add-on (+$0.02/h). So an ordinary sentence prompt is
                billed too. An all-lowercase prompt, or one that is only &quot;Transcribe&quot;, is ignored
                and costs nothing extra.
              </td>
            </tr>
            <tr>
              <td><code>response_format</code></td>
              <td>
                <code>json</code> (default, <code>{"{"}text{"}"}</code>), <code>text</code>,{" "}
                <code>srt</code>, <code>vtt</code>, or <code>verbose_json</code>: language, duration,
                words with times, and segments split at speaker turns and sentence ends.{" "}
                <code>response_format=verbose_json</code> returns speaker labels (a{" "}
                <code>speaker</code> field on each segment) and is billed as the speaker labels add-on
                (+$0.02/h); the other formats are billed at the base rate. In{" "}
                <code>verbose_json</code>, <code>duration</code> is the end of the last word and{" "}
                <code>language</code> is a name such as <code>english</code>.
              </td>
            </tr>
            <tr>
              <td><code>timestamp_granularities[]</code></td>
              <td>
                <code>word</code> and/or <code>segment</code>, with <code>verbose_json</code>. With only{" "}
                <code>word</code>, no <code>segments</code> are returned.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        Authenticate with <code>Authorization: Bearer &lt;your API key&gt;</code> (or{" "}
        <code>X-API-Key</code>). Errors from this endpoint come back in OpenAI&apos;s shape,{" "}
        <code>{"{"}&quot;error&quot;: {"{"}&quot;message&quot;, &quot;type&quot;{"}"}{"}"}</code>; an
        invalid key is a 401 in that shape. Other paths under <code>/v1</code> answer{" "}
        <code>{"{"}&quot;detail&quot;: &quot;Not Found&quot;{"}"}</code>, audio that cannot be decoded
        is a 502, and a request that times out gets an HTML 504.
      </p>
      <p>
        Rate limit: 120 requests per minute per API key, and 20 uploads in progress at once per
        account.
      </p>

      <h2 id="tested">Tested clients</h2>
      <p>
        Each of these was run against production on 2026-12-05 and 06 with the base URL set to{" "}
        <code>{BASE}</code> (unless the notes say otherwise) and a Speech Revolutions API key, and
        returned the transcript through its own parser.
      </p>
      <ClientTable rows={TESTED} />
      <p>
        <strong>Request format verified.</strong> These apps were not run. The request each one
        builds was replayed from its source and our response checked against what it reads:
      </p>
      <ClientTable rows={REPLAYED} />

      <h2 id="not-supported">Not supported</h2>
      <ul>
        <li>
          <code>stream=true</code>. It is ignored: the answer is ordinary JSON, so an SDK&apos;s
          streaming call ends with no events and no error, and the audio is still billed. Do not
          set it.
        </li>
        <li>
          <code>POST /v1/audio/translations</code> (404).
        </li>
        <li>
          The Realtime socket, <code>/v1/realtime</code>: the WebSocket handshake is refused. This
          is what LiveKit&apos;s <code>stream()</code> and the OpenAI Agents SDK&apos;s{" "}
          <code>StreamedAudioInput</code> use. For live audio use{" "}
          <Link href="/streaming">streaming</Link>.
        </li>
        <li>
          <code>GET /v1/models</code> (404). Apps that list models show an error or an empty
          picker; type the model name by hand.
        </li>
        <li>
          <code>response_format=diarized_json</code> (400), which clients send for the model name{" "}
          <code>gpt-4o-transcribe-diarize</code>. <code>include[]</code> is ignored.
        </li>
      </ul>

      <h2 id="known-failures">Known failures</h2>
      <ul>
        <li>
          <strong>Requests without a <code>User-Agent</code> header are refused with 403.</strong>{" "}
          Workaround: send one. Screenpipe (0.4.59) sends none by default; with a custom header{" "}
          <code>User-Agent: screenpipe</code> added in its settings, its request is accepted.
          Whispering (8.0.0) and baibot send none, so they get the 403.
        </li>
        <li>
          <strong>WebM recorded by a browser in time slices is rejected</strong> (502,{" "}
          <code>duration_resolution_failed</code>). This is what{" "}
          <code>MediaRecorder.start(timeslice)</code> writes; a recording made with{" "}
          <code>start()</code>, or one converted to another format first, is accepted. It stops the
          Obsidian Whisper plugin (1.9.1) and LibreChat&apos;s microphone on Chrome and Edge;
          LibreChat with M4A, Ogg or WAV audio works. Open WebUI and AnythingLLM&apos;s chat
          microphone are not affected because they convert the recording before sending it.
        </li>
        <li>
          <strong>Nextcloud with our URL as the main Service URL</strong> switches speech-to-text
          off, because it probes <code>/v1/audio/translations</code>. Put the URL in the dedicated
          Speech-to-text fields instead.
        </li>
      </ul>
    </>
  );
}
