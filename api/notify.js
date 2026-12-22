// Vercel function: sends a call request to WhatsApp through CallMeBot.
// Your number and key stay in Vercel environment variables, never in the website.
module.exports = async (req, res) => {
  const { WHATSAPP_PHONE, CALLMEBOT_APIKEY } = process.env;
  const d = req.body || {};
  if (req.method !== "POST" || !d.name || !d.phone || d.botcheck) return res.status(400).end();
  if (!WHATSAPP_PHONE || !CALLMEBOT_APIKEY) return res.status(503).end();

  const clean = (v) => String(v || "").slice(0, 400);
  const text = [
    "New call request",
    "Name: " + clean(d.name),
    "Phone: " + clean(d.country_code) + " " + clean(d.phone),
    "Email: " + clean(d.email),
    "Purpose: " + clean(d.purpose),
    "When: " + clean(d.preferred_date) + ", " + clean(d.preferred_time),
    "Reason: " + clean(d.message),
  ].join("\n");

  const query = new URLSearchParams({ phone: WHATSAPP_PHONE, text, apikey: CALLMEBOT_APIKEY });
  const reply = await fetch("https://api.callmebot.com/whatsapp.php?" + query);
  res.status(reply.ok ? 200 : 502).end();
};
