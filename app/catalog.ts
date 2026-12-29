export const notes = [
  {
    slug: "stability",
    field: "Control theory",
    title: "Stable, yet 37 times farther away",
    summary:
      "How small must a disturbance be to keep every trajectory inside a clearance limit? A Lyapunov ellipse and a sharp bound disagree.",
    related: "heat",
  },
  {
    slug: "eclipse",
    field: "Orbital mechanics",
    title: "Can a shadow lift an orbit?",
    summary:
      "From eclipse geometry to propagated trajectories: when does a passive sail gain energy, and what would count as evidence?",
    related: "precision",
  },
  {
    slug: "quadrature",
    field: "Scientific software",
    title: "The wrong rule that converged at fourth order",
    summary:
      "A quadrature test misses a scale error. A heat solver misses it too. What would a specification have to guarantee?",
    related: "heat",
  },
  {
    slug: "heat",
    field: "Numerical methods",
    title: "Why roundoff draws stripes",
    summary:
      "Changing two samples recovers conflicting heat-solver results. Follow the growing waves, then see why a stable method can draw stripes too.",
    related: "quadrature",
  },
  {
    slug: "sparse",
    field: "Machine reasoning",
    title: "What did the checker actually check?",
    summary:
      "Twenty successful traces, no demonstrated deductions. An audit of SparseIR’s prompts, decisions and residual errors.",
    related: "quadrature",
  },
  {
    slug: "gauge",
    field: "Measurement",
    title: "Where did the skin friction go?",
    summary:
      "Sixteen pressure taps and a wake survey give a negative estimate of skin friction. Which measurement should we believe?",
    related: "flight",
  },
  {
    slug: "flight",
    field: "Flight testing",
    title: "The contour map I threw away",
    summary:
      "Revisit the original simulator plots, then try four ways to reconstruct a performance map on a jet with a known answer.",
    related: "gauge",
  },
  {
    slug: "precision",
    field: "Floating point",
    title: "When smaller steps erase drag",
    summary:
      "How a velocity update disappears and why translating two points can destroy the distance between them.",
    related: "eclipse",
  },
] as const;
export const site = "https://shikivaahan.github.io";
