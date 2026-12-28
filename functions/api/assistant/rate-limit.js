// Best-effort edge rate limiting for the public Studio Assistant endpoint.
// Bind a Cloudflare KV namespace as ASSISTANT_RATE_LIMIT for cross-isolate persistence.
// If KV is not bound, a per-isolate memory fallback limits bursts but is not globally reliable.
const localBuckets = new Map();
const LIMITS = {
  text: [{ name: "minute", limit: 12, seconds: 60 }, { name: "hour", limit: 120, seconds: 3600 }],
  voice: [{ name: "minute", limit: 4, seconds: 60 }, { name: "hour", limit: 20, seconds: 3600 }]
};
async function digest(value) {
  const bytes = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, "0")).join("");
}
async function consumeKV(kv, key, limit, ttl) {
  const current = Number(await kv.get(key) || 0);
  if (current >= limit) return false;
  await kv.put(key, String(current + 1), { expirationTtl: ttl + 5 });
  return true;
}
async function consumeDurableObject(namespace, ipHash, bucket, limit, windowSeconds) {
  const id = namespace.idFromName(ipHash);
  const stub = namespace.get(id);
  const response = await stub.fetch("https://assistant-rate-limiter.internal/consume", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ bucket, limit, windowSeconds })
  });
  if (!response.ok) throw new Error("Durable Object rate-limit request failed");
  const result = await response.json();
  if (typeof result?.allowed !== "boolean") throw new Error("Invalid Durable Object rate-limit response");
  return result;
}
function consumeLocal(key, limit, ttl, now) {
  const current = localBuckets.get(key);
  if (!current || current.expiresAt <= now) {
    localBuckets.set(key, { count: 1, expiresAt: now + ttl * 1000 });
    return true;
  }
  if (current.count >= limit) return false;
  current.count += 1;
  return true;
}
export async function detectRepeatedMessage(request, env, message) {
  const normalized = String(message || "").toLowerCase().replace(/\s+/g, " ").trim();
  if (normalized.length < 8) return { repeated: false };
  const ip = request.headers.get("CF-Connecting-IP") || "local-development";
  const fingerprint = await digest(ip + "|" + normalized);
  const now = Date.now();
  const window = Math.floor(now / 60000);
  const key = `assistant:duplicate:${window}:${fingerprint}`;
  const durable = env.ASSISTANT_RATE_LIMITER;
  if (durable && typeof durable.idFromName === "function" && typeof durable.get === "function") {
    try {
      const result = await consumeDurableObject(durable, await digest(ip), `duplicate:${fingerprint}`, 4, 60);
      if (!result.allowed) return { repeated: true, retryAfter: result.retryAfter || 60 };
      return { repeated: false };
    } catch (error) {
      console.error("Assistant Durable Object duplicate-check unavailable; using fallback:", error?.name);
    }
  }
  const kv = env.NPD_ASSISTANT_RATE_LIMIT || env.ASSISTANT_RATE_LIMIT;
  let count;
  if (kv && typeof kv.get === "function" && typeof kv.put === "function") {
    try {
      count = Number(await kv.get(key) || 0);
      if (count >= 4) return { repeated: true, retryAfter: Math.max(1, (window + 1) * 60 - Math.floor(now / 1000)) };
      await kv.put(key, String(count + 1), { expirationTtl: 65 });
    } catch (error) {
      console.error("Assistant duplicate-check KV unavailable; using isolate fallback:", error?.name);
      count = localBuckets.get(key);
      if (!count || count.expiresAt <= now) localBuckets.set(key, { count: 1, expiresAt: now + 65000 });
      else if (count.count >= 4) return { repeated: true, retryAfter: 60 - Math.floor((now % 60000) / 1000) };
      else count.count += 1;
    }
  } else {
    const current = localBuckets.get(key);
    if (!current || current.expiresAt <= now) localBuckets.set(key, { count: 1, expiresAt: now + 65000 });
    else if (current.count >= 4) return { repeated: true, retryAfter: 60 - Math.floor((now % 60000) / 1000) };
    else current.count += 1;
  }
  return { repeated: false };
}
export async function enforceAssistantRateLimit(request, env, kind = "text") {
  const ip = request.headers.get("CF-Connecting-IP") || "local-development";
  const ipHash = await digest(ip);
  const now = Date.now();
  const limits = LIMITS[kind] || LIMITS.text;
  const kv = env.NPD_ASSISTANT_RATE_LIMIT || env.ASSISTANT_RATE_LIMIT;
  const durable = env.ASSISTANT_RATE_LIMITER;
  let persistent = false;
  for (const rule of limits) {
    const window = Math.floor(now / (rule.seconds * 1000));
    const key = `assistant:rl:${kind}:${rule.name}:${window}:${ipHash}`;
    let allowed;
    if (durable && typeof durable.idFromName === "function" && typeof durable.get === "function") {
      try {
        const result = await consumeDurableObject(durable, ipHash, `${kind}:${rule.name}`, rule.limit, rule.seconds);
        allowed = result.allowed;
        persistent = true;
      } catch (error) {
        console.error("Assistant Durable Object rate-limit unavailable; using fallback:", error?.name);
        if (kv && typeof kv.get === "function" && typeof kv.put === "function") {
          try { allowed = await consumeKV(kv, key, rule.limit, rule.seconds); persistent = true; }
          catch (kvError) { console.error("Assistant rate-limit KV unavailable; using isolate fallback:", kvError?.name); allowed = consumeLocal(key, rule.limit, rule.seconds, now); }
        } else {
          allowed = consumeLocal(key, rule.limit, rule.seconds, now);
        }
      }
    } else if (kv && typeof kv.get === "function" && typeof kv.put === "function") {
      try { allowed = await consumeKV(kv, key, rule.limit, rule.seconds); persistent = true; }
      catch (error) { console.error("Assistant rate-limit KV unavailable; using isolate fallback:", error?.name); allowed = consumeLocal(key, rule.limit, rule.seconds, now); }
    } else {
      allowed = consumeLocal(key, rule.limit, rule.seconds, now);
    }
    if (!allowed) return { allowed: false, retryAfter: Math.max(1, (window + 1) * rule.seconds - Math.floor(now / 1000)) };
  }
  // Bound isolate memory without clearing every active bucket at once.
  // This remains a best-effort fallback: isolate-local state is not globally atomic.
  if (localBuckets.size > 5000) {
    for (const [key, value] of localBuckets) {
      if (value.expiresAt <= now) localBuckets.delete(key);
    }
    if (localBuckets.size > 5000) {
      const targetSize = 4000;
      const iterator = localBuckets.keys();
      while (localBuckets.size > targetSize) {
        const oldest = iterator.next();
        if (oldest.done) break;
        localBuckets.delete(oldest.value);
      }
    }
  }
  return { allowed: true, persistent };
}
