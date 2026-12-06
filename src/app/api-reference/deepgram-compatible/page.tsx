import { CodeBlock } from "@/components/CodeBlock";
import { docMeta } from "@/lib/metadata";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = docMeta({
  title: "Deepgram-compatible streaming",
  description:
    "wss://api.speechrevolutions.com/v1/listen speaks Deepgram's live-streaming protocol: the clients tested against it, the setting each one needs, and what is not supported yet.",
});

// Each row was run against production on 2026-12-05/06: the client connected, authenticated and
// received interim results, finals and the end-of-utterance events it reads. LiveKit Agents (JS)
// and jambonz were run on 2026-12-06 after the endpoint stopped requiring a User-Agent header.
const TESTED: [string, string, string, string][] = [
  [
    "Deepgram Python SDK",
    "deepgram-sdk 7.21.0",
    'environment=DeepgramClientEnvironment(base="https://api.speechrevolutions.com", production="wss://api.speechrevolutions.com", agent="wss://api.speechrevolutions.com", agent_rest="https://api.speechrevolutions.com")',
    "",
  ],
  [
    "Deepgram JavaScript SDK",
    "@deepgram/sdk 5.21.0",
    'new DeepgramClient({ apiKey, baseUrl: "https://api.speechrevolutions.com" })',
    "",
  ],
  [
    "Deepgram Go SDK",
    "deepgram-go-sdk/v3 3.12.0",
    'interfaces.ClientOptions{Host: "api.speechrevolutions.com"}',
    "Host only. A value with a scheme (wss://…) is refused with HTTP 400.",
  ],
  [
    "LiveKit Agents (Python)",
    "livekit-agents 1.9.1, livekit-plugins-deepgram 1.9.1",
    'deepgram.STT(base_url="wss://api.speechrevolutions.com/v1/listen", api_key=...)',
    "Streaming only; recognize() does not work.",
  ],
  [
    "LiveKit Agents (JavaScript)",
    "@livekit/agents 1.11.1, @livekit/agents-plugin-deepgram 1.11.1",
    'new deepgram.STT({ baseUrl: "wss://api.speechrevolutions.com", apiKey })',
    "Streaming only; recognize() does not work.",
  ],
  [
    "Pipecat",
    "pipecat-ai 1.18.0",
    'DeepgramSTTService(api_key=..., base_url="api.speechrevolutions.com")',
    "",
  ],
  [
    "TEN Framework",
    "deepgram_ws_asr_python 0.1.1 with ten_ai_base 0.7.22",
    'params.url: "wss://api.speechrevolutions.com/v1/listen", params.api_key',
    "",
  ],
  [
    "Vocode",
    "vocode-core 0.1.114a2",
    'DeepgramTranscriberConfig(ws_url="wss://api.speechrevolutions.com", api_key=...)',
    "With PunctuationEndpointingConfig or DeepgramEndpointingConfig. TimeEndpointingConfig returns no finals.",
  ],
  [
    "Bolna",
    "0.11.79",
    "DEEPGRAM_HOST=api.speechrevolutions.com DEEPGRAM_HOST_PROTOCOL=wss DEEPGRAM_AUTH_TOKEN=<key>",
    "",
  ],
  [
    "VideoSDK Agents",
    "videosdk-agents 1.0.30, videosdk-plugins-deepgram 1.0.30",
    'DeepgramSTT(api_key=..., base_url="wss://api.speechrevolutions.com/v1/listen")',
    "",
  ],
  [
    "Rasa",
    "rasa-pro 3.22.3",
    'asr: {name: deepgram, endpoint: "wss://api.speechrevolutions.com/v1/listen"}, key in DEEPGRAM_API_KEY',
    "",
  ],
  [
    "jambonz, Deepgram vendor with a custom URI",
    "mod_deepgram_transcribe from drachtio-freeswitch-mrf 0.9.6",
    'deepgramSttUri: "api.speechrevolutions.com", deepgramSttUseTls: true',
    "The FreeSWITCH module was run on its own, with one mono call. A full jambonz install and stereo were not run.",
  ],
];

