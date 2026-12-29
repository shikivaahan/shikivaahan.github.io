import "@fontsource-variable/inter";
import "@fontsource-variable/source-serif-4";
import "katex/dist/katex.min.css";
import "./style.css";
import Link from "next/link";
import { site } from "./catalog";
export const metadata = {
  metadataBase: new URL(site),
  title: {
    default: "Shiki Vaahan — Engineering investigations",
    template: "%s · Shiki Vaahan",
  },
  description:
    "Shiki Vaahan on solar sailing, scientific software verification, flight testing and the physics behind numerical models.",
  openGraph: { images: ["/preview.png"] },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="flex items-center justify-between gap-3">
          <Link className="brand" href="/">
            Shiki Vaahan
          </Link>
          <nav className="flex gap-4 sm:gap-7">
            <Link href="/#notes">Writing</Link>
            <Link href="/#projects">Projects</Link>
            <a href="https://github.com/shikivaahan">GitHub ↗</a>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="flex justify-between">
          <Link href="/">Shiki Vaahan</Link>
          <a href="https://github.com/shikivaahan/shikivaahan.github.io">
            Site source ↗
          </a>
        </footer>
      </body>
    </html>
  );
}
