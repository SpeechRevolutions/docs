# Authentication — Speech Revolutions API

Machine-readable summary of how to authenticate against `https://api.speechrevolutions.com`.
The full reference is at https://docs.speechrevolutions.com/authentication and the formal
description, including the security scheme, is at https://docs.speechrevolutions.com/openapi.json

## Scheme

API key in a header, either form:

```
X-API-Key: stt_<64 hex characters>
Authorization: Bearer stt_<64 hex characters>
```

A static key from the console, or one issued by OAuth 2.1 (authorization code + PKCE, the console
as authorization server, metadata at https://console.speechrevolutions.com/.well-known/oauth-authorization-server).
The OAuth access token is itself a 24-hour API key with a rotating refresh token, sent the same way.
Protected-resource metadata (RFC 9728): https://www.speechrevolutions.com/.well-known/oauth-protected-resource
There is one scope, `api` (full access).

- Get a key in the console at https://console.speechrevolutions.com, or, as an agent with no human
  sign-up, buy one at the agent storefront https://agents.speechrevolutions.com (free $10 trial or
  prepaid credit; buying steps at https://agents.speechrevolutions.com/llms-full.txt?src=auth-md).
- Send it on every request, including the streaming endpoints.
- Every `/api/v1/*` route takes `X-API-Key` or `Authorization: Bearer <key>`. A 401 carries `WWW-Authenticate: Bearer resource_metadata="…"` pointing at the protected-resource metadata.
- The compatibility routes also take their own client's header: `Authorization: Bearer` on the OpenAI-compatible `/v1/audio/transcriptions`, and `Authorization: Token` or `Bearer` on the Deepgram-compatible `/v1/listen`.
- Set a `User-Agent`. A request with none is rejected at the edge (`403`) before it reaches the API on every route except five: `/api/v1/transcribe`, `/api/v1/stream`, `/v1/audio/transcriptions`, `/v1/listen` and `/v1/vapi`.

## Sandbox (test mode)

The test API at https://test-api.speechrevolutions.com has the same endpoints and response shapes,
takes the public key `stt_test_example` (any key starting with `stt_test_`; live keys are refused)
and costs nothing. It returns example transcripts and does not process your audio. Guide:
https://docs.speechrevolutions.com/test-api/

## Getting a key

Keys are created in the console at https://console.speechrevolutions.com. A key is shown once,
at creation, and only its hash is stored — it cannot be recovered afterwards, only replaced.

## Scope of a key

A key carries the full permissions of the account that owns it: it can create jobs, read and
cancel that account's jobs, and spend that account's credit. There are no read-only keys and no
per-endpoint permissions.

Treat a key as a server-side secret. Never ship one to a browser, a mobile app or any other
client you do not control — anything holding the key can spend the balance. The documented
integration patterns all keep the key on a server and proxy requests through it.

## Rotation and revocation

Create the replacement first, deploy it, then revoke the old key. Revocation takes effect
within an hour at the latest, and usually immediately.

## Failure modes

- `401` — missing, malformed or revoked key, with a `WWW-Authenticate` header.
- `402` — the key is valid but the account has no credit. Reads and cancellations still work.
- `429` — over the per-key rate limit for that endpoint; wait `Retry-After` seconds. Rate-limited routes report their limit on every response (`RateLimit-Policy`, `RateLimit`, `X-RateLimit-Limit/Remaining/Reset`).
- `403` with an HTML body — refused at the edge before the key was read. It does not mean the
  key is bad. Causes: more than 2,000 requests in 5 minutes from one IP address (all keys and
  endpoints together; wait a few minutes and slow down), a missing `User-Agent` (on any route other than the five above), or a
  `callback_url` / audio URL that is not a public address.

## Webhooks

Deliveries to your `callback_url` are signed with HMAC-SHA256 over the raw body, in the
`X-SR-Signature` header, alongside `X-SR-Event` and `X-SR-Delivery`. The signing secret
belongs to your organization: copy it from the console under API Keys → Webhook signing secret.