export default function DeepgramCompatiblePage() {
  return (
    <>
      <h1>Deepgram-compatible streaming</h1>
      <p>
        <code>wss://api.speechrevolutions.com/v1/listen</code> speaks Deepgram&apos;s live
        streaming protocol and runs on our <Link href="/streaming">real-time streaming</Link>. It is
        not a full copy of Deepgram: the clients below were run against it and work for live
        streaming with the setting shown, and the <a href="#not-supported">list after them</a> says
        what does not work yet.
      </p>

      <h2 id="tested">Tested clients</h2>
      <p>
        Run against production on 2026-12-05 and 06 with your Speech Revolutions API key in place of
        the Deepgram key. Each client connected and received interim results, finals and its
        end-of-utterance events.
      </p>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Client</th>
              <th>Version tested</th>
              <th>Setting</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {TESTED.map(([client, version, setting, notes]) => (
              <tr key={client}>
                <td>{client}</td>
                <td>{version}</td>
                <td><code>{setting}</code></td>
                <td>{notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 id="not-supported">Not supported yet</h2>
      <ul>
        <li>
          <strong>The Deepgram .NET SDK&apos;s <code>Metadata</code> event.</strong> With{" "}
          <code>baseAddress: &quot;api.speechrevolutions.com&quot;</code> the .NET SDK (7.7.0)
          connects and receives interim results, finals, <code>SpeechStarted</code> and{" "}
          <code>UtteranceEnd</code>, and closes normally. Its handler for the closing{" "}
          <code>Metadata</code> message never fires: our message has an empty{" "}
          <code>created</code>, which the SDK cannot read as a date. Do not wait for that event.
          (Run on 2026-12-06. Since that day this endpoint no longer needs a{" "}
          <code>User-Agent</code> header, so the SDK needs no extra <code>headers</code> option.)
        </li>
        <li>
          <strong>Prerecorded audio.</strong> There is no <code>POST /v1/listen</code>; it answers
          404, so the SDKs&apos; prerecorded transcription calls and LiveKit&apos;s{" "}
          <code>recognize()</code> fail. For files use{" "}
          <Link href="/api-reference/transcribe">transcribe</Link> or the{" "}
          <Link href="/api-reference/openai-compatible">OpenAI-compatible endpoint</Link>.
        </li>
        <li>
          <strong>Staying open without audio.</strong> A session is closed (code 1011) about 30 s
          after the last audio, whether or not the client sends <code>KeepAlive</code>. A 12 s
          pause was fine in the Deepgram SDKs, LiveKit, Pipecat, TEN, Bolna and Rasa. After a longer pause, such as a muted microphone
          or a call on hold, the client has to reconnect.
        </li>
        <li>
          <strong>Container formats.</strong> Give <code>encoding</code> on every connection.
          Without it the audio is read as 16 kHz <code>linear16</code>; MP3, WebM and WAV headers
          are not detected. <code>opus</code>, <code>flac</code> and <code>linear32</code> are
          refused.
        </li>
        <li>
          <strong><code>multichannel=true</code>.</strong> It is ignored: you get one mixed stream,
          and results always carry <code>channel_index [0,1]</code>.
        </li>
        <li>
          <strong>HTTP 401 for a bad key.</strong> An invalid key is accepted and the socket is then
          closed with code 1008. Several clients treat that as a dropped connection and reconnect
          in a loop, so check the key first if you see repeated reconnects.
        </li>
      </ul>

      <h2 id="connect">Connect</h2>
      <p>
        Authenticate as Deepgram clients do: <code>Authorization: Token &lt;key&gt;</code> (or{" "}
        <code>Bearer</code>), the <code>token, &lt;key&gt;</code> subprotocol, <code>X-API-Key</code>{" "}
        or <code>?token=</code>. Send binary audio frames; send{" "}
        <code>{"{"}&quot;type&quot;: &quot;CloseStream&quot;{"}"}</code> at the end. A{" "}
        <code>User-Agent</code> header is not required on this endpoint.
      </p>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Query parameter</th>
              <th>Supported</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>encoding</code></td>
              <td>Required: <code>linear16</code>, <code>mulaw</code> or <code>alaw</code></td>
            </tr>
            <tr>
              <td><code>sample_rate</code></td>
              <td>8000, 11025, 12000, 16000, 22050, 24000, 32000, 44100, 48000</td>
            </tr>
            <tr>
              <td><code>channels</code></td>
              <td>
                1–8 (two channels are mixed to mono; with more, only the first is transcribed).{" "}
                <code>multichannel</code> is ignored.
              </td>
            </tr>
            <tr>
              <td><code>language</code></td>
              <td>An ISO code, or <code>multi</code> / absent to detect</td>
            </tr>
            <tr>
              <td><code>interim_results</code></td>
              <td>Interim <code>Results</code> (<code>is_final: false</code>)</td>
            </tr>
            <tr>
              <td><code>keyterm</code> / <code>keywords</code></td>
              <td>Session vocabulary</td>
            </tr>
            <tr>
              <td><code>vad_events</code></td>
              <td><code>SpeechStarted</code> events</td>
            </tr>
            <tr>
              <td><code>utterance_end_ms</code></td>
              <td><code>UtteranceEnd</code> after each final</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        Other parameters (<code>model</code>, <code>smart_format</code>…) are accepted and ignored.{" "}
        <code>Finalize</code> ends the current utterance when speech is pending (the final arrived
        0.2–0.35 s later in testing); with nothing pending it returns nothing.{" "}
        <code>KeepAlive</code> does not extend the session (see above). Finals arrive with{" "}
        <code>is_final</code> and <code>speech_final</code> both true; word times within a final are
        spread evenly over the utterance and word confidence is always 1.0. An interim&apos;s{" "}
        <code>start</code> is the end of the previous final; the final carries the true start. The
        closing <code>Metadata</code> message has an empty <code>created</code>, and its{" "}
        <code>duration</code> is the end of the last final.
      </p>

      <h2 id="example">Example: phone audio</h2>
      <p>8 kHz μ-law, the format of most telephony streams, with interim results:</p>
      <CodeBlock
        language="python"
        code={`# pip install websockets
import asyncio, json, os
import websockets

async def main():
    url = ("wss://api.speechrevolutions.com/v1/listen"
           "?encoding=mulaw&sample_rate=8000&interim_results=true&language=en")
    headers = {"Authorization": f"Token {os.environ['SPEECHREVOLUTIONS_API_KEY']}"}
    async with websockets.connect(url, additional_headers=headers) as ws:
        audio = open("call.ulaw", "rb").read()   # raw 8 kHz mu-law

        async def send():
            for i in range(0, len(audio), 800):   # 100 ms per frame
                await ws.send(audio[i:i + 800])
                await asyncio.sleep(0.1)
            await ws.send(json.dumps({"type": "CloseStream"}))

        sender = asyncio.create_task(send())
        async for raw in ws:
            m = json.loads(raw)
            if m.get("type") == "Results" and m["is_final"]:
                print(m["channel"]["alternatives"][0]["transcript"])
        await sender

asyncio.run(main())`}
      />
      <p>
        For LiveKit, Pipecat and Vapi, see their pages:{" "}
        <Link href="/integrations/livekit">LiveKit</Link>,{" "}
        <Link href="/integrations/pipecat">Pipecat</Link>,{" "}
        <Link href="/integrations/vapi">Vapi</Link>.
      </p>
    </>
  );
}
