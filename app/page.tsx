import { notes } from "./catalog";
import { Stability } from "./figures";
export default function Home() {
  return (
    <>
      <section className="intro">
        <h1>Engineering notes</h1>
        <p>
          I’m Shiki Vaahan. I build spacecraft simulations and investigate how
          numerical methods fail. These are the experiments behind my work.
        </p>
      </section>
      <section className="feature grid items-center gap-8 md:grid-cols-2">
        <div>
          <small>01 / {notes[0].field}</small>
          <h2>
            <a href={`/${notes[0].slug}/`}>{notes[0].title}</a>
          </h2>
          <p>{notes[0].summary}</p>
          <a className="read" href={`/${notes[0].slug}/`}>
            Read the derivation →
          </a>
        </div>
        <Stability />
      </section>
      <section id="notes">
        <h2>More investigations</h2>
        {notes.slice(1).map((note, i) => (
          <a key={note.slug} href={`/${note.slug}/`} className="row">
            <small>
              0{i + 2} / {note.field}
            </small>
            <div>
              <h3>{note.title}</h3>
              <p>{note.summary}</p>
            </div>
            <span aria-hidden>→</span>
          </a>
        ))}
      </section>
      <section id="projects">
        <h2>Selected projects</h2>
        {[
          [
            "leo-dynamics",
            "LEO dynamics",
            "A C++20 six-degree-of-freedom spacecraft simulator with a Python interface. I use it to study how panel forces and torques couple attitude to orbital motion.",
          ],
          [
            "sparse-ir-lean",
            "SparseIR",
            "An experiment in checking model-generated answers with Lean. The initial setup checks a completed grid once, without repair or retries.",
          ],
        ].map(([repo, name, text]) => (
          <a
            className="row"
            key={repo}
            href={`https://github.com/shikivaahan/${repo}`}
          >
            <small>GitHub / {repo === "leo-dynamics" ? "C++" : "Lean"}</small>
            <div>
              <h3>{name}</h3>
              <p>{text}</p>
            </div>
            <span aria-hidden>↗</span>
          </a>
        ))}
      </section>
    </>
  );
}
