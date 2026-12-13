import Image from "next/image";
import { ArrowRight } from "lucide-react";
import bigBuckBunny from "@/assets/big-buck-bunny.webp";
import mergedPage1 from "@/assets/merged-page-1.webp";
import mergedPage2 from "@/assets/merged-page-2.webp";
import qrDark from "@/assets/qr-dark.webp";
import qrRed from "@/assets/qr-red.webp";
import { HeroBlocks } from "@/components/hero-blocks";
import { TaskFinder } from "@/components/task-finder";
import { ThemeToggle } from "@/components/theme";
import { TrackedLink } from "@/components/tracked-link";
import { ALL_TOOLS, DOC_GROUPS, MEDIA_TOOLS, QR_TOOLS, type Tool } from "@/lib/tools";

const PRODUCTS = [
  { id: "docs", name: "Docs & PDF", href: "/docs" },
  { id: "media", name: "Media Downloader", href: "/media" },
  { id: "qr", name: "QR Forge", href: "/qr" },
];

const POPULAR = ["Merge PDF", "PDF to Word", "Extract audio", "QR code for Wi-Fi"];

const LEGAL = [
  { name: "Docs & PDF", base: "/docs" },
  { name: "Media Downloader", base: "/media" },
  { name: "QR Forge", base: "/qr" },
];

const FILE_FACTS = [
  {
    title: "Documents",
    body: "Uploads are deleted automatically. The download link for a finished file is signed and expires after 30 minutes.",
  },
  {
    title: "Video and audio",
    body: "Finished downloads stay available for 24 hours, then they are removed from the server.",
  },
  {
    title: "QR codes",
    body: "Codes are drawn in your browser. The text, Wi-Fi password or contact you enter is never uploaded.",
  },
];

function Logo() {
  return (
    <span className="flex items-center gap-3">
      <span aria-hidden="true" className="grid h-7 w-7 grid-cols-2 gap-0.5">
        <span className="row-span-2 bg-docs" />
        <span className="bg-media" />
        <span className="bg-qr-mark" />
      </span>
      <span className="text-lg font-bold tracking-tight">ToolBox</span>
    </span>
  );
}

function TileLabel({ name, summary }: { name: string; summary: string }) {
  return (
    <span className="block">
      <span className="flex items-center gap-3 text-xl font-bold tracking-tight">
        {name}
        <ArrowRight
          aria-hidden="true"
          className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
        />
      </span>
      <span className="mt-1 block text-sm">{summary}</span>
    </span>
  );
}

/** Every picture here is real output from the product it links to. */
function ProductTiles() {
  return (
    <div className="grid gap-3 sm:auto-rows-[17rem] sm:grid-cols-2 lg:auto-rows-auto lg:grid-rows-2">
      <TrackedLink
        tool="docs"
        href="/docs"
        className="group relative block h-[27rem] animate-block-right overflow-hidden bg-docs p-6 text-white motion-reduce:animate-none sm:col-span-2 sm:h-auto lg:p-8"
      >
        <span className="block sm:w-40">
          <TileLabel name="Docs & PDF" summary="28 tools to convert, edit and sign" />
        </span>
        <Image
          unoptimized
          src={mergedPage2}
          alt=""
          className="absolute left-[17rem] top-32 w-[18rem] max-w-none sm:left-[26.5rem] sm:top-10 sm:w-[14.5rem] lg:hidden min-[1200px]:block"
        />
        <Image
          unoptimized
          priority
          src={mergedPage1}
          alt="A sample invoice and its repair terms, merged into one PDF"
          className="absolute left-6 top-28 w-[18.5rem] max-w-none shadow-[0_2px_10px_rgb(0_0_0/0.35)] sm:left-[12rem] sm:top-4 sm:w-[14.5rem]"
        />
      </TrackedLink>

      <TrackedLink
        tool="media"
        href="/media"
        className="group flex animate-block-up flex-col bg-media text-coal motion-reduce:animate-none"
      >
        <Image
          unoptimized
          priority
          src={bigBuckBunny}
          alt="Thumbnail of the film Big Buck Bunny"
          className="aspect-video w-full object-cover object-left sm:aspect-auto sm:h-0 sm:min-h-0 sm:flex-1"
        />
        <span className="p-5">
          <TileLabel name="Media Downloader" summary="Video and audio from a link" />
          <span className="mt-2 block text-[11px] leading-snug text-coal/70">
            Film: Big Buck Bunny, © Blender Foundation, CC BY 3.0
          </span>
        </span>
      </TrackedLink>

      <TrackedLink
        tool="qr"
        href="/qr"
        className="group flex animate-block-up flex-col bg-qr text-white motion-reduce:animate-none"
      >
        <span className="grid max-w-72 flex-1 grid-cols-2 items-center gap-4 px-5 pt-5">
          <Image unoptimized src={qrDark} alt="QR code on a dark Scan me label" className="h-auto w-full" />
          <Image unoptimized src={qrRed} alt="QR code on a red Scan me label" className="h-auto w-full" />
        </span>
        <span className="p-5">
          <TileLabel name="QR Forge" summary="Links, Wi-Fi, contacts" />
        </span>
      </TrackedLink>
    </div>
  );
}

