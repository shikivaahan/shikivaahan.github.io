import { notes } from "./catalog";
import { Stability } from "./figures";

function articlePath(slug: (typeof notes)[number]["slug"]) {
  return `/${slug}/`;
}

export default function Home() {
  return (
    <>
      <section className="intro">
        <h1>Engineering notes</h1>
        <p>
          I’m Shiki Vaahan, an Aeronautical Engineering MEng student at Imperial
          College London. I work on spacecraft dynamics, numerical simulation
          and ways to check what scientific software computes.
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
        <h2>Engineering &amp; research</h2>
        <div className="row">
          <small>Industry</small>
          <div>
            <h3>CFD software at Siemens</h3>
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
        <a className="row" href={articlePath("quadrature")}>
          <small>MEng research</small>
          <div>
            <h3>Verification of numerical kernels</h3>
            <p>
              I’m investigating how to connect compiled LLVM code to
              mathematical specifications using Rocq and Vellvm. My focus is the
              numerical routines behind spectral element operators in Nektar++.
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
