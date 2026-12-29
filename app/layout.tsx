import "@fontsource-variable/public-sans";
import "@fontsource-variable/source-serif-4";
import "@fontsource-variable/source-serif-4/wght-italic.css";
import "katex/dist/katex.min.css";
import "./style.css";
import "./archive.css";
import "./reading.css";
import Link from "next/link";
import { site } from "./catalog";

export const metadata = {
  metadataBase: new URL(site),
  icons: { icon: "/icon.svg" },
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
      <body id="top">
        <a className="skip" href="#main">Skip to content</a>
        <header className="mast">
          <Link className="brand" href="/">
            Shiki Vaahan
          </Link>
          <nav aria-label="Main">
            <Link href="/#notes">Notes</Link>
            <Link href="/#projects">Work</Link>
            <a href="https://github.com/shikivaahan" className="external">GitHub</a>
          </nav>
        </header>
        <main id="main">{children}</main>
        <footer className="flex justify-between">
          <a href="#top">Back to top</a>
          <a className="external" href="https://github.com/shikivaahan/shikivaahan.github.io">
            Site source
          </a>
        </footer>
      </body>
    </html>
  );
}
