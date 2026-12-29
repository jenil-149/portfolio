import {
  getTrustedClientIp,
  hashSubmissionFingerprint,
  isAllowedOrigin,
  isDuplicateSubmission,
  recordSubmissionFingerprint,
  screenSubmissionContent,
} from "@/lib/contact-security";

export const dynamic = "force-dynamic";

const RESEND_API_URL = "https://api.resend.com/emails";
const DEFAULT_FROM_EMAIL = "Portfolio Contact <onboarding@resend.dev>";
const DEFAULT_TO_EMAIL = "jenil140509@gmail.com";

const MAX_BODY_BYTES = 16 * 1024; // 16 KB
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 254;
const MAX_SUBJECT_LENGTH = 160;
const MAX_MESSAGE_LENGTH = 5000;
const RESEND_TIMEOUT_MS = 8000;

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX_REQUESTS = 5;
const RATE_LIMIT_MAX_ENTRIES = 1000;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HEADER_INJECTION_PATTERN = /[\r\n]/;

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

function pruneRateLimitStore(now: number): void {
  for (const [key, entry] of rateLimitStore) {
    if (entry.resetAt <= now) {
      rateLimitStore.delete(key);
    }
  }

  while (rateLimitStore.size >= RATE_LIMIT_MAX_ENTRIES) {
    const oldestKey = rateLimitStore.keys().next().value;
    if (oldestKey === undefined) break;
    rateLimitStore.delete(oldestKey);
  }
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const existing = rateLimitStore.get(ip);

  if (!existing || existing.resetAt <= now) {
    if (rateLimitStore.size >= RATE_LIMIT_MAX_ENTRIES) {
      pruneRateLimitStore(now);
    }
    rateLimitStore.set(ip, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return { allowed: true };
  }

  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return { allowed: false, retryAfterSec };
  }

  existing.count += 1;
  // Refresh insertion order so active IPs aren't evicted as oldest
  rateLimitStore.delete(ip);
  rateLimitStore.set(ip, existing);
  return { allowed: true };
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function stripControlChars(value: string, preserveNewlines = false): string {
  if (preserveNewlines) {
    // Keep \n and \t, drop other ASCII control characters (including \r -> normalized to \n)
    return value.replaceAll("\r\n", "\n").replaceAll("\r", "\n").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  }
  return value.replace(/[\u0000-\u001F\u007F]/g, "");
}

async function readBodyWithLimit(
  request: Request,
  maxBytes: number,
): Promise<{ ok: true; text: string } | { ok: false }> {
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader !== null) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      return { ok: false };
    }
  }

  if (!request.body) {
    return { ok: true, text: "" };
  }

  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: false });
  let totalBytes = 0;
  let result = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        return { ok: false };
      }
      result += decoder.decode(value, { stream: true });
    }
    result += decoder.decode();
    return { ok: true, text: result };
  } catch {
    return { ok: false };
  }
}

