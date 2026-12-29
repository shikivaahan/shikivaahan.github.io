import Link from "next/link";

export default function NotFound() {
  return (
    <section className="opening">
      <h1>Page not found</h1>
      <p>
        This address doesn’t match a page on the site. Try the{" "}
        <Link className="text-(--blue) underline" href="/#notes">searchable index of notes</Link> or{" "}
        <Link className="text-(--blue) underline" href="/#projects">engineering projects</Link>.
      </p>
    </section>
  );
}
