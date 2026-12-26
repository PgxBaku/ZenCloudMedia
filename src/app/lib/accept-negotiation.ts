export type NegotiationResult = "html" | "plain" | "none";

type MediaRange = {
  type: string;
  subtype: string;
  q: number;
};

function parseMediaRanges(acceptHeader: string): MediaRange[] {
  const ranges: MediaRange[] = [];
  for (const part of acceptHeader.split(",")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const segments = trimmed.split(";").map((s) => s.trim());
    const mediaType = segments[0]?.toLowerCase() ?? "";
    const slashIdx = mediaType.indexOf("/");
    if (slashIdx <= 0 || slashIdx === mediaType.length - 1) continue;

    const type = mediaType.slice(0, slashIdx).trim();
    const subtype = mediaType.slice(slashIdx + 1).trim();
    if (!type || !subtype) continue;

    let q = 1;
    let valid = true;
    for (let i = 1; i < segments.length; i++) {
      const param = segments[i];
      if (!param) continue;
      const eqIdx = param.indexOf("=");
      if (eqIdx === -1) continue;
      const key = param.slice(0, eqIdx).trim().toLowerCase();
      if (key === "q") {
        const rawQ = param.slice(eqIdx + 1).trim();
        const parsed = Number(rawQ);
        if (!Number.isFinite(parsed) || parsed < 0 || parsed > 1) {
          valid = false;
          break;
        }
        q = parsed;
      }
    }
    if (valid) {
      ranges.push({ type, subtype, q });
    }
  }
  return ranges;
}

/**
 * Resolve quality value for a concrete media type using RFC 9110 specificity:
 * exact match (type/subtype) > type wildcard (type/*) > full wildcard (*\/*).
 * Returns null if no range matches.
 */
function qualityFor(
  ranges: MediaRange[],
  targetType: string,
  targetSubtype: string,
): number | null {
  let bestSpecificity = -1;
  let bestQ = 0;

  for (const r of ranges) {
    let specificity = -1;
    if (r.type === targetType && r.subtype === targetSubtype) {
      specificity = 2;
    } else if (r.type === targetType && r.subtype === "*") {
      specificity = 1;
    } else if (r.type === "*" && r.subtype === "*") {
      specificity = 0;
    }
    if (specificity > bestSpecificity) {
      bestSpecificity = specificity;
      bestQ = r.q;
    } else if (specificity === bestSpecificity && specificity !== -1 && r.q > bestQ) {
      bestQ = r.q;
    }
  }

  return bestSpecificity === -1 ? null : bestQ;
}

/**
 * Negotiate ONLY the two actual representations served by /guestbook:
 * `text/html` and `text/plain`.
 * - Absent/empty Accept header defaults to `html`.
 * - `text/markdown` alone does NOT map to `text/plain`.
 * - Explicit `q=0` exclusion of both supported types returns `none` (406).
 * - Ties with positive q-values default to `html`.
 */
export function negotiateGuestbookFormat(
  acceptHeader: string | null | undefined,
): NegotiationResult {
  if (!acceptHeader || !acceptHeader.trim()) {
    return "html";
  }
  const ranges = parseMediaRanges(acceptHeader);
  if (ranges.length === 0) {
    return "html";
  }

  const htmlQ = qualityFor(ranges, "text", "html") ?? 0;
  const plainQ = qualityFor(ranges, "text", "plain") ?? 0;

  if (htmlQ === 0 && plainQ === 0) {
    // Only return 406 when at least one supported type matched (or an explicit
    // non-matching list was sent, e.g. Accept: text/markdown or Accept: text/html;q=0, text/plain;q=0).
    // Wait: if someone sends Accept: text/markdown alone (browser/agent quirk),
    // treat explicit rejection of HTML/plain strictly as 406 when they matched q=0,
    // otherwise fall back to html unless both were explicitly excluded.
    const htmlMatched = qualityFor(ranges, "text", "html") !== null;
    const plainMatched = qualityFor(ranges, "text", "plain") !== null;
    if (htmlMatched || plainMatched) {
      return "none";
    }
    return "html";
  }

  if (plainQ > htmlQ) {
    return "plain";
  }
  return "html";
}

export function mergeVaryHeader(
  existing: string | null,
  token: string,
): string {
  const tokens = new Set<string>();
  const lowerSeen = new Set<string>();
  if (existing) {
    for (const part of existing.split(",")) {
      const cleaned = part.trim();
      if (!cleaned) continue;
      if (!lowerSeen.has(cleaned.toLowerCase())) {
        lowerSeen.add(cleaned.toLowerCase());
        tokens.add(cleaned);
      }
    }
  }
  if (!lowerSeen.has(token.toLowerCase())) {
    tokens.add(token);
  }
  return Array.from(tokens).join(", ");
}

export function isNextFrameworkRequest(headers: Headers): boolean {
  return (
    headers.has("rsc") ||
    headers.has("next-router-prefetch") ||
    headers.has("next-router-state-tree") ||
    headers.has("next-router-segment-prefetch") ||
    headers.has("next-url")
  );
}
