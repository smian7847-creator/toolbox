import { ADSENSE_CLIENT_ID, publisherId } from "@/config/ads";

// Emitted as a static `ads.txt` file at build time. AdSense warns (and can
// limit earnings) when a site serving its ads has no matching ads.txt.
export const dynamic = "force-static";

export function GET() {
  const body = ADSENSE_CLIENT_ID
    ? `google.com, ${publisherId(ADSENSE_CLIENT_ID)}, DIRECT, f08c47fec0942fa0\n`
    : "# Set NEXT_PUBLIC_ADSENSE_CLIENT_ID and rebuild to publish your AdSense ads.txt entry.\n";
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
