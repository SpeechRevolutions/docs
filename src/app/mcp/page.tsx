import { CodeBlock } from "@/components/CodeBlock";
import { Callout } from "@/components/DocsUI";
import { ADD_ONS, PRICING, SITE } from "@/lib/constants";
import { docMeta } from "@/lib/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = docMeta({
  title: "MCP server for speech-to-text",
  description:
    "Let Claude, ChatGPT, Cursor or any MCP client transcribe audio with speaker labels: connect the hosted server and sign in, or run it locally with a key.",
});

const REMOTE = "https://mcp.speechrevolutions.com/mcp";

export default function McpPage() {
  return (
    <>
      <h1>MCP server</h1>
      <p>
        The Model Context Protocol (MCP) lets an assistant call tools directly. The Speech
        Revolutions MCP server exposes this API as tools, so you can ask an assistant to
        &ldquo;transcribe this recording and tell me who said what&rdquo; without writing code
        or copying job IDs.
      </p>
      <p>There are two ways to run it:</p>
      <ul>
        <li>
          <strong>Hosted</strong>, at <code>{REMOTE}</code>. Nothing to install: add the URL to
          your client and sign in with your Speech Revolutions account. Best for Claude, ChatGPT
          and other apps that connect to servers by URL.
        </li>
        <li>
          <strong>Local</strong>, inside the JavaScript SDK. Your client starts it as a
          subprocess with your API key. It can read files on your computer directly.
        </li>
      </ul>

      <h2>Hosted server</h2>
      <p>
        Add <code>{REMOTE}</code> as a remote MCP server (Streamable HTTP). The first time a tool
        needs your account, your client opens a Speech Revolutions sign-in page (some clients,
        such as ChatGPT, open it as soon as you connect): pick the organization to bill and click
        Allow. Until then you can call <code>try_example_transcription</code> without signing in.
        The client gets its own key for that organization, and you can
        disconnect it any time under Settings &rarr; Connected apps in{" "}
        <a href={SITE.consoleUrl}>the console</a>.
      </p>

      <p>Claude Code:</p>
      <CodeBlock language="bash" code={`claude mcp add --transport http speechrevolutions ${REMOTE}`} />

      <p>Cursor, and other clients configured with JSON:</p>
      <CodeBlock
        language="json"
        code={`{
  "mcpServers": {
    "speechrevolutions": {
      "url": "${REMOTE}"
    }
  }
}`}
      />

      <p>
        In Claude and ChatGPT, add it as a custom connector with the same URL. A client that
        cannot sign in can send an API key instead, as{" "}
        <code>Authorization: Bearer stt_...</code>.
      </p>

      <h3>Hosted tools</h3>
      <table>
        <thead>
          <tr>
            <th>Tool</th>
            <th>What it does</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>transcribe_audio_url</code>
            </td>
            <td>
              Transcribe a public audio or video URL and return the text. Waits up to five
              minutes, then hands back the job ID.
            </td>
          </tr>
          <tr>
            <td>
              <code>submit_transcription_job</code>
            </td>
            <td>Submit a URL and return a job ID at once, for long recordings and batches.</td>
          </tr>
          <tr>
            <td>
              <code>create_upload_link</code>, <code>complete_upload</code>
            </td>
            <td>
              For a file on your computer: the hosted server cannot read your disk, so it gives
              you a one-time <code>curl</code> command to upload the file, then starts the job.
            </td>
          </tr>
          <tr>
            <td>
              <code>check_job</code>, <code>get_transcript</code>, <code>list_jobs</code>
            </td>
            <td>Job status, the finished transcript, and recent jobs.</td>
          </tr>
        </tbody>
      </table>
      <p>
        Two prompts come with it: <code>meeting_notes</code> (summary, decisions and action
        items with owners) and <code>quote_finder</code> (exact quotes on a topic, with who said
        them and when).
      </p>

      <h2>Local server</h2>
      <p>
        The local server ships inside the JavaScript SDK. There is nothing separate to install.
      </p>

      <h3>Setup</h3>
      <p>
        Add this to your MCP client&apos;s configuration. In Claude Desktop that is{" "}
        <code>claude_desktop_config.json</code>; other clients use the same shape.
      </p>

      <CodeBlock
        language="json"
        code={`{
  "mcpServers": {
    "speechrevolutions": {
      "command": "npx",
      "args": ["-y", "speechrevolutions", "mcp"],
      "env": {
        "SPEECHREVOLUTIONS_API_KEY": "stt_..."
      }
    }
  }
}`}
      />

      <p>
        Restart the client. If you don&apos;t have an API key, create one in{" "}
        <a href={SITE.consoleUrl}>the console</a>. New accounts start with $10 of credit,
        about 111 hours of audio at the base rate.
      </p>

      <Callout tone="info">
        The server runs locally as a subprocess of your MCP client and reads the API key from
        its environment. The key is sent only to the Speech Revolutions API, the same way the
        SDK sends it.
      </Callout>

      <h3>Local tools</h3>
      <table>
        <thead>
          <tr>
            <th>Tool</th>
            <th>What it does</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>transcribe_audio</code>
            </td>
            <td>
              Transcribe a local file or public URL and return the text. Waits for the result,
              so use it for recordings up to about 30 minutes.
            </td>
          </tr>
          <tr>
            <td>
              <code>submit_transcription_job</code>
            </td>
            <td>
              Submit a recording and return a job ID immediately. Use it for longer recordings
              and for batches.
            </td>
          </tr>
          <tr>
            <td>
              <code>check_job</code>
            </td>
            <td>Report whether a job is processing, complete, or failed.</td>
          </tr>
          <tr>
            <td>
              <code>get_transcript</code>
            </td>
            <td>
              Return a completed transcript as text, JSON, SRT, or VTT.
            </td>
          </tr>
          <tr>
            <td>
              <code>list_jobs</code>
            </td>
            <td>List recent jobs on the account, newest first.</td>
          </tr>
        </tbody>
      </table>

      <h2>Output</h2>
      <p>
        Transcripts are returned as readable text with timestamps, not as raw JSON. Speaker labels are included when the call asks for them (<code>speaker_labels</code>, off by default, +$0.02 per audio hour):
      </p>

      <CodeBlock
        language="text"
        code={`Job: f1c3ae59-00bc-4e39-aa9e-5afed8c3974a · Detected language: en · Speakers: 3

[0:00] SPEAKER_1: You are already ahead of 90% of the people your age if you
can just communicate competently.
[0:12] SPEAKER_2: That tracks with what we saw in the hiring data.`}
      />

      <p>
        This keeps long recordings within the assistant&apos;s context. To get per-word
        timings and confidences, call <code>get_transcript</code> with{" "}
        <code>format: &quot;json&quot;</code>.
      </p>
      <p>
        Long transcripts are truncated with a notice that names the job ID and how much was
        cut. Raise <code>max_characters</code> to get more.
      </p>

      <h2>Cost</h2>
      <p>
        The same as any other API call: ${PRICING.standardPerHour.toFixed(2)} per audio hour,
        plus any add-ons the call turns on (speaker diarization is $
        {ADD_ONS[0].perHour.toFixed(2)} an hour more). Tool calls that only check status or list
        jobs are free.
      </p>

      <h2>Troubleshooting</h2>
      <p>
        If the hosted server asks you to sign in again, its access was disconnected or has
        expired; signing in issues a new one. If the local server doesn&apos;t appear in your
        client, run it manually. It prints errors to
        stderr, which some clients hide:
      </p>

      <CodeBlock
        language="bash"
        code={`SPEECHREVOLUTIONS_API_KEY=stt_... npx -y speechrevolutions mcp`}
      />

      <p>
        It prints a readiness line and then waits for input. If it reports that the key is
        unset, the <code>env</code> block in your configuration isn&apos;t reaching the
        process.
      </p>
    </>
  );
}
