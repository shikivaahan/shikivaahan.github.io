import { notes } from "./catalog";

function articlePath(slug: (typeof notes)[number]["slug"]) {
  return `/${slug}/`;
}

export default function Home() {
  return (
    <>
      <section className="intro">
        <h1>Engineering investigations</h1>
        <p>
          I’m Shiki Vaahan, an Aeronautical Engineering MEng student at Imperial
          College London. I build spacecraft simulations and study how to check
          the mathematics inside scientific software.
        </p>
      </section>
      <section className="feature grid gap-10 md:grid-cols-2" aria-label="Featured investigations">
        {notes.slice(0, 2).map(note => (
          <div key={note.slug}>
            <small>{note.field}</small>
            <h2><a href={articlePath(note.slug)}>{note.title}</a></h2>
            <p>{note.summary}</p>
          </div>
        ))}
      </section>
      {[
        { id: "notes", heading: "Engineering decisions", entries: notes.slice(2, 5) },
        { id: "physics", heading: "Physical puzzles", entries: notes.slice(5, 8) },
        { id: "calculations", heading: "Numerical studies", entries: notes.slice(8) },
      ].map(({ id, heading, entries }) => (
        <section key={id} id={id}>
          <h2>{heading}</h2>
          {entries.map(note => (
            <a key={note.slug} href={articlePath(note.slug)} className="row">
              <small>{note.field}</small>
              <div>
                <h3>{note.title}</h3>
                <p>{note.summary}</p>
              </div>
              <span aria-hidden>→</span>
            </a>
          ))}
        </section>
      ))}
      <section id="projects">
        <h2>Engineering &amp; research</h2>
        <div className="row">
          <small>Industry</small>
          <div>
            <h3>Computational fluid dynamics at Siemens</h3>
            <p>
              On my industrial placement at Siemens Digital Industries Software,
              I worked on numerical models for commercial simulation software
              and scheduling long-running regression tests.
            </p>
          </div>
        </div>
        <a className="row" href={articlePath("sparse")}>
          <small>Research internship</small>
          <div>
            <h3>Neural theorem proving at BlueRaven AI</h3>
            <p>
              I worked on inference-time search for proof steps and evaluated
              how proof depth and retries affected failures. My later
              independent project, SparseIR, asks when a checker should withhold
              an answer.
            </p>
          </div>
          <span aria-hidden>→</span>
        </a>
        <a className="row" href={articlePath("eclipse")}>
          <small>Space systems</small>
          <div>
            <h3>Project Svarog</h3>
            <p>
              I modelled passive solar sailing in low Earth orbit. The team’s
              stratospheric deployment work addressed a different question:
              could we open the sail?
            </p>
          </div>
          <span aria-hidden>→</span>
        </a>
        <a className="row" href={articlePath("trust")}>
          <small>MEng research</small>
          <div>
            <h3>Verification of numerical kernels</h3>
            <p>
              I’m studying how to check that compiled code still performs the
              intended calculation. My test case is Nektar++, a library for
              solving differential equations. I use Rocq and Vellvm for proofs.
            </p>
          </div>
          <span aria-hidden>→</span>
        </a>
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
