const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEFAULT_FROM = "Jason Wu Portfolio <onboarding@resend.dev>";
const DEFAULT_TO = "jw7914+contact@nyu.edu";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isAllowedOrigin(originHeader) {
  if (!originHeader) return true;
  try {
    const url = new URL(originHeader);
    const host = url.hostname.toLowerCase();
    return (
      host === "jw7914.com" ||
      host === "www.jw7914.com" ||
      host.endsWith(".vercel.app") ||
      host === "localhost" ||
      host === "127.0.0.1"
    );
  } catch {
    return false;
  }
}

function parseBody(rawBody) {
  if (rawBody == null) return {};
  if (typeof rawBody === "string") {
    return JSON.parse(rawBody);
  }
  if (Buffer.isBuffer(rawBody)) {
    return JSON.parse(rawBody.toString("utf8"));
  }
  if (typeof rawBody === "object") {
    return rawBody;
  }
  return {};
}

export default async function handler(req, res) {
  const origin = req.headers?.origin || "";
  if (origin && !isAllowedOrigin(origin)) {
    return res.status(403).json({ error: "Origin not allowed." });
  }

  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    return res.status(405).json({ error: "Method not allowed." });
  }

  let body;
  try {
    body = parseBody(req.body);
  } catch {
    return res.status(400).json({ error: "Invalid JSON payload." });
  }

  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const message = typeof body?.message === "string" ? body.message.trim() : "";

  if (!name || name.length > 120) {
    return res.status(400).json({ error: "Name must be between 1 and 120 characters." });
  }
  if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
    return res.status(400).json({ error: "Please provide a valid email address." });
  }
  if (!message || message.length > 5000) {
    return res.status(400).json({ error: "Message must be between 1 and 5000 characters." });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: "Contact delivery is not configured yet." });
  }

  const from = process.env.RESEND_FROM || DEFAULT_FROM;
  const to = process.env.CONTACT_TO_EMAIL || DEFAULT_TO;
  const safeSubjectName = name.replace(/[\r\n]+/g, " ");

  const textBody = [
    "New message from jw7914.com",
    "",
    `From: ${name} <${email}>`,
    "",
    message,
  ].join("\n");

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #18181b; line-height: 1.6; max-width: 600px;">
      <h2 style="margin: 0 0 12px; font-size: 18px; color: #09090b;">New message from jw7914.com</h2>
      <p style="margin: 0 0 16px; font-size: 14px; color: #52525b;">
        <strong>From:</strong> ${escapeHtml(name)} &lt;<a href="mailto:${escapeHtml(email)}" style="color: #2563eb;">${escapeHtml(email)}</a>&gt;
      </p>
      <div style="padding: 16px; border: 1px solid #e4e4e7; border-radius: 8px; background: #fafafa; white-space: pre-wrap; font-size: 14px; color: #18181b;">${escapeHtml(message)}</div>
    </div>
  `.trim();

  try {
    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: `[jw7914.com] Message from ${safeSubjectName}`,
        text: textBody,
        html: htmlBody,
      }),
    });

    if (!resendRes.ok) {
      const errText = await resendRes.text().catch(() => "");
      console.error("[api/contact] Resend error:", resendRes.status, errText);
      return res.status(502).json({ error: "Failed to send message. Please try again." });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("[api/contact] Unexpected send error:", err);
    return res.status(502).json({ error: "Failed to send message. Please try again." });
  }
}
