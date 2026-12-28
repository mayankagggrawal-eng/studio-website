// Strongly consistent, per-IP assistant rate limiting for the Pages Function.
// One Durable Object instance serializes requests for each hashed IP.
export class AssistantRateLimiter {
  constructor(ctx) {
    this.ctx = ctx;
    this.sql = ctx.storage.sql;
    ctx.blockConcurrencyWhile(async () => {
      this.sql.exec(`
        CREATE TABLE IF NOT EXISTS assistant_rate_limits (
          bucket TEXT NOT NULL,
          window INTEGER NOT NULL,
          count INTEGER NOT NULL,
          expires_at INTEGER NOT NULL,
          PRIMARY KEY (bucket, window)
        )
      `);
      this.sql.exec(
        "CREATE INDEX IF NOT EXISTS idx_assistant_rate_limits_expiry ON assistant_rate_limits (expires_at)"
      );
    });
  }

  async fetch(request) {
    if (request.method !== "POST") {
      return new Response("Method not allowed.", { status: 405, headers: { Allow: "POST" } });
    }

    const url = new URL(request.url);
    if (url.pathname !== "/consume") {
      return new Response("Not found.", { status: 404 });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "Invalid JSON." }, { status: 400 });
    }

    const bucket = typeof body?.bucket === "string" ? body.bucket : "";
    const limit = Number(body?.limit);
    const windowSeconds = Number(body?.windowSeconds);
    if (
      !/^[a-z0-9:_-]{1,180}$/i.test(bucket) ||
      !Number.isInteger(limit) || limit < 1 || limit > 1000 ||
      !Number.isInteger(windowSeconds) || windowSeconds < 1 || windowSeconds > 86400
    ) {
      return Response.json({ error: "Invalid rate-limit parameters." }, { status: 400 });
    }

    const now = Math.floor(Date.now() / 1000);
    const window = Math.floor(now / windowSeconds);
    const expiresAt = (window + 1) * windowSeconds + 5;
    let allowed = false;
    let count = 0;

    // The read/check/write sequence is one synchronous SQLite transaction.
    // Concurrent requests routed to this IP's Durable Object cannot overspend the limit.
    this.ctx.storage.transactionSync(() => {
      this.sql.exec("DELETE FROM assistant_rate_limits WHERE expires_at <= ?", now);
      const row = this.sql.exec(
        "SELECT count FROM assistant_rate_limits WHERE bucket = ? AND window = ?",
        bucket,
        window
      ).toArray()[0];

      count = Number(row?.count || 0);
      if (count >= limit) return;

      if (row) {
        this.sql.exec(
          "UPDATE assistant_rate_limits SET count = count + 1, expires_at = ? WHERE bucket = ? AND window = ?",
          expiresAt,
          bucket,
          window
        );
      } else {
        this.sql.exec(
          "INSERT INTO assistant_rate_limits (bucket, window, count, expires_at) VALUES (?, ?, 1, ?)",
          bucket,
          window,
          expiresAt
        );
      }

      count += 1;
      allowed = true;
    });

    return Response.json(
      {
        allowed,
        count,
        retryAfter: Math.max(1, (window + 1) * windowSeconds - now)
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }
}

export default {
  fetch() {
    return new Response("Assistant rate limiter is available only through its Durable Object binding.", {
      status: 404,
      headers: { "Cache-Control": "no-store" }
    });
  }
};
