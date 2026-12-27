import type { Metadata } from "next";
import Link from "next/link";
import { NotFoundArt } from "@/components/contact/not-found-art";

export const metadata: Metadata = { title: "Page not found" };

/**
 * The numbers are painted on the pink wall, and the zero is a window onto the evening.
 * Tailwind only, no CSS module and no ActionLink: Next preloads this file's styles on every route.
 */
export default function NotFound() {
  return (
    <main className="on-wall grid min-h-svh grid-rows-[minmax(20rem,1fr)_auto] gap-8 overflow-clip bg-wall text-ink-950 md:gap-12">
      <NotFoundArt />
      <div className="shell grid gap-6 pb-10 md:grid-cols-[1.5fr_1fr] md:items-end md:gap-12 md:pb-14">
        <h1 className="display text-headline">
          <span className="sr-only">404. </span>There’s no page at this address.
        </h1>
        <div>
          <p className="text-lead max-w-[30ch]">The link may be old, or the address may have a typing mistake in it.</p>
          <Link
            href="/"
            className="hud mt-6 inline-flex min-h-12 items-center bg-ink-950 px-6 text-lg! font-bold! text-cream transition-colors [clip-path:polygon(0_0,calc(100%-14px)_0,100%_14px,100%_100%,14px_100%,0_calc(100%-14px))] focus-visible:outline-marigold! focus-visible:-outline-offset-6! [@media(hover:hover)]:hover:bg-cream [@media(hover:hover)]:hover:text-ink-950"
          >
            Go to the home page
          </Link>
        </div>
      </div>
    </main>
  );
}