export async function POST(request: Request) {
  if (!isAllowedOrigin(request)) {
    return Response.json(
      { error: "Forbidden request origin." },
      { status: 403 },
    );
  }

  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.includes("application/json")) {
    return Response.json(
      { error: "Invalid request format. Please send JSON." },
      { status: 415 },
    );
  }

  const clientIp = getTrustedClientIp(request);
  const rateLimit = checkRateLimit(clientIp);
  if (!rateLimit.allowed) {
    return Response.json(
      { error: "Too many messages sent. Please wait a few minutes and try again." },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSec ?? 60) },
      },
    );
  }

  const bodyResult = await readBodyWithLimit(request, MAX_BODY_BYTES);
  if (!bodyResult.ok) {
    return Response.json(
      { error: "Message payload is too large." },
      { status: 413 },
    );
  }

  let rawPayload: unknown;
  try {
    rawPayload = JSON.parse(bodyResult.text);
  } catch {
    return Response.json(
      { error: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  if (!rawPayload || typeof rawPayload !== "object" || Array.isArray(rawPayload)) {
    return Response.json(
      { error: "Invalid request payload." },
      { status: 400 },
    );
  }

  const payload = rawPayload as Record<string, unknown>;

  // Honeypot: silently succeed without calling Resend.
  if (typeof payload.website === "string" && payload.website.trim().length > 0) {
    return Response.json({ ok: true }, { status: 200 });
  }

  const rawName = typeof payload.name === "string" ? payload.name : "";
  const rawEmail = typeof payload.email === "string" ? payload.email : "";
  const rawSubject = typeof payload.subject === "string" ? payload.subject : "";
  const rawMessage = typeof payload.message === "string" ? payload.message : "";

  if (
    HEADER_INJECTION_PATTERN.test(rawEmail) ||
    HEADER_INJECTION_PATTERN.test(rawSubject) ||
    HEADER_INJECTION_PATTERN.test(rawName)
  ) {
    return Response.json(
      { error: "Invalid characters in name, email, or subject." },
      { status: 400 },
    );
  }

  const name = stripControlChars(rawName).trim();
  const email = stripControlChars(rawEmail).trim();
  const subject = stripControlChars(rawSubject).trim();
  const message = stripControlChars(rawMessage, true).trim();

  if (!name || !email || !subject || !message) {
    return Response.json(
      { error: "Please fill in all fields before sending." },
      { status: 400 },
    );
  }

  if (name.length > MAX_NAME_LENGTH) {
    return Response.json(
      { error: `Name must be ${MAX_NAME_LENGTH} characters or fewer.` },
      { status: 400 },
    );
  }

  if (email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
    return Response.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  if (subject.length > MAX_SUBJECT_LENGTH) {
    return Response.json(
      { error: `Subject must be ${MAX_SUBJECT_LENGTH} characters or fewer.` },
      { status: 400 },
    );
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    return Response.json(
      { error: `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.` },
      { status: 400 },
    );
  }

  const screening = screenSubmissionContent({ name, subject, message });
  if (!screening.ok) {
    console.warn("Contact submission blocked by security screening", {
      reason: screening.reason,
    });
    return Response.json(
      { error: "Message could not be accepted. Please revise and try again." },
      { status: 400 },
    );
  }

  const fingerprint = hashSubmissionFingerprint({
    ip: clientIp,
    email,
    subject,
    message,
  });
  if (isDuplicateSubmission(fingerprint)) {
    return Response.json(
      { error: "Duplicate message detected. Please wait a few minutes before resending." },
      { status: 409 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return Response.json(
      { error: "Contact service is not configured yet. Please email directly." },
      { status: 503 },
    );
  }

  const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;
  const toEmail =
    process.env.CONTACT_TO_EMAIL?.trim() ||
    process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() ||
    DEFAULT_TO_EMAIL;

  const textBody = [
    `New message from your portfolio contact form`,
    ``,
    `Name: ${name}`,
    `Email: ${email}`,
    `Subject: ${subject}`,
    ``,
    message,
  ].join("\n");

  const htmlBody = [
    `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; line-height: 1.5; color: #111111;">`,
    `  <p style="font-size: 12px; letter-spacing: 0.06em; text-transform: uppercase; color: #666666; margin: 0 0 16px;">New portfolio message</p>`,
    `  <p style="margin: 0 0 6px;"><strong>Name:</strong> ${escapeHtml(name)}</p>`,
    `  <p style="margin: 0 0 6px;"><strong>Email:</strong> ${escapeHtml(email)}</p>`,
    `  <p style="margin: 0 0 16px;"><strong>Subject:</strong> ${escapeHtml(subject)}</p>`,
    `  <hr style="border: 0; border-top: 1px solid #e5e5e5; margin: 16px 0;" />`,
    `  <p style="white-space: pre-wrap; margin: 0;">${escapeHtml(message)}</p>`,
    `</div>`,
  ].join("\n");

  try {
    const resendResponse = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: `[Portfolio] ${subject}`,
        text: textBody,
        html: htmlBody,
      }),
      signal: AbortSignal.timeout(RESEND_TIMEOUT_MS),
    });

    if (!resendResponse.ok) {
      console.error("Resend email delivery failed", {
        status: resendResponse.status,
      });
      return Response.json(
        { error: "Could not send message right now. Please try again or email directly." },
        { status: 502 },
      );
    }

    recordSubmissionFingerprint(fingerprint);
    return Response.json({ ok: true }, { status: 200 });
  } catch (err) {
    const reason =
      err instanceof Error && err.name === "TimeoutError" ? "timeout" : "network";
    console.error("Resend email request error", { reason });
    return Response.json(
      { error: "Could not send message right now. Please try again or email directly." },
      { status: 502 },
    );
  }
}
