import { isIP } from 'net';
import { lookup } from 'dns/promises';

/** True for IPv4/IPv6 addresses that must never be reached from the server. */
export function isPrivateIp(ip: string): boolean {
  const version = isIP(ip);
  if (version === 4) {
    const [a, b] = ip.split('.').map(Number);
    return (
      a === 0 || // "this" network
      a === 10 || // RFC 1918
      a === 127 || // loopback
      (a === 100 && b >= 64 && b <= 127) || // carrier-grade NAT
      (a === 169 && b === 254) || // link-local / cloud metadata
      (a === 172 && b >= 16 && b <= 31) || // RFC 1918 (Docker networks live here)
      (a === 192 && b === 168) || // RFC 1918
      (a === 198 && (b === 18 || b === 19)) || // benchmarking
      a >= 224 // multicast and reserved
    );
  }
  if (version === 6) {
    const lower = ip.toLowerCase();
    return (
      // ::, ::1, IPv4-mapped (::ffff:7f00:1) and IPv4-compatible addresses.
      // No public unicast IPv6 address starts with "::".
      lower.startsWith('::') ||
      lower.startsWith('64:ff9b:') || // NAT64, can map to internal IPv4
      lower.startsWith('fc') || // unique local fc00::/7
      lower.startsWith('fd') ||
      /^fe[89ab]/.test(lower) || // link-local fe80::/10
      lower.startsWith('ff') // multicast
    );
  }
  return false;
}

/**
 * Synchronous checks on the URL text: protocol, internal hostnames and literal
 * private IPs. Use isPublicUrl() before fetching, which also checks DNS.
 */
export function isAllowedUrl(inputUrl: string): boolean {
  if (!inputUrl || typeof inputUrl !== 'string') return false;

  let parsed: URL;
  try {
    parsed = new URL(inputUrl);
  } catch {
    return false;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
  if (parsed.username || parsed.password) return false;

  // URL keeps IPv6 literals in brackets
  const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!hostname) return false;

  if (isIP(hostname)) return !isPrivateIp(hostname);

  // Single-label names (e.g. "redis", "postgres", "docs-api") are Docker or
  // intranet hosts, never public sites.
  if (!hostname.includes('.')) return false;

  if (
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.internal') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.home.arpa')
  ) {
    return false;
  }

  return true;
}

/**
 * Full SSRF check: the URL must pass isAllowedUrl() and every address its
 * hostname resolves to must be public. Fails closed when DNS lookup fails.
 */
export async function isPublicUrl(inputUrl: string): Promise<boolean> {
  if (!isAllowedUrl(inputUrl)) return false;

  const hostname = new URL(inputUrl).hostname.replace(/^\[|\]$/g, '');
  if (isIP(hostname)) return true; // already checked above

  try {
    const addresses = await lookup(hostname, { all: true, verbatim: true });
    return addresses.length > 0 && addresses.every((a) => !isPrivateIp(a.address));
  } catch {
    return false;
  }
}
