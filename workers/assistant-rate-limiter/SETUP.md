# Assistant rate limiter deployment

The Studio Assistant uses a SQLite-backed Durable Object for atomic per-IP rate-limit counters. The Pages Function can use it only after the Worker is deployed and its namespace is bound to the Pages project.

## 1. Deploy the Durable Object Worker

From the repository root in PowerShell:

```powershell
npx wrangler deploy --config workers/assistant-rate-limiter/wrangler.jsonc
```

This deploys the `npd-assistant-rate-limiter` Worker and provisions the `AssistantRateLimiter` SQLite Durable Object namespace through the v1 migration.

## 2. Bind it to Cloudflare Pages

In Cloudflare Dashboard:

1. Open **Workers & Pages** → **studio-website**.
2. Open **Settings** → **Bindings**.
3. Add a **Durable Object** binding.
4. Set the variable name to `ASSISTANT_RATE_LIMITER`.
5. Select the `AssistantRateLimiter` namespace from the `npd-assistant-rate-limiter` Worker.
6. Configure the binding for both **Production** and **Preview** environments if both environments are used.

## 3. Redeploy the Pages project

Redeploy `studio-website` after adding the binding. The Pages Function detects `env.ASSISTANT_RATE_LIMITER` automatically.

## Fallback behavior

- Durable Object available: strongly consistent, atomic per-IP counters are used.
- Durable Object unavailable: the existing KV counter is attempted.
- KV unavailable or not configured: an isolate-local best-effort fallback is used.

The KV and isolate fallbacks are not concurrency-safe. Do not treat them as equivalent to the Durable Object path.

## Verification

After deployment and binding, test the text and voice limits in Preview before production. Confirm that requests over the configured limit receive HTTP 429 with a `Retry-After` header. Do not remove the KV fallback until the Durable Object path has been verified in both Preview and Production.
