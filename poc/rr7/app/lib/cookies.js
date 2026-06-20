/**
 * SSR-safe preferences via cookies.
 *
 * The production CRA app reads `theme` and `journal_reader_mode` from
 * localStorage, which does not exist during server render — that is precisely
 * why an SSR migration risks hydration mismatches and FOUC. Cookies are sent
 * with the request, so the loader can read the preference and the server renders
 * the correct theme / explanation level deterministically. The client then
 * hydrates with the identical value: no mismatch.
 */
export function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(";")) {
    const i = part.indexOf("=");
    if (i < 0) continue;
    const k = part.slice(0, i).trim();
    const v = part.slice(i + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

const THEMES = new Set(["light", "dark"]);
const LEVELS = new Set(["simple", "technical", "interview"]);

export function readTheme(request) {
  const c = parseCookies(request.headers.get("cookie"));
  return THEMES.has(c.theme) ? c.theme : "light";
}

export function readLevel(request) {
  const c = parseCookies(request.headers.get("cookie"));
  return LEVELS.has(c.journal_reader_mode) ? c.journal_reader_mode : "simple";
}
