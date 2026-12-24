import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(express.static(__dirname));
const WORKER_URL = "https://tg-anon-proxy.kolenakolena173.workers.dev";

fetch("https://tg-anon-proxy.kolenakolena173.workers.dev](https://tg-anon-proxy.kolenakolena173.workers.dev", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ message: text })
})

const ALLOWED_ORIGIN = "https://unknown-messege.kolenakolena173.workers.dev";

function corsHeaders(origin) {
  const allow = origin === ALLOWED_ORIGIN ? origin : ALLOWED_ORIGIN;
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  };
}
const CHAT_ID = process.env.CHAT_ID || "";

app.post("/api/send", async (req, res) => {
  const { firstName, lastName, userName, email, message } = req.body || {};

  if (!message || !message.trim()) {
    return res.status(400).json({ error: "الرسالة فارغة" });
  }

  const text = [
    "📩 رسالة جديدة من الموقع",
    `👤 الاسم: ${firstName || ""} ${lastName || ""}`.trim(),
    `🔹 اليوزر: ${userName || "غير متوفر"}`,
    `📧 الإيميل: ${email || "غير متوفر"}`,
    `💬 الرسالة:\n${message.trim()}`,
  ].join("\n");

  try {
    const tgRes = await fetch(WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: CHAT_ID, text }),
    });

    const data = await tgRes.json();

    if (!tgRes.ok || data.ok === false) {
      console.error("Telegram error:", data);
      return res.status(502).json({ error: data.description || "فشل الإرسال لتيليغرام" });
    }

    return res.json({ ok: true });
  } catch (err) {
    console.error("Fetch error:", err);
    return res.status(500).json({ error: "خطأ في الاتصال بتيليغرام" });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`السيرفر يعمل على: http://localhost:${PORT}`);
});