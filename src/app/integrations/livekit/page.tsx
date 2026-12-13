import { CodeBlock } from "@/components/CodeBlock";
import { docMeta } from "@/lib/metadata";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = docMeta({
  title: "LiveKit Agents real-time speech-to-text",
  description:
    "Use Speech Revolutions real-time speech-to-text in a LiveKit voice agent, through LiveKit's Deepgram plugin pointed at our Deepgram-compatible endpoint.",
});

export default function LiveKitPage() {
  return (
    <>
      <h1>LiveKit Agents</h1>
      <p>
        LiveKit&apos;s Deepgram plugin takes a <code>base_url</code>. Point it at our{" "}
        <Link href="/api-reference/deepgram-compatible">Deepgram-compatible endpoint</Link> with a
        Speech Revolutions API key, and the agent streams to us. Tested with{" "}
        <code>livekit-agents</code> 1.9.1 and <code>livekit-plugins-deepgram</code> 1.9.1 (Python).
      </p>
      <CodeBlock
        language="python"
        code={`# pip install "livekit-agents" "livekit-plugins-deepgram"
import os
from livekit.plugins import deepgram

stt = deepgram.STT(
    base_url="wss://api.speechrevolutions.com/v1/listen",
    api_key=os.environ["SPEECHREVOLUTIONS_API_KEY"],
    language="en",          # or "multi" to detect
    interim_results=True,
)

# then, as usual:
# session = AgentSession(stt=stt, llm=..., tts=..., vad=...)`}
      />
      <p>
        You get interim and final transcripts with word times, and start-of-speech and
        end-of-speech events. Pricing is our <Link href="/streaming">streaming</Link> rate.
      </p>
      <h2 id="javascript">JavaScript</h2>
      <p>
        LiveKit Agents for JavaScript works the same way. Tested on 2026-12-06 with{" "}
        <code>@livekit/agents</code> 1.11.1 and <code>@livekit/agents-plugin-deepgram</code> 1.11.1.
        Here <code>baseUrl</code> is the host only; the plugin adds <code>/v1/listen</code>.
      </p>
      <CodeBlock
        language="typescript"
        code={`// npm install @livekit/agents @livekit/agents-plugin-deepgram
import { STT } from "@livekit/agents-plugin-deepgram";

const stt = new STT({
  baseUrl: "wss://api.speechrevolutions.com",
  apiKey: process.env.SPEECHREVOLUTIONS_API_KEY,
  language: "en",
  interimResults: true,
});`}
      />
      <p>Limits, as tested:</p>
      <ul>
        <li>
          Streaming only, in both languages. The plugin&apos;s non-streaming{" "}
          <code>recognize()</code> does not work through this endpoint.
        </li>
        <li>
          A session closes about 30 s after the last audio; see the{" "}
          <Link href="/api-reference/deepgram-compatible#not-supported">endpoint&apos;s limits</Link>.
        </li>
      </ul>
    </>
  );
}
