import { createHash } from "node:crypto";

export type ScreeningReason =
  | "xss_pattern"
  | "dangerous_url_scheme"
  | "excessive_urls"
  | "repeated_characters"
  | "repeated_text"
  | "sql_injection_pattern"
  | "command_injection_pattern";

export type ScreeningResult =
  | { ok: true }
  | { ok: false; reason: ScreeningReason };

const MAX_URLS = 3;
const REPEATED_CHAR_PATTERN = /(.)\1{14,}/u;
const REPEATED_WORD_PATTERN = /\b([\p{L}\p{N}]{3,})\b(?:\s+\1\b){7,}/iu;
const URL_PATTERN = /\b(?:https?:\/\/|www\.)[^\s<>'")]+/gi;

// Targeted exploit signatures designed to minimize false positives on
// legitimate technical discussions mentioning HTML, JS, SQL, or shell tools.
const XSS_PATTERNS: readonly RegExp[] = [
  /<script\b[^>]*>/i,
  /<\/script\s*>/i,
  /<(?:iframe|object|embed|svg|math|base|form)\b[^>]*(?:src|data|action|onload|onerror|xlink:href)\s*=/i,
  /<[a-z][a-z0-9-]*\b[^>]*\bon[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i,
];

const DANGEROUS_SCHEME_PATTERNS: readonly RegExp[] = [
  /\b(?:javascript|vbscript)\s*:/i,
  // Require a MIME-like type after data: so prose like "here is the data: 42" passes.
  /\bdata\s*:\s*(?:text\/html|text\/javascript|application\/(?:javascript|xhtml\+xml|x-javascript)|image\/svg\+xml)\b/i,
];

const SQL_INJECTION_PATTERNS: readonly RegExp[] = [
  /(?:'|%27)\s*(?:or|and)\s+(?:'?\d+'?\s*=\s*'?\d+'?|true\b|1\s*=\s*1)/i,
  /;\s*(?:drop|alter|truncate)\s+(?:table|database|schema)\b/i,
  /\bunion\s+(?:all\s+)?select\s+(?:null\b|\d+\s*,|[\w*]+\s+from\b)/i,
];

const COMMAND_INJECTION_PATTERNS: readonly RegExp[] = [
  /\$\(\s*(?:cat|curl|wget|bash|sh|nc|ncat|python\d*|perl|chmod|rm|id|whoami)\b/i,
  /`\s*(?:cat|curl|wget|bash|sh|nc|ncat|rm|id|whoami)\b[^`]*`/i,
  /(?:;|\|\||&&|\|)\s*(?:rm\s+-rf\b|curl\s+https?:|wget\s+https?:|bash\s+-i\b|nc\s+-e\b|chmod\s+\+x\b|\/bin\/(?:ba)?sh\b)/i,
];

function hasRepeatedLines(text: string): boolean {
  const lines = text
    .split(/\n+/)
    .map((line) => line.trim().toLowerCase())
    .filter((line) => line.length >= 8);

  if (lines.length < 4) return false;

  const counts = new Map<string, number>();
  for (const line of lines) {
    const next = (counts.get(line) ?? 0) + 1;
    if (next >= 4) return true;
    counts.set(line, next);
  }
  return false;
}

export function screenSubmissionContent(fields: {
  name: string;
  subject: string;
  message: string;
}): ScreeningResult {
  const combined = `${fields.name}\n${fields.subject}\n${fields.message}`;

  if (XSS_PATTERNS.some((pattern) => pattern.test(combined))) {
    return { ok: false, reason: "xss_pattern" };
  }

  if (DANGEROUS_SCHEME_PATTERNS.some((pattern) => pattern.test(combined))) {
    return { ok: false, reason: "dangerous_url_scheme" };
  }

  const urls = combined.match(URL_PATTERN) ?? [];
  if (urls.length > MAX_URLS) {
    return { ok: false, reason: "excessive_urls" };
  }

  if (REPEATED_CHAR_PATTERN.test(combined)) {
    return { ok: false, reason: "repeated_characters" };
  }

  if (REPEATED_WORD_PATTERN.test(combined) || hasRepeatedLines(fields.message)) {
    return { ok: false, reason: "repeated_text" };
  }

  if (SQL_INJECTION_PATTERNS.some((pattern) => pattern.test(combined))) {
    return { ok: false, reason: "sql_injection_pattern" };
  }

  if (COMMAND_INJECTION_PATTERNS.some((pattern) => pattern.test(combined))) {
    return { ok: false, reason: "command_injection_pattern" };
  }

  return { ok: true };
}

export function isTrustedProxyEnabled(): boolean {
  return process.env.VERCEL === "1" || process.env.TRUST_PROXY === "1";
}

export function getTrustedClientIp(request: Request): string {
  // Only honor forwarded IP headers when behind a trusted deployment proxy.
  if (!isTrustedProxyEnabled()) {
    return "untrusted-direct";
  }

  const vercelForwarded = request.headers.get("x-vercel-forwarded-for");
  if (vercelForwarded) {
    const firstIp = vercelForwarded.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }

  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "unknown-proxy";
}

function parseOrigin(value: string | undefined): string | null {
  if (!value) return null;
  try {
    return new URL(value.trim()).origin;
  } catch {
    return null;
  }
}

export function isAllowedOrigin(request: Request): boolean {
  const originHeader = request.headers.get("origin");
  if (!originHeader) {
    // Non-browser clients omit Origin; browsers always send it on POST requests.
    return true;
  }

  const requestOrigin = parseOrigin(originHeader);
  if (!requestOrigin) {
    return false;
  }

  const allowed = new Set<string>();
  const siteOrigin = parseOrigin(process.env.NEXT_PUBLIC_SITE_URL);
  if (siteOrigin) allowed.add(siteOrigin);

  const selfOrigin = parseOrigin(request.url);
  if (selfOrigin) allowed.add(selfOrigin);

  const extraOrigins = process.env.CONTACT_ALLOWED_ORIGINS;
  if (extraOrigins) {
    for (const raw of extraOrigins.split(",")) {
      const parsed = parseOrigin(raw);
      if (parsed) allowed.add(parsed);
    }
  }

  if (allowed.has(requestOrigin)) {
    return true;
  }

  if (process.env.NODE_ENV !== "production") {
    try {
      const { hostname } = new URL(requestOrigin);
      if (hostname === "localhost" || hostname === "127.0.0.1") {
        return true;
      }
    } catch {
      return false;
    }
  }

  return false;
}

const DUPLICATE_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const MAX_DUPLICATE_ENTRIES = 1000;
const duplicateStore = new Map<string, number>();

function pruneDuplicateStore(now: number): void {
  for (const [key, expiresAt] of duplicateStore) {
    if (expiresAt <= now) {
      duplicateStore.delete(key);
    }
  }
  while (duplicateStore.size >= MAX_DUPLICATE_ENTRIES) {
    const oldestKey = duplicateStore.keys().next().value;
    if (oldestKey === undefined) break;
    duplicateStore.delete(oldestKey);
  }
}

export function hashSubmissionFingerprint(parts: {
  ip: string;
  email: string;
  subject: string;
  message: string;
}): string {
  const normalized = [
    parts.ip,
    parts.email.trim().toLowerCase(),
    parts.subject.trim().toLowerCase(),
    parts.message.trim().toLowerCase(),
  ].join("\0");
  return createHash("sha256").update(normalized).digest("hex");
}

export function isDuplicateSubmission(fingerprint: string): boolean {
  const now = Date.now();
  const expiresAt = duplicateStore.get(fingerprint);
  return expiresAt !== undefined && expiresAt > now;
}

export function recordSubmissionFingerprint(fingerprint: string): void {
  const now = Date.now();
  if (duplicateStore.size >= MAX_DUPLICATE_ENTRIES) {
    pruneDuplicateStore(now);
  }
  duplicateStore.set(fingerprint, now + DUPLICATE_WINDOW_MS);
}
