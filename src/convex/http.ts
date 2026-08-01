import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { api } from "./_generated/api";

/**
 * Twilio inbound-SMS webhook.
 *
 * Point a Twilio phone number's "A message comes in" webhook at
 *   https://<deployment>.convex.site/sms
 * with method POST. Twilio POSTs form-encoded params (From, Body, ...) and we
 * reply with TwiML containing the response message, which Twilio then delivers
 * as the reply SMS. The core loop needs NO Twilio credentials on our side.
 *
 * Optional: set TWILIO_AUTH_TOKEN to require a valid X-Twilio-Signature.
 * The demo inbox calls the same `processSms` mutation the webhook uses.
 */

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function validTwilioSignature(
  authToken: string,
  url: string,
  params: Record<string, string>,
  signature: string | null
): Promise<boolean> {
  if (!signature) return false;
  const data = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    data.encode(authToken),
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"]
  );
  const sortedParams = Object.keys(params)
    .sort()
    .map((k) => `${k}${params[k]}`)
    .join("");
  const canonical = url + sortedParams;
  const sig = await crypto.subtle.sign("HMAC", key, data.encode(canonical));
  const b64 = btoa(String.fromCharCode(...new Uint8Array(sig)));
  return b64 === signature;
}

const http = httpRouter();

http.route({
  path: "/sms",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const text = await request.text();
    const params = new URLSearchParams(text);
    const from = params.get("From") ?? "";
    const body = params.get("Body") ?? "";
    const messageSid = params.get("MessageSid") ?? "unknown";

    const replyXml = (message: string) =>
      new Response(
        `<?xml version="1.0" encoding="UTF-8"?><Response><Message>${escapeXml(
          message
        )}</Message></Response>`,
        { headers: { "Content-Type": "text/xml" } }
      );

    if (!from || !body.trim()) {
      return replyXml("Hi! Text HELP to see how Nexus works, or STATUS to see what's open.");
    }

    // Optional signature validation -- enabled once TWILIO_AUTH_TOKEN is set.
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    if (authToken) {
      const ok = await validTwilioSignature(
        authToken,
        request.url,
        Object.fromEntries(params.entries()),
        request.headers.get("X-Twilio-Signature")
      );
      if (!ok) {
        return new Response("Forbidden", { status: 403 });
      }
    }

    const result = await ctx.runMutation(api.statuses.processSms, { from, body });
    return replyXml(result.reply);
  }),
});

// Health check / landing for the .convex.site domain.
http.route({
  path: "/",
  method: "GET",
  handler: httpAction(async () => {
    return new Response("Nexus SMS webhook is live. Point Twilio at /sms.", {
      headers: { "Content-Type": "text/plain" },
    });
  }),
});

export default http;
