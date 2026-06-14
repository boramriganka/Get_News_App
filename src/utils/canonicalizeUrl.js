const TRACKING_PARAMS = new Set([
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term',
  'ref', 'source', 'fbclid', 'gclid', 'msclkid', 's', 'mc_cid', 'mc_eid',
]);

/**
 * Strip tracking params and hash, normalise protocol and hostname case.
 * Returns the raw input unchanged if URL parsing fails — never throws.
 */
export function canonicalizeUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return String(rawUrl ?? '');
  try {
    const url = new URL(rawUrl);
    [...url.searchParams.keys()].forEach((k) => {
      if (TRACKING_PARAMS.has(k)) url.searchParams.delete(k);
    });
    url.hash = '';
    url.hostname = url.hostname.toLowerCase();
    if (url.protocol === 'http:') url.protocol = 'https:';
    let result = url.toString();
    if (result.endsWith('/') && url.pathname.length > 1) {
      result = result.slice(0, -1);
    }
    return result;
  } catch {
    return rawUrl;
  }
}
