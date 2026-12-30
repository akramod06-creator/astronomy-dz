/**
 * Vercel Serverless AI Proxy for Astronomy DZ Bot (/api/chat)
 * Reads GEMINI_API_KEY from server environment variables so no API key is ever exposed client-side.
 */
const CANDIDATE_MODELS = ["gemini-flash-lite-latest", "gemini-flash-latest", "gemini-2.0-flash", "gemini-2.5-flash"];

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const serverKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY || "";
  if (!serverKey) {
    return res.status(503).json({
      error: "SERVER_AI_UNCONFIGURED",
      fallback: "local"
    });
  }

  try {
    const payload = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    for (const model of CANDIDATE_MODELS) {
      const upstream = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${encodeURIComponent(serverKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        }
      );

      if ([404, 429, 500, 502, 503, 504].includes(upstream.status)) {
        continue;
      }
      if (!upstream.ok || !upstream.body) {
        const text = await upstream.text().catch(() => "");
        return res.status(upstream.status || 502).json({ error: text || "Upstream AI error" });
      }

      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      const reader = upstream.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        res.write(Buffer.from(value));
      }
      return res.end();
    }

    return res.status(503).json({ error: "ALL_MODELS_BUSY", fallback: "local" });
  } catch (err) {
    return res.status(500).json({ error: err?.message || "Chat proxy failed" });
  }
}