function ToolLinks({ tools }: { tools: Tool[] }) {
  return (
    <ul className="mt-3">
      {tools.map((t) => (
        <li key={t.href}>
          <TrackedLink
            tool={t.name}
            href={t.href}
            className="block py-1.5 underline decoration-transparent underline-offset-4 hover:decoration-current"
          >
            {t.name}
          </TrackedLink>
        </li>
      ))}
    </ul>
  );
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b-2 border-ink">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-3 sm:px-8 md:flex-nowrap">
          <a href="/" aria-label="ToolBox home">
            <Logo />
          </a>
          <TaskFinder className="order-last w-full md:order-none md:w-auto md:max-w-md md:flex-1" />
          <div className="flex shrink-0 items-center gap-5 text-sm font-medium lg:gap-8">
            <nav aria-label="Products" className="hidden gap-5 md:flex lg:gap-8">
              {PRODUCTS.map((p) => (
                <TrackedLink
                  key={p.id}
                  tool={p.id}
                  href={p.href}
                  className="underline decoration-transparent decoration-2 underline-offset-8 hover:decoration-ink"
                >
                  {p.name}
                </TrackedLink>
              ))}
            </nav>
            <a href="#tools" className="underline underline-offset-4 md:hidden">
              All tools
            </a>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="grid gap-3 overflow-hidden lg:grid-cols-2">
          {/* Left padding keeps the text on the 80rem page grid however wide the screen is */}
          <div className="relative isolate flex flex-col px-5 py-10 sm:px-8 lg:min-h-[36rem] lg:pl-[max(2rem,calc(100%-38rem))] lg:pr-16">
            <HeroBlocks />
            <h1 className="-mt-[0.14em] text-[2.65rem] font-extrabold leading-[1.04] tracking-[-0.035em] sm:text-7xl lg:text-[min(5.7vw,4.6rem)]">
              <span className="block">Fix the PDF.</span> <span className="block">Save the video.</span>{" "}
              <span className="block">Print the QR code.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink/75">
              Three sets of everyday file tools on one site. Open the one you need and start, no account
              required.
            </p>
            <div className="mt-8 lg:mb-8 lg:mt-auto">
              <h2 className="text-sm font-semibold">Popular tools</h2>
              <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                {ALL_TOOLS.filter((t) => POPULAR.includes(t.name)).map((t) => (
                  <li key={t.href}>
                    <TrackedLink
                      tool={t.name}
                      href={t.href}
                      className="underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
                    >
                      {t.name}
                    </TrackedLink>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <ProductTiles />
        </section>

        <section id="tools" className="scroll-mt-4 border-t-2 border-ink">
          <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-20">
            <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">
              Go straight to the tool
            </h2>

            <div className="mt-10 border-t-8 border-docs pt-5">
              <h3 className="text-xl font-bold">Docs &amp; PDF</h3>
              <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-8 min-[420px]:grid-cols-2 lg:grid-cols-4">
                {DOC_GROUPS.map((g) => (
                  <div key={g.title}>
                    <h4 className="text-sm font-semibold text-ink/65">{g.title}</h4>
                    <ToolLinks tools={g.tools} />
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-14 grid gap-x-8 gap-y-12 md:grid-cols-2">
              <div className="border-t-8 border-media pt-5">
                <h3 className="text-xl font-bold">Media Downloader</h3>
                <ToolLinks tools={MEDIA_TOOLS} />
              </div>
              <div className="border-t-8 border-qr-mark pt-5">
                <h3 className="text-xl font-bold">QR Forge</h3>
                <ToolLinks tools={QR_TOOLS} />
              </div>
            </div>
          </div>
        </section>

        <section className="bg-coal text-white dark:bg-[#22252d]">
          <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-20">
            <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">
              What happens to your files
            </h2>
            <dl className="mt-10 grid gap-10 md:grid-cols-3">
              {FILE_FACTS.map((f) => (
                <div key={f.title}>
                  <dt className="text-lg font-bold">{f.title}</dt>
                  <dd className="mt-2 max-w-sm leading-relaxed text-white/75">{f.body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>

      <footer>
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-10 sm:px-8 md:flex-row md:items-start md:justify-between">
          <div>
            <Logo />
            <p className="mt-3 text-sm text-ink/70">© {new Date().getFullYear()} ToolBox</p>
          </div>
          <ul className="grid gap-6 text-sm sm:grid-cols-3 sm:gap-12">
            {LEGAL.map((l) => (
              <li key={l.base}>
                <span className="font-semibold">{l.name}</span>
                <span className="mt-2 flex gap-4">
                  <a
                    href={`${l.base}/privacy`}
                    aria-label={`${l.name} privacy`}
                    className="underline underline-offset-4"
                  >
                    Privacy
                  </a>
                  <a
                    href={`${l.base}/terms`}
                    aria-label={`${l.name} terms`}
                    className="underline underline-offset-4"
                  >
                    Terms
                  </a>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </footer>
    </div>
  );
}
