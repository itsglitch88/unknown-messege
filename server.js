export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowedOrigins = new Set([
      "https://unknown-messege.kolenakolena173.workers.dev",
      "http://127.0.0.1:5500",
      "http://localhost:5500",
    ]);

    const corsHeaders = {
      "Access-Control-Allow-Origin": allowedOrigins.has(origin)
        ? origin
        : "https://unknown-messege.kolenakolena173.workers.dev",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405, headers: corsHeaders });
    }

    try {
      const data = await request.json();
      const text = (data.message || "").toString().trim();

      if (!text || text.length > 2000) {
        return new Response(JSON.stringify({ error: "Invalid message length" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (!env.BOT_TOKEN || !env.CHAT_ID) {
        return new Response(JSON.stringify({ error: "Server configuration missing" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const tgMessage = `📩 رسالة مجهولة جديدة:\n${text}`;

      const tgRes = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: env.CHAT_ID,
          text: tgMessage,
        }),
      });

      if (!tgRes.ok) {
        return new Response(JSON.stringify({ error: "Failed to deliver message" }), {
          status: 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    } catch {
      return new Response(JSON.stringify({ error: "Bad request" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  },
};