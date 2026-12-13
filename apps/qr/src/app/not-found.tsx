import Link from "next/link";
import { MarketingHeader } from "@/components/layout/marketing-header";
import { MarketingFooter } from "@/components/layout/marketing-footer";

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col">
      <MarketingHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-20 text-center sm:px-6">
        <p className="font-mono text-sm text-muted-foreground">404</p>
        <h1 className="mt-2 text-3xl font-bold text-foreground">Page not found</h1>
        <p className="mt-3 text-muted-foreground">
          That page doesn&apos;t exist. If you followed a link here, it may be out of date.
        </p>
        <p className="mt-6">
          <Link href="/" className="font-medium text-link hover:underline">
            Go to the QR code generator
          </Link>
        </p>
      </main>
      <MarketingFooter />
    </div>
  );
}
